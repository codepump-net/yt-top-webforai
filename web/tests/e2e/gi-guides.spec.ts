import { expect, test } from '@playwright/test';
import fs from 'node:fs';

const { basePath } = JSON.parse(fs.readFileSync('reports/build-manifest.json', 'utf8'));

test('a reader can follow a clinical citation and its companion resource without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:3000${basePath}/symptoms/gi/early-satiety/`);
  await page.locator('.article-section a[href="#ref-4"]').first().click();
  await expect(page).toHaveURL(/#ref-4$/);
  const reference = page.locator('#ref-4');
  await expect(reference.getByRole('link')).toHaveCount(2);
  await expect(reference.getByRole('link').first()).toHaveAttribute(
    'href',
    /gastroparesis\/diagnosis$/,
  );
  await expect(reference.getByRole('link').last()).toHaveAttribute(
    'href',
    /gastroparesis\/treatment$/,
  );
  await page.goto(`http://127.0.0.1:3000${basePath}/conditions/abdominal-pain/#m20-s6`);
  const warning = page.locator('#m20-s6');
  await expect(warning.getByRole('table')).toHaveCount(1);
  await expect(warning.locator('.answer-table-wrap + p')).toContainText('통증이 계속 심해지거나');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await context.close();
});

test('the symptom directory keeps its static list and finds words inside the new guides', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('search-index.json')) requests.push(request.url());
  });
  await page.goto(`http://127.0.0.1:3000${basePath}/symptoms/`);
  await expect(page.locator('.result-card[href*="/symptoms/gi/"]')).toHaveCount(23);
  expect(requests).toHaveLength(0);
  await page.getByRole('searchbox').fill('정맥수액은');
  await expect(
    page.locator('.result-card[href$="/symptoms/gi/persistent-vomiting/"]'),
  ).toBeVisible();
  expect(requests).toEqual([`http://127.0.0.1:3000${basePath}/search-index.json`]);
});
