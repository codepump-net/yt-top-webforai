import { test, expect } from '@playwright/test';
import { load } from 'cheerio';
import fs from 'node:fs';
import pages from '../../../content/pages.json';
import cardioImages from '../../../content/cardio-images.json';
const manifest = JSON.parse(fs.readFileSync('reports/build-manifest.json', 'utf8'));
const normalize = (s: string) => s.replace(/\s+/g, ' ').trim();
test('discovery files expose exactly the intended publication scope', async ({ request }) => {
  if (process.env.BUILD_MODE) expect(manifest.mode).toBe(process.env.BUILD_MODE);
  const site = manifest.origin + manifest.basePath;
  const sitemapResponse = await request.get(`${manifest.basePath}/sitemap.xml`);
  expect(sitemapResponse.status()).toBe(200);
  const xml = load(await sitemapResponse.text(), { xmlMode: true });
  const planned =
    manifest.mode === 'production'
      ? xml
      : load(fs.readFileSync('reports/planned-sitemap.xml', 'utf8'), { xmlMode: true });
  const dates = planned('url')
    .toArray()
    .map((el) => [planned(el).find('loc').text(), planned(el).find('lastmod').text()]);
  expect(dates.sort()).toEqual(
    pages
      .filter((p) => p.indexable)
      .map((p) => [site + p.path, p.updatedAt])
      .sort(),
  );
  if (manifest.mode === 'production') {
    const versions = pages.filter(
      (page) => page.id === 'visa-checkup' || page.translationOf === 'visa-checkup',
    );
    for (const page of versions) {
      const url = manifest.origin + manifest.basePath + page.path;
      const entry = xml('url').filter((_, element) => xml(element).find('loc').text() === url);
      const links = entry.find('[hreflang]');
      expect(links.length).toBe(versions.length + 1);
      for (const version of versions) {
        const alternate = links.filter(
          (_, element) => xml(element).attr('hreflang') === (version.language ?? 'ko'),
        );
        expect(alternate.attr('href')).toBe(manifest.origin + manifest.basePath + version.path);
      }
    }
  }
  const expectedPaths =
    manifest.mode === 'production' ? pages.filter((page) => page.indexable).map((p) => p.path) : [];
  const urls = xml('url > loc')
    .map((_, el) => xml(el).text())
    .get();
  expect(urls.sort()).toEqual(expectedPaths.map((path) => site + path).sort());
  expect(new Set(urls).size).toBe(urls.length);
  const robotsResponse = await request.get(`${manifest.basePath}/robots.txt`);
  expect(robotsResponse.status()).toBe(200);
  expect(await robotsResponse.text()).toBe(
    `User-agent: *\nAllow: /\n` +
      (manifest.mode === 'production' ? `Sitemap: ${site}/sitemap.xml\n` : ''),
  );
});
test('every FAQ answer and collection URL in JSON-LD is available in patient HTML', async ({
  request,
}) => {
  const navigation = new Map<string, string[]>();
  for (const route of manifest.routes.filter((r: { id: string }) => r.id !== 'not-found')) {
    const response = await request.get(`http://127.0.0.1:3000${manifest.basePath}${route.path}`);
    const $ = load(await response.text());
    const contents = $('.article-toc');
    expect(contents.length, route.path).toBeLessThanOrEqual(1);
    if (contents.length) {
      const anchors = contents.find('nav a');
      expect(anchors.length, route.path).toBeGreaterThan(0);
      expect(contents.find('nav > a').length, route.path).toBeLessThanOrEqual(8);
      if (anchors.length > 8) {
        expect(route.path).toMatch(/^\/diseases\/cardio\//);
        expect(contents.find('details.more-sections:not([open]) a').length).toBe(
          anchors.length - contents.find('nav > a').length,
        );
      }
      for (const anchor of anchors.toArray()) {
        const target = $(anchor).attr('href')!;
        expect($(target).length, `${route.path}: ${target}`).toBe(1);
        expect([
          '#questions',
          '#sources',
          '#related-diseases',
          '#article-guidance-title',
          '#visit',
        ]).not.toContain(target);
      }
    }
    const graph = JSON.parse($('script[type="application/ld+json"]').first().text())['@graph'];
    const record = pages.find((p) => p.id === route.id)!;
    if (route.path.startsWith('/diseases/')) {
      const time = $('main .content-updated time');
      expect(time.length, route.path).toBe(1);
      expect(time.text()).toBe(record.updatedAt);
      expect(time.attr('datetime')).toBe(record.updatedAt);
    }
    if (route.path.startsWith('/diseases/') || route.id === 'sitemap') {
      const webPage = graph.find((n: { '@id': string }) => n['@id'].endsWith('#webpage'));
      expect(webPage.dateModified, route.path).toBe(record.modifiedAt);
    }
    const selected = cardioImages[record.id as keyof typeof cardioImages];
    if (selected) {
      const url = manifest.origin + manifest.basePath;
      const preview = 'preview' in selected ? selected.preview : selected.file;
      expect($('meta[property="og:image"]').attr('content')).toBe(url + preview);
      expect($('meta[property="og:image:alt"]').attr('content')).toBe(selected.caption);
      expect($('meta[property="og:image:width"]').attr('content')).toBe(
        String('previewWidth' in selected ? selected.previewWidth : selected.width),
      );
      expect($('meta[property="og:image:height"]').attr('content')).toBe(
        String('previewHeight' in selected ? selected.previewHeight : selected.height),
      );
      const webPage = graph.find((n: { '@id': string }) => n['@id'].endsWith('#webpage'));
      expect(webPage.primaryImageOfPage['@id']).toBe(url + record.path + '#image');
      if (record.template === 'article-detail') {
        const article = graph.find((n: { '@type': string }) => n['@type'] === 'Article');
        expect(article.image).toEqual(webPage.primaryImageOfPage);
      }
    }
    for (const node of graph.filter(
      (entry: { primaryImageOfPage?: object }) => entry.primaryImageOfPage,
    )) {
      const image = graph.find(
        (entry: { '@id': string }) => entry['@id'] === node.primaryImageOfPage['@id'],
      );
      const imagePath = new URL(image.contentUrl).pathname;
      expect(
        $(
          selected?.file.endsWith('.jpg')
            ? `main video[poster="${imagePath}"]`
            : `main img[src="${imagePath}"]`,
        ).length,
        `${route.path}: primary image must appear on the page`,
      ).toBeGreaterThan(0);
      const preview = image.thumbnailUrl ?? image.contentUrl;
      expect($('meta[property="og:image"]').first().attr('content')).toBe(preview);
      expect($('meta[name="twitter:image"]').attr('content')).toBe(preview);
    }
    for (const faq of graph.filter((n: { '@type': string }) => n['@type'] === 'FAQPage')) {
      for (const q of faq.mainEntity) {
        const id = new URL(q.url).hash.slice(1);
        const answer = $(`[id="${id}"]`);
        expect(answer.length, `${route.path}#${id}`).toBe(1);
        expect(normalize(answer.find('summary').text())).toBe(normalize('Q.' + q.name));
        expect(normalize(answer.find('p').first().text())).toBe(normalize(q.acceptedAnswer.text));
      }
    }
    const links = new Set(
      $('main a[href]')
        .map(
          (_, el) =>
            new URL($(el).attr('href')!, manifest.origin + manifest.basePath + route.path).href,
        )
        .get(),
    );
    navigation.set(
      manifest.origin + manifest.basePath + route.path,
      [...links].map((href) => {
        const parsed = new URL(href);
        parsed.hash = '';
        parsed.search = '';
        return parsed.href;
      }),
    );
    for (const list of graph.filter((n: { '@type': string }) => n['@type'] === 'ItemList'))
      for (const entry of list.itemListElement)
        expect(links.has(entry.item.url), `${route.path}: ${entry.item.url}`).toBe(true);
    const robots = $('meta[name="robots"]').attr('content') ?? '';
    if (route.indexable) expect(robots, route.path).not.toContain('noindex');
    expect(JSON.stringify(graph)).not.toMatch(
      /user-confirmed-publication|medicalReviewCompleted|publicationAuthorized/,
    );
  }
  // A patient guide must remain reachable through page links, even without search or a sitemap.
  const reached = new Set<string>();
  const queue = [manifest.origin + manifest.basePath + '/'];
  while (queue.length) {
    const current = queue.shift()!;
    if (reached.has(current) || /\/(search|sitemap)\/$/.test(current)) continue;
    reached.add(current);
    queue.push(...(navigation.get(current) ?? []));
  }
  for (const route of manifest.routes.filter(
    (r: { id: string }) => !['search', 'sitemap', 'not-found', 'privacy', 'cases'].includes(r.id),
  )) {
    expect(
      reached.has(manifest.origin + manifest.basePath + route.path),
      `Guide unreachable without search: ${route.path}`,
    ).toBe(true);
  }
});
test('SearchAction URL opens the requested search and remains editable', async ({ page }) => {
  await page.goto(
    `http://127.0.0.1:3000${manifest.basePath}/search/?q=${encodeURIComponent('심장초음파')}`,
  );
  await expect(page.locator('#site-query')).toHaveValue('심장초음파');
  await expect(page.locator('.result-card').first()).toContainText('심장초음파');
  await page.locator('#site-query').fill('기숙사');
  await expect(page.locator('.result-card').first()).toContainText('기숙사');
});

test('the build records each video source in page order including fallback files', async () => {
  const found = new Set<string>();
  for (const route of manifest.routes) {
    const html = fs.readFileSync('out/' + route.file, 'utf8');
    const paths: string[] = [];
    if (html.includes('<video')) {
      const $ = load(html);
      for (const node of $('video[src],video source[src]').toArray()) {
        const src = $(node).attr('src')!;
        expect(src.startsWith(manifest.basePath + '/assets/cardio/')).toBe(true);
        const path = src.slice(manifest.basePath.length);
        paths.push(path);
        found.add(path);
      }
    }
    expect(route.videoPaths, route.path).toEqual(paths);
  }
  expect([...found].sort()).toEqual(Object.keys(manifest.videos).sort());
  expect(found.size).toBeGreaterThan(0);
});
