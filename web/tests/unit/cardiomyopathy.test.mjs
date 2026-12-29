import { it, expect } from 'vitest';
import { load } from 'cheerio';
import catalog from '../../../content/cardiomyopathy.json' with { type: 'json' };
import pages from '../../../content/pages.json' with { type: 'json' };
import { articleFragment } from '../../src/lib/article-fragment.mjs';
import { cardioParent, cardiovascularIds } from '../../src/lib/information-architecture.mjs';
import { childPages } from '../../src/lib/structured-data.mjs';

const hub = pages.find((p) => p.id === 'cardio-cardiomyopathy');
const articles = catalog.cards.map((card) => pages.find((p) => p.id === card.id));

it('keeps the four cardiomyopathy guides in order with distinct topic destinations', () => {
  expect(cardiovascularIds).not.toContain(hub.id);
  expect(childPages(hub, pages).map((p) => p.id)).toEqual(catalog.cards.map((c) => c.id));
  expect(articles.map((p) => p.path.split('/')[3])).toEqual(
    ['dilated', 'hypertrophic', 'restrictive', 'arrhythmogenic'].map((t) => t + '-cardiomyopathy'),
  );
  expect(catalog.topics).toHaveLength(8);
  expect(catalog.topics.find((t) => t.label === '가족검진').anchors).toEqual([
    'p14',
    'p17',
    'p15',
    'p18',
  ]);
  for (const [i, p] of articles.entries()) {
    expect(cardioParent(p.id)).toBe(hub.id);
    const sections = p.blocks.filter((b) => b.bodyHtml);
    expect(sections).toHaveLength([20, 20, 19, 20][i]);
    const topicIds = catalog.topics.map((t) => t.anchors[i]);
    expect(new Set(topicIds).size).toBe(8);
    for (const id of [...topicIds, ...Object.keys(catalog.cards[i].keywords)])
      expect(sections.some((b) => b.id === id)).toBe(true);
  }
});

it('preserves longstanding links into the dilated cardiomyopathy guide', () => {
  const page = articles[0];
  const ids = [
    ...page.blocks.flatMap((b) => [b.id, b.legacyAnchor]),
    ...page.questions.map((q) => q.id),
  ];
  for (const id of [
    'definition',
    'risk-factors',
    'symptoms',
    'diagnosis',
    'treatment',
    'urgent-signs',
    'daily-care',
    'clinic-care',
    'referral',
    'related-symptoms',
    'summary',
    'question-1',
    'question-2',
    'question-3',
  ])
    expect(ids.filter((value) => value === id)).toHaveLength(1);
  expect(page.questions[1].links).toContainEqual(
    expect.objectContaining({ pageId: page.id, anchor: 'p14' }),
  );
});

it('checks both image variants, overlays, individual freeze frames, and sources in each manuscript', () => {
  const media = new Set(catalog.cards.map((c) => c.image));
  const movies = [];
  for (const [i, article] of articles.entries()) {
    const sections = article.blocks.filter((b) => b.bodyHtml);
    const $ = load(
      sections
        .map((block) => {
          const fragment = articleFragment(block.bodyHtml, '/preview');
          for (const path of fragment.media) {
            media.add(path);
            expect(fragment.html).toContain('/preview' + path);
          }
          if (fragment.html.includes('<video')) movies.push(article.id + '#' + block.id);
          return fragment.html;
        })
        .join(''),
    );
    expect($('table')).toHaveLength([9, 9, 10, 11][i]);
    expect($('figure .cardio-zoom')).toHaveLength([5, 5, 3, 5][i]);
    expect($('figure .cm-plain')).toHaveLength([4, 5, 2, 4][i]);
    expect($('figure video[poster] + img.cm-overlay')).toHaveLength([2, 1, 1, 2][i]);
    expect($('figure .source')).toHaveLength([7, 6, 4, 7][i]);
    expect($('.cm-urgent')).toHaveLength([1, 1, 2, 2][i]);
    expect(sections.flatMap((b) => b.sourceIds)).toHaveLength([49, 45, 40, 49][i]);
    if (!i)
      expect($('figure a[href="https://creativecommons.org/licenses/by-sa/3.0/"]')).toHaveLength(2);
  }
  expect(media.size).toBe(55);
  expect(movies).toEqual(Object.keys(catalog.playback));
  expect(
    Object.values(catalog.playback).map((p) => [p.fps, ...p.stills.map((s) => s.frame)]),
  ).toEqual([
    [51, 0, 17],
    [51, 10, 27],
    [43, 0, 16],
    [50, 0, 17],
    [24, 0, 9],
    [20, 0, 12],
  ]);
});
