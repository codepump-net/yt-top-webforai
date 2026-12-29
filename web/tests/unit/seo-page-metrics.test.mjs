import { it, expect } from 'vitest';
import { load } from 'cheerio';
import { renderedMetrics } from '../../scripts/seo-page-metrics.mjs';
import pages from '../../../content/pages.json' with { type: 'json' };
import { articleFragment } from '../../src/lib/article-fragment.mjs';

it('counts manuscript text, tables, linked citations and FAQ answers once without navigation or JSON payloads', () => {
  const $ = load(`<main><script type="application/ld+json">{"name":"hidden"}</script>
    <p class="page-intro">요약</p><article class="main-article">
      <nav class="article-toc">어떤 검사인가요?</nav>
      <section class="article-section"><h2>어떤 검사인가요?</h2><div class="article-manuscript">
      <p>검사 안내</p><sup><a href="#r1">1</a></sup><table><tr><td>비교</td></tr></table>
      <span hidden>숨김</span><button>감추기</button></div></section>
      <section class="article-section"><h2>준비</h2><table class="answer-table"><tr><td>항목</td></tr></table></section>
      <section class="article-section qa-section"><div class="qa-list"><details>
        <summary>질문?</summary><p>검사 안내</p><ul class="answer-sources"><li><a href="https://example.org/">자료</a></li></ul>
      </details></div></section><aside class="provenance" id="sources"><a href="https://example.org/">자료</a></aside>
    </article></main>`);
  const metrics = renderedMetrics($);
  expect(metrics).toMatchObject({
    faqCount: 1,
    questionHeadingCount: 1,
    questionCount: 2,
    answersRepeatingBody: 1,
    comparisonTables: 2,
    sourceLinkedBlocks: 1,
    sourceLinkedQuestions: 1,
    inlineCitationCount: 1,
    sourceLinkCount: 1,
  });
  $('script, button, [hidden]').remove();
  expect(renderedMetrics($)).toEqual(metrics);
});

it('includes the actual atrial flutter manuscript even without a separate FAQ', () => {
  const guide = pages.find((p) => p.id === 'cardio-atrial-flutter');
  const sections = guide.blocks
    .map(
      (b) =>
        '<section class="article-section"><h2>' +
        b.heading +
        '</h2>' +
        articleFragment(b.bodyHtml ?? '').html +
        '</section>',
    )
    .join('');
  const footer = guide.sources.map((s) => '<a href="' + s.url + '">' + s.title + '</a>').join('');
  const metrics = renderedMetrics(
    load(
      '<main><article class="main-article">' +
        sections +
        '<aside id="sources" class="provenance">' +
        footer +
        '</aside></article></main>',
    ),
  );
  expect(metrics).toMatchObject({
    footerSourceLinkCount: 3,
    // Two pairs of numbered entries share a DOI.
    referenceLinkCount: 17,
    sourceLinkCount: 19,
    inlineCitationCount: 93,
  });
  expect(metrics.mediaSourceLinkCount).toBeGreaterThan(0);
  expect(metrics.authoredIntroAndBlocksChars).toBeGreaterThan(10000);
  expect(metrics.comparisonTables).toBe(2);
  expect(metrics.faqCount).toBe(0);
  expect(metrics.questionHeadingCount).toBeGreaterThan(0);
  expect(metrics.inlineCitationCount).toBeGreaterThan(0);
});

it('deduplicates source URLs per page and excludes referenced entries and credits from prose', () => {
  const $ = load(`<main><article class="main-article">
    <section class="article-section"><p>설명<sup><a href="#r1">1</a><a href="#r1">1</a></sup></p>
    <figure><figcaption>그림 설명<small class="source"><a href="https://example.org/figure">출처</a></small>
    <a class="cm-file" href="/local.mp4">영상</a></figcaption></figure>
    <ul class="answer-sources"><li><a href="https://example.org/a">자료</a></li></ul>
    <ol><li id="r1"><a href="https://example.org/a">출처</a><a href="https://example.org/b">보충 자료</a></li></ol>
    <a href="https://example.org/help">도움말</a></section>
    <aside id="sources" class="provenance"><a href="https://example.org/a">A</a></aside>
    </article></main>`);
  const metrics = renderedMetrics($);
  expect(metrics).toMatchObject({
    footerSourceLinkCount: 1,
    referenceLinkCount: 2,
    sourceLinkCount: 2,
    sourceLinkUrls: ['https://example.org/a', 'https://example.org/b'],
    mediaSourceLinkCount: 1,
    inlineCitationCount: 2,
  });
  $('#r1,.source,.answer-sources,.provenance').remove();
  const clean = renderedMetrics($);
  expect(metrics.authoredIntroAndBlocksChars).toBe(clean.authoredIntroAndBlocksChars);
  expect(metrics.ownArticleTextCharsExcludingSources).toBe(
    clean.ownArticleTextCharsExcludingSources,
  );
});
