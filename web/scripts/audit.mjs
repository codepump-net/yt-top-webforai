import fs from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { load } from 'cheerio';
import { z } from 'zod';
import { publicTextErrors, nonPublicArtifact } from './public-content-policy.mjs';
import siteIdentity from '../../content/site.json' with { type: 'json' };
import cardioImages from '../../content/cardio-images.json' with { type: 'json' };
const manifest = JSON.parse(await fs.readFile('reports/build-manifest.json', 'utf8'));
const errors = [];
const titles = new Set();
const reports = [];
const schemaDateTime = z.iso.datetime({ offset: true });
let publicFilesChecked = 0;
// Every exported HTML document is either a verified route or a search-engine ownership file.
// Anything else would be reachable with HTTP 200 without a canonical or an indexing decision.
const routeFiles = new Set(manifest.routes.map((route) => route.file));
const ownershipFile = /^(?:google|naver)[0-9a-f]+\.html$/;
for (const file of await fs.readdir('out', { recursive: true })) {
  if (nonPublicArtifact(file)) errors.push(`${file}: internal artifact in public export`);
  const exported = file.replaceAll('\\', '/');
  if (exported.endsWith('.html') && !routeFiles.has(exported) && !ownershipFile.test(exported))
    errors.push(`${exported}: HTML page exported outside the verified routes`);
  if (!/\.(?:html|txt|xml|json)$/.test(file)) continue;
  publicFilesChecked++;
  const raw = await fs.readFile(path.join('out', file), 'utf8');
  // Includes inline JSON-LD, serialized React payloads and noscript, not only the visible article.
  errors.push(...publicTextErrors(raw, file));
  if (file.endsWith('.html')) {
    const html = load(raw);
    html('script,style').remove();
    errors.push(...publicTextErrors(html.text(), file + ' decoded HTML'));
  }
}
let maxJsGzip = 0;
let maxCssGzip = 0;
function localFile(url, currentPath) {
  const parsed = new URL(url, manifest.origin + manifest.basePath + currentPath);
  if (parsed.origin !== manifest.origin) return null;
  if (
    manifest.basePath &&
    parsed.pathname !== manifest.basePath &&
    !parsed.pathname.startsWith(manifest.basePath + '/')
  )
    throw new Error(`Link escapes project base: ${url}`);
  let relative = decodeURIComponent(parsed.pathname.slice(manifest.basePath.length));
  if (relative === '') relative = '/';
  if (relative.endsWith('/')) relative += 'index.html';
  return { file: path.join('out', relative), hash: parsed.hash.slice(1) };
}
for (const route of manifest.routes) {
  const html = await fs.readFile('out/' + route.file, 'utf8');
  const $ = load(html);
  if ($('.analytics-consent,.analytics-settings,[aria-label="방문 통계 설정"]').length)
    errors.push(
      `${route.path}: internal analytics must not add visitor prompts or settings controls`,
    );
  const title = $('title').text();
  if (!title || titles.has(title)) errors.push(`${route.path}: missing/duplicate title`);
  titles.add(title);
  if (
    route.id === 'home'
      ? !title.startsWith(siteIdentity.name + ' | ')
      : !title.endsWith(' | ' + siteIdentity.name)
  )
    errors.push(`${route.path}: title must identify the patient information site`);
  if ($('header .brand-name').text() !== siteIdentity.name)
    errors.push(`${route.path}: visible site name`);
  if ($('header .brand-operator').text() !== siteIdentity.operatorLabel)
    errors.push(`${route.path}: visible operator attribution`);
  const visibleBrand = $('header .brand').text().replace(/\s+/g, ' ').trim();
  if (!$('header .brand').attr('aria-label')?.includes(visibleBrand))
    errors.push(`${route.path}: accessible brand name must include its visible name and operator`);
  if (!$('footer .footer-brand').text().includes(siteIdentity.name))
    errors.push(`${route.path}: footer site name`);
  if ($('html').attr('lang') !== (route.language ?? 'ko')) errors.push(`${route.path}: lang`);
  const originalId = route.translationOf ?? route.id;
  const versions = manifest.routes.filter(
    (r) => r.id === originalId || r.translationOf === originalId,
  );
  if (versions.length > 1) {
    for (const version of versions) {
      const language = version.language ?? 'ko';
      const expected = manifest.origin + manifest.basePath + version.path;
      if ($(`link[rel="alternate"][hreflang="${language}"]`).attr('href') !== expected)
        errors.push(`${route.path}: missing reciprocal language ${language}`);
    }
    const original = versions.find((r) => r.id === originalId);
    if (
      $('link[rel="alternate"][hreflang="x-default"]').attr('href') !==
      manifest.origin + manifest.basePath + original.path
    )
      errors.push(`${route.path}: invalid default language`);
  }
  if ($('main h1').length !== 1) errors.push(`${route.path}: expected one h1`);
  if (!$('meta[name=description]').attr('content')) errors.push(`${route.path}: description`);
  if ($('link[rel=canonical]').attr('href') !== manifest.origin + manifest.basePath + route.path)
    errors.push(`${route.path}: canonical`);
  const robots = $('meta[name=robots]')
    .map((_, el) => $(el).attr('content'))
    .get()
    .join(',');
  if (
    (!route.indexable && !robots.includes('noindex')) ||
    (route.indexable && robots.includes('noindex'))
  )
    errors.push(`${route.path}: indexing policy`);
  if (route.indexable && !robots.includes('max-image-preview:large'))
    errors.push(`${route.path}: large image preview policy missing from rendered metadata`);
  if (
    route.id === 'cases' &&
    ['noindex', 'nofollow', 'nosnippet', 'noimageindex'].some(
      (value) => !robots.split(/,\s*/).includes(value),
    )
  )
    errors.push('Case directory must exclude indexing, following, snippets and image indexing');
  if (route.id !== 'not-found') {
    const json = $('script[type="application/ld+json"]').first().text();
    try {
      const graph = JSON.parse(json)['@graph'];
      if (
        !graph?.some((n) => n['@type'] === 'MedicalClinic') ||
        !graph.some((n) => n['@type'] === 'BreadcrumbList')
      )
        errors.push(`${route.path}: incomplete schema`);
      const clinic = graph?.find((n) => n['@type'] === 'MedicalClinic');
      const sites = graph.filter((n) => n['@type'] === 'WebSite');
      if (
        sites.length !== 1 ||
        sites[0].name !== siteIdentity.name ||
        sites[0].url !== manifest.origin + manifest.basePath + '/' ||
        sites[0].publisher?.['@id'] !== clinic?.['@id'] ||
        clinic?.name !== '영통탑내과의원'
      )
        errors.push(`${route.path}: website name and hospital publisher must remain distinct`);
      const pageNode = graph.find(
        (n) => n['@id'] === manifest.origin + manifest.basePath + route.path + '#webpage',
      );
      if (pageNode?.inLanguage !== (route.language ?? 'ko'))
        errors.push(`${route.path}: schema language`);
      const selected = cardioImages[route.id];
      if (selected) {
        const file = manifest.basePath + selected.file;
        const preview = manifest.origin + manifest.basePath + (selected.preview ?? selected.file);
        const image = graph.find((n) => n['@id'] === pageNode?.primaryImageOfPage?.['@id']);
        if (
          !$('main img, main video')
            .toArray()
            .some((el) => $(el).attr('src') === file || $(el).attr('poster') === file) ||
          image?.contentUrl !== manifest.origin + file ||
          (image.thumbnailUrl ?? image.contentUrl) !== preview ||
          $('meta[property="og:image"]').attr('content') !== preview ||
          $('meta[name="twitter:image"]').attr('content') !== preview
        )
          errors.push(route.path + ': preview must match a visible illustration or video poster');
      }
      for (const node of graph)
        for (const field of ['dateModified', 'datePublished'])
          if (node[field] !== undefined && !schemaDateTime.safeParse(node[field]).success)
            errors.push(
              `${route.path}: ${node['@type']}.${field} must be an ISO 8601 datetime with a timezone`,
            );
      if (
        clinic?.['@id'] !== 'https://yttop.co.kr/#clinic' ||
        clinic?.url !== 'https://yttop.co.kr/'
      )
        errors.push(`${route.path}: shared hospital identity must retain original site URL`);
    } catch {
      errors.push(`${route.path}: invalid JSON-LD`);
    }
    if (
      $('meta[property="og:url"]').attr('content') !==
      manifest.origin + manifest.basePath + route.path
    )
      errors.push(`${route.path}: OG URL`);
    if ($('meta[property="og:site_name"]').attr('content') !== siteIdentity.name)
      errors.push(`${route.path}: OG site name`);
    if ($('meta[name="application-name"]').attr('content') !== siteIdentity.name)
      errors.push(`${route.path}: application name`);
    for (const selector of ['meta[property="og:title"]', 'meta[name="twitter:title"]'])
      if ($(selector).attr('content') !== title)
        errors.push(`${route.path}: shared title differs from page title`);
  }
  if (route.id !== 'not-found' && $('main').text().trim().length < 150)
    errors.push(`${route.path}: insufficient static text`);
  const resources = $(
    'a[href],img[src],script[src],link[rel=stylesheet][href],video,video source,meta[property="og:image"],meta[name="twitter:image"]',
  );
  for (const url of resources
    .toArray()
    .flatMap((el) =>
      ['href', 'src', 'poster', 'data-plain', 'content'].map((attr) => $(el).attr(attr)),
    )) {
    if (!url || /^(tel:|mailto:)/.test(url)) continue;
    try {
      const target = localFile(url, route.path);
      if (!target) continue;
      await fs.access(target.file);
      if (target.hash) {
        const targetHtml =
          target.file === path.join('out', route.file)
            ? $
            : load(await fs.readFile(target.file, 'utf8'));
        if (
          !targetHtml('[id]')
            .toArray()
            .some((e) => targetHtml(e).attr('id') === decodeURIComponent(target.hash))
        )
          errors.push(`${route.path}: missing fragment ${url}`);
      }
    } catch (e) {
      errors.push(`${route.path}: broken local resource ${url}: ${e.message}`);
    }
  }
  for (const el of $('img').toArray())
    if ($(el).attr('alt') === undefined || !$(el).attr('width') || !$(el).attr('height'))
      errors.push(`${route.path}: image accessibility/dimensions`);
  // A valid fallback must not hide a missing image selected by a browser's srcset.
  for (const el of $('img[srcset],source[srcset],link[imagesrcset]').toArray()) {
    const srcset = $(el).attr('srcset') ?? $(el).attr('imagesrcset');
    for (const candidate of srcset.split(',')) {
      const url = candidate.trim().split(/\s+/)[0];
      try {
        const target = localFile(url, route.path);
        if (target) await fs.access(target.file);
      } catch (error) {
        errors.push(`${route.path}: broken responsive image ${url}: ${error.message}`);
      }
    }
  }
  const gzipBytes = async (selector) => {
    let bytes = 0;
    const urls = [
      ...new Set(
        $(selector)
          .map((_, el) => $(el).attr('src') ?? $(el).attr('href'))
          .get(),
      ),
    ];
    for (const url of urls) {
      const target = localFile(url, route.path);
      if (target) bytes += gzipSync(await fs.readFile(target.file)).length;
    }
    return bytes;
  };
  const jsGzip = await gzipBytes('script[src]');
  const cssGzip = await gzipBytes('link[rel=stylesheet]');
  maxJsGzip = Math.max(maxJsGzip, jsGzip);
  maxCssGzip = Math.max(maxCssGzip, cssGzip);
  if (jsGzip > 250_000 || cssGzip > 80_000)
    errors.push(`${route.path}: payload budget JS=${jsGzip} CSS=${cssGzip}`);
  reports.push({
    path: route.path,
    htmlBytes: Buffer.byteLength(html),
    jsGzip,
    cssGzip,
    staticTextLength: $('main').text().length,
  });
}
const sitemap = await fs.readFile('out/sitemap.xml', 'utf8');
const expectedRobots =
  `User-agent: *\nAllow: /\n` +
  (manifest.mode === 'production'
    ? `Sitemap: ${manifest.origin}${manifest.basePath}/sitemap.xml\n`
    : '');
if ((await fs.readFile('out/robots.txt', 'utf8')) !== expectedRobots)
  errors.push('robots.txt must allow crawling and advertise the production sitemap');
if (manifest.mode === 'review' && sitemap.includes('<loc>'))
  errors.push('Review sitemap must not advertise indexable URLs');
if (
  manifest.mode === 'production' &&
  (sitemap.match(/<loc>/g) ?? []).length !== manifest.routes.filter((r) => r.indexable).length
)
  errors.push('Sitemap count mismatch');
await fs.mkdir('reports', { recursive: true });
await fs.writeFile(
  'reports/static-audit.json',
  JSON.stringify(
    {
      mode: manifest.mode,
      routeCount: reports.length,
      publicFilesChecked,
      maxJsGzip,
      maxCssGzip,
      errors,
      routes: reports,
    },
    null,
    2,
  ),
);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(
  `Static audit passed: ${reports.length} routes; links, HTML, metadata, schema, indexing, assets. Max JS ${maxJsGzip} B gzip; CSS ${maxCssGzip} B gzip.`,
);
