import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import pages from '../../../content/pages.json';
import images from '../../../content/cardio-images.json';

test('the standalone SEO report reads the entire current export without external evidence', () => {
  execFileSync(process.execPath, ['scripts/seo-review.mjs']);
  const report = JSON.parse(fs.readFileSync('reports/seo-review/metrics.json', 'utf8'));
  expect(report.summary).toMatchObject({
    routes: pages.length,
    comparisonRequested: false,
    baselines: [],
    missingBaselines: [],
  });
  const cardio = report.pages.filter((p: { id: string }) => Object.hasOwn(images, p.id));
  expect(cardio.length).toBe(Object.keys(images).length);
  expect(
    cardio.reduce((n: number, p: { comparisonTables: number }) => n + p.comparisonTables, 0),
  ).toBe(245);
  const flutter = cardio.find((p: { id: string }) => p.id === 'cardio-atrial-flutter');
  expect(flutter.authoredIntroAndBlocksChars).toBeGreaterThan(10000);
  expect(flutter.questionHeadingCount).toBeGreaterThan(0);
  expect(flutter).toMatchObject({
    inlineCitationCount: 93,
    footerSourceLinkCount: 3,
    referenceLinkCount: 17,
    sourceLinkCount: 19,
    declaredSourceCount: 3,
    sourceCount: 19,
    // The Holter reference (#r8) belongs to the clinic's original site.
    externalSourceCount: 18,
  });
  expect(flutter.externalSourceUrls).not.toContain('https://www.yttop.co.kr/36');
  const reference = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12755234/';
  expect(flutter.externalSourceUrls).toContain(reference);
  expect(report.summary.uniqueExternalMedicalSourceUrls).toContain(reference);
  expect(new Set(flutter.externalSourceUrls).size).toBe(flutter.externalSourceCount);
  const header = fs.readFileSync('reports/seo-review/page-metrics.csv', 'utf8').split('\n')[0];
  for (const field of [
    'footerSourceLinkCount',
    'referenceLinkCount',
    'supportingSourceLinkCount',
    'mediaSourceLinkCount',
    'sourceLinkCount',
  ]) {
    expect(header).toContain('"' + field + '"');
    expect(report.summary[field]).toBe(
      report.pages.reduce((n: number, row: Record<string, number>) => n + row[field], 0),
    );
  }
});

test.describe('static disease guides', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  test('displays the edit date and keeps the answer link usable after the emergency alert', async ({
    page,
  }) => {
    for (const slug of [
      'atrial-flutter',
      'atrial-fibrillation',
      'premature-atrial-contractions',
      'premature-ventricular-contractions',
    ]) {
      const record = pages.find((p) => p.id === 'cardio-' + slug)!;
      await page.goto('.' + record.path);
      await expect(page.locator('.content-updated time')).toBeVisible();
      const section = page.locator('.article-section').first();
      await expect(section.locator('.warn').first()).toContainText('119');
      const answer = section.locator('.warn + p a');
      const anchor = (await answer.getAttribute('href'))!;
      await answer.click();
      await expect(page.locator(anchor + ' > h2')).toBeInViewport();
      expect(new URL(page.url()).hash).toBe(anchor);
    }
  });
});
