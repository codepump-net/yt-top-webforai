import { it, expect } from 'vitest';
import { load } from 'cheerio';
import catalog from '../../../content/arrhythmia.json' with { type: 'json' };
import pages from '../../../content/pages.json' with { type: 'json' };
import { articleFragment } from '../../src/lib/article-fragment.mjs';
import { cardiovascularIds } from '../../src/lib/information-architecture.mjs';
import { childPages } from '../../src/lib/structured-data.mjs';

const guide = (id) => pages.find((p) => p.id === id);
const hub = guide('cardio-arrhythmia');
const tests = guide('cardio-arrhythmia-tests');
const articles = catalog.cards.map((c) => guide(c.id));

it('keeps all six groups, structured links and the separate test guide in sync', () => {
  const ids = articles.map((p) => p.id);
  expect(new Set(ids).size).toBe(26);
  expect(Object.values(Object.groupBy(catalog.cards, (c) => c.group)).map((g) => g.length)).toEqual(
    [4, 2, 3, 6, 5, 6],
  );
  expect(childPages(hub, pages).map((p) => p.id)).toEqual(ids);
  expect(cardiovascularIds).toEqual(expect.arrayContaining(ids));
  expect(cardiovascularIds).not.toContain(hub.id);
  expect(cardiovascularIds).not.toContain(tests.id);
  for (const p of articles) expect(p.related).toEqual(expect.arrayContaining([hub.id, tests.id]));
});

it('keeps the original series numbers and labels only numbered manuscript sections', () => {
  expect(catalog.cards.map((card) => card.number).sort()).toEqual(
    Array.from({ length: 26 }, (_, i) => String(i + 9).padStart(3, '0')),
  );
  let total = 0;
  for (const card of catalog.cards) {
    expect(guide(card.id).blocks[0].heading).toBe(card.question);
    expect(card.term).toBeTruthy();
  }
  for (const article of [...articles, tests]) {
    let section = 0;
    for (const [index, block] of article.blocks.entries()) {
      if (index && block.bodyHtml) {
        expect(block.heading.startsWith(String(++section).padStart(2, '0') + ' ')).toBe(true);
      } else {
        expect(block.heading).not.toMatch(/^\d{2} /);
      }
    }
    if (article === tests) expect(section).toBe(4);
    else total += section;
  }
  expect(total).toBe(344);
});

it('retains the original section and question anchors on all five revised articles', () => {
  const anchors = [
    'definition',
    'risk-factors',
    'symptoms',
    'diagnosis',
    'treatment',
    'daily-care',
    'urgent-signs',
    'clinic-care',
    'referral',
    'related-symptoms',
    'summary',
    'question-1',
    'question-2',
    'question-3',
  ];
  for (const slug of [
    'atrial-fibrillation',
    'premature-ventricular-contractions',
    'supraventricular-tachycardia',
    'bradyarrhythmia',
    'dilated-cardiomyopathy',
  ]) {
    const p = guide('cardio-' + slug);
    expect(p.path).toBe('/diseases/cardio/' + slug + '/');
    const ids = [
      ...p.blocks.flatMap((b) => [b.id, b.legacyAnchor]),
      ...p.questions.map((q) => q.id),
    ];
    for (const a of anchors)
      expect(
        ids.filter((v) => v === a),
        slug + '#' + a,
      ).toHaveLength(1);
  }
});

it('retains the 206 tables, 385 distinct media files, 47 ECG pairs and every external playback link', () => {
  const media = new Set([catalog.image.src]);
  const fragments = [...articles, tests].flatMap((p) =>
    p.blocks
      .filter((b) => b.bodyHtml)
      .map((b) => {
        const result = articleFragment(b.bodyHtml, '/review');
        result.media.forEach((f) => media.add(f));
        return result.html;
      }),
  );
  const $ = load(fragments.join(''));
  expect(media.size).toBe(385);
  expect($('.table-wrap[tabindex="0"] > table')).toHaveLength(206);
  expect(
    $('video[controls][playsinline][preload="none"][poster][loading="lazy"][width][height]'),
  ).toHaveLength(72);
  expect($('iframe[loading="lazy"][title]')).toHaveLength(27);
  const films = new Set();
  $('iframe').each((_, f) => {
    const src = new URL($(f).attr('src'));
    const id = src.pathname.split('/').at(-1);
    films.add(id);
    const links = $(f)
      .closest('figure')
      .find('a:not(.ytshot)')
      .map((_, a) => $(a).attr('href'))
      .get();
    expect(
      links.some((link) => link.includes(id)),
      id,
    ).toBe(true);
  });
  expect(films.size).toBe(19);
  const toggles = $('figure:has(button.cardio-switch)');
  expect(toggles).toHaveLength(47);
  toggles.each((_, f) => {
    const link = $(f).find('a.cardio-zoom');
    const img = link.find('img');
    expect(img.attr('data-plain')).toMatch(/^\/review\/assets\/cardio\//);
    expect(img.attr('data-plain-alt')).toBeTruthy();
    expect(img.attr('data-plain')).not.toBe(img.attr('src'));
    expect(img.attr('src')).toBe(link.attr('href'));
  });
  expect($('a[href="/review/services/heart/holter/"]')).toHaveLength(2);
  expect($('a[href^="https://yttop.kr/"]')).toHaveLength(0);
});

it('keeps embedded controls and videos within the static article allowlist', () => {
  for (const html of [
    '<input type="text">',
    '<button type="submit">x</button>',
    '<img src="/assets/other.png" onerror="alert(1)">',
    '<img data-plain="https://example.org/other.jpg">',
    '<a href="/services/heart/holter/extra/">wrong</a>',
    '<iframe src="https://www.youtube-nocookie.com/embed/wNPeVZ_9j_g?start=4&autoplay=1"></iframe>',
    '<iframe src="https://example.org/embed/wNPeVZ_9j_g"></iframe>',
  ])
    expect(() => articleFragment(html)).toThrow();
});
