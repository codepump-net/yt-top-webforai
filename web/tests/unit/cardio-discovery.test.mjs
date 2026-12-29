import { it, expect } from 'vitest';
import { load } from 'cheerio';
import { loadContent } from '../../scripts/data.mjs';
import { pageImage } from '../../src/lib/page-image.mjs';
import { childPages, createStructuredData } from '../../src/lib/structured-data.mjs';
import { sha256 } from '../../scripts/content-contract.mjs';
import { cardioCollections } from '../../src/lib/information-architecture.mjs';

const data = await loadContent();
const pages = data.pages;
const find = (id) => pages.find((p) => p.id === id);
const scope = [
  ...cardioCollections.flatMap((c) => [c.id, ...c.cards.map((p) => p.id)]),
  'cardio-arrhythmia-tests',
].map(find);
it.each([
  ['atrial-fibrillation', 'topic-06', '뇌졸중'],
  ['atrial-flutter', 'topic-03', '150'],
  ['premature-atrial-contractions', 'topic-01', '약하게'],
  ['premature-ventricular-contractions', 's2', '전체 박동'],
])(
  'keeps the emergency notice, a direct answer and a real supporting section together on %s',
  (slug, anchor, term) => {
    const page = find('cardio-' + slug);
    const $ = load(page.blocks[0].bodyHtml, {}, false);
    expect($.root().children().first().is('.warn:contains("119")')).toBe(true);
    const answer = $('.warn + p');
    expect(answer.text()).toContain(term);
    expect(answer.next().is('.quick')).toBe(true);
    expect(answer.find('a').attr('href')).toBe('#' + anchor);
    expect(page.blocks.some((b) => b.id === anchor && b.bodyHtml)).toBe(true);
  },
);

it('records the directory membership with its edit date when listing links change', () => {
  for (const id of ['diseases', 'sitemap']) {
    const page = find(id);
    const listed = childPages(page, pages);
    const links = listed.map((p) => [p.path, p.title, p.description]);
    if (id === 'diseases')
      for (const c of cardioCollections) links.push([find(c.id).path, c.title]);
    // Recheck the editorial dates whenever the visible list or item metadata changes.
    expect({ id, links: sha256(links), modifiedAt: page.modifiedAt }).toMatchSnapshot(id);
    expect(page.updatedAt >= '2026-12-29').toBe(true);
    expect(links.map((l) => l[0])).toEqual(
      expect.arrayContaining(
        scope
          .filter((p) => id === 'sitemap' || p.id !== 'cardio-arrhythmia-tests')
          .map((p) => p.path),
      ),
    );
  }
});

it('uses distinct curated diagrams or educational posters, including on both hubs', () => {
  expect(scope).toHaveLength(33);
  const seen = new Set();
  for (const p of scope) {
    const image = pageImage(p, data);
    expect(image, p.id).toBeTruthy();
    expect(image.file).toMatch(/^\/assets\/cardio\/[a-f0-9]{64}\.(jpg|svg)$/);
    expect(image.caption.length).toBeGreaterThan(6);
    const preview = image.preview ?? image.file;
    expect(preview).toMatch(/\.(jpg|png)$/);
    seen.add(preview);
    const absolute = (path) => 'https://example.org/review' + path;
    const graph = createStructuredData({ ...data, page: p, absolute, breadcrumbs: [p] })['@graph'];
    const pageNode = graph.find((n) => n['@id'] === absolute(p.path) + '#webpage');
    const picture = graph.find((n) => n['@id'] === pageNode.primaryImageOfPage['@id']);
    expect(picture.contentUrl).toBe(absolute(image.file));
    if (p.template === 'article-detail')
      expect(graph.find((n) => n['@type'] === 'Article').image).toEqual(
        pageNode.primaryImageOfPage,
      );
  }
  expect(seen.size).toBe(scope.length);
});
