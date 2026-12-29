// Measure what a reader can extract from the exported main content. Keep closed
// details (including FAQs), but exclude JSON-LD, hydration data and UI controls.
const text = (node) => node.text().replace(/\s+/g, ' ').trim();
const urls = (links) =>
  new Set(
    links
      .toArray()
      .map((link) => link.attribs.href)
      .filter((href) => /^https?:\/\//i.test(href)),
  );

export function renderedMetrics($) {
  const main = $('main').clone();
  main
    .find(
      'script, style, template, noscript, [hidden], [aria-hidden="true"], .sr-only, button, svg',
    )
    .remove();
  const article = main.find('.main-article').clone();
  article.find('.provenance, .article-toc, nav, .quick').remove();
  const sections = article.find('.article-section:not(.qa-section)');
  const faq = article.find('.qa-list details');
  const footnotes = sections.find('sup a[href]');
  const targets = new Set(
    footnotes
      .toArray()
      .map((a) => a.attribs.href)
      .filter((href) => href.startsWith('#'))
      .map((href) => href.slice(1)),
  );
  // Numbered references occur both as list items and as individual paragraphs.
  const references = sections.find('[id]').filter((_, el) => targets.has(el.attribs.id));
  const footerUrls = urls(main.find('#sources a[href]'));
  const referenceUrls = urls(references.find('a[href]'));
  const supportingUrls = urls(article.find('.answer-sources a[href], .refs-extra a[href]'));
  const mediaUrls = urls(
    sections
      .find(
        'figure a[href], .sourcecopy a[href], .ed a[href], .credit a[href], .credits a[href], .source-links a[href]',
      )
      .not('.refs-extra a'),
  );
  const sourceUrls = new Set([
    ...footerUrls,
    ...referenceUrls,
    ...supportingUrls,
    ...urls(footnotes),
  ]);
  const citation =
    '.answer-sources a[href], sup a[href], .refs-extra a[href], .source-links a[href]';
  const linked = (elements) => elements.filter((_, el) => $(el).find(citation).length > 0).length;
  const sourceLinkedBlocks = linked(sections);
  const sourceLinkedQuestions = linked(faq);
  // Capture citation metrics before stripping attribution from the two prose measures.
  references.remove();
  article
    .find(
      '.answer-sources, .source-links, .refs-extra, .sourcecopy, .ed, .credit, .credits, figcaption small, figcaption a[href^="http"]',
    )
    .remove();
  const headings = sections.find('h2,h3').filter((_, h) => /[?？]$/.test(text($(h))));
  const paragraphText = new Set(
    sections
      .find('p')
      .toArray()
      .map((el) => text($(el))),
  );
  const answers = faq.toArray().map((el) => text($(el).find('p').first()));
  const prose = sections.clone();
  prose.find('.context-links').remove();
  return {
    mainTextChars: text(main).length,
    ownArticleTextCharsExcludingSources: text(article).length,
    authoredIntroAndBlocksChars: [text(main.find('.page-intro')), text(prose)]
      .filter(Boolean)
      .join(' ').length,
    faqCount: faq.length,
    questionHeadingCount: headings.length,
    questionCount: faq.length + headings.length,
    answersRepeatingBody: answers.filter((a) => a && paragraphText.has(a)).length,
    sourceLinkedBlocks,
    sourceLinkedQuestions,
    inlineCitationCount: footnotes.length,
    footerSourceLinkCount: footerUrls.size,
    referenceLinkCount: referenceUrls.size,
    supportingSourceLinkCount: supportingUrls.size,
    mediaSourceLinkCount: mediaUrls.size,
    sourceLinkCount: sourceUrls.size,
    sourceLinkUrls: [...sourceUrls],
    comparisonTables: main.find('table').length,
    contextualLinks: main.find('.context-links a[href]').length,
  };
}
