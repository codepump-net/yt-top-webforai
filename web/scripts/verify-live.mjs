import fs from 'node:fs/promises';
import { load } from 'cheerio';
import { sha256 } from './content-contract.mjs';
import { checkVideoRange, exportedVideoPaths, videoListMatches } from './video-range.mjs';
const expectedSha = process.env.EXPECTED_SHA ?? process.env.GITHUB_SHA;
const expectedMode = process.env.EXPECTED_MODE;
// The expected manifest comes from this run's CI evidence artifact, outside the deployed web root.
const manifest = JSON.parse(await fs.readFile('reports/build-manifest.json', 'utf8'));
if (expectedMode && manifest.mode !== expectedMode)
  throw new Error(`Publication mode mismatch: wanted ${expectedMode}, got ${manifest.mode}`);
if (expectedMode === 'production' && !manifest.routes.some((route) => route.indexable))
  throw new Error('Production deployment must contain indexable patient pages');
const base = process.env.DEPLOY_URL ?? `${manifest.origin}${manifest.basePath}/`;
const site = base.endsWith('/') ? base : base + '/';
if (expectedSha && manifest.commit !== expectedSha)
  throw new Error(`Deployed commit mismatch: wanted ${expectedSha}, got ${manifest.commit}`);
const failures = [];
if (new URL(site).href !== new URL(manifest.basePath + '/', manifest.origin).href)
  throw new Error('Deployment URL differs from the verified build origin/base path');
const results = [];
for (let start = 0; start < manifest.routes.length; start += 4) {
  const batch = manifest.routes.slice(start, start + 4);
  const checked = await Promise.allSettled(
    batch.map(async (route) => {
      const url = site + route.path.slice(1);
      const result = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!result.ok) throw new Error(`${route.path}: HTTP ${result.status}`);
      const html = await result.text();
      const $ = load(html);
      if ($('main h1').length !== 1) throw new Error(`${route.path}: missing page heading`);
      if (
        $('link[rel=canonical]').attr('href') !==
        manifest.origin + manifest.basePath + route.path
      )
        throw new Error(`${route.path}: canonical mismatch`);
      if (sha256(html) !== route.sha256)
        throw new Error(`${route.path}: deployed HTML differs from manifest`);
      if (!videoListMatches(route.videoPaths, exportedVideoPaths(html, manifest.basePath)))
        throw new Error(`${route.path}: video sources differ from manifest`);
      if (!route.indexable && !$('meta[name=robots]').attr('content')?.includes('noindex'))
        throw new Error(`${route.path}: noindex missing`);
      const robots =
        $('meta[name=robots],meta[name=googlebot]')
          .map((_, el) => $(el).attr('content'))
          .get()
          .join(',') +
        ',' +
        (result.headers.get('x-robots-tag') ?? '');
      if (route.indexable && /noindex|nosnippet|\bnone\b/i.test(robots))
        throw new Error(`${route.path}: published page blocks indexing or snippets`);
      if (route.indexable && !robots.includes('max-image-preview:large'))
        throw new Error(`${route.path}: published page is missing the large image preview policy`);
      return { path: route.path, status: result.status, indexable: route.indexable, robots };
    }),
  );
  for (const r of checked)
    r.status === 'fulfilled' ? results.push(r.value) : failures.push(String(r.reason));
}
// Verify every occurrence above, but request each file only once across all pages.
const paths = [...new Set(manifest.routes.flatMap((route) => route.videoPaths ?? []))];
const videos = [];
for (let start = 0; start < paths.length; start += 4) {
  const checks = await Promise.all(
    paths
      .slice(start, start + 4)
      .map((path) =>
        /^\/assets\/cardio\/[\w.-]+\.(?:mp4|webm)$/.test(path)
          ? checkVideoRange(site + path.slice(1), manifest.videos?.[path])
          : { url: path, ok: false, error: 'Unexpected video location' },
      ),
  );
  for (const check of checks) {
    videos.push(check);
    if (!check.ok)
      failures.push(
        `${check.url}: video range check failed (${check.error ?? 'HTTP ' + check.status})`,
      );
  }
}
const missing = await fetch(site + 'verification-nonexistent-path/', {
  signal: AbortSignal.timeout(30_000),
});
if (missing.status !== 404)
  failures.push(`Unknown route must return HTTP 404, got ${missing.status}`);
// Framework copies of the error screen must not be published as ordinary HTTP 200 pages.
for (const copy of ['404/', '_not-found/']) {
  const response = await fetch(site + copy, { signal: AbortSignal.timeout(30_000) });
  if (response.status !== 404)
    failures.push(`Error page copy /${copy} must return HTTP 404, got ${response.status}`);
}
const sitemapResponse = await fetch(site + 'sitemap.xml');
const xml = load(await sitemapResponse.text(), { xmlMode: true });
const sitemapUrls = xml('url > loc')
  .map((_, el) => xml(el).text())
  .get()
  .sort();
const expectedUrls = manifest.routes
  .filter((r) => r.indexable)
  .map((r) => site + r.path.slice(1))
  .sort();
if (!sitemapResponse.ok || JSON.stringify(sitemapUrls) !== JSON.stringify(expectedUrls))
  failures.push('Published sitemap differs from verified indexable routes');
const robotsResponse = await fetch(site + 'robots.txt', {
  signal: AbortSignal.timeout(30_000),
});
const robotsText = (await robotsResponse.text()).replace(/\r\n/g, '\n').trim();
const expectedRobots =
  `User-agent: *\nAllow: /` +
  (manifest.mode === 'production' ? `\nSitemap: ${site}sitemap.xml` : '');
if (!robotsResponse.ok || robotsText !== expectedRobots)
  failures.push('Published robots.txt differs from the verified crawl and sitemap policy');
await fs.mkdir('reports', { recursive: true });
await fs.writeFile(
  'reports/live-verification.json',
  JSON.stringify(
    {
      checkedAt: new Date().toISOString(),
      site,
      commit: manifest.commit,
      mode: manifest.mode,
      results,
      videos,
      failures,
      sitemapUrls,
      robots: { status: robotsResponse.status, text: robotsText },
    },
    null,
    2,
  ),
);
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(
  `Live verification passed: ${results.length} pages, ${videos.length} videos, real 404, commit ${manifest.commit}.`,
);
