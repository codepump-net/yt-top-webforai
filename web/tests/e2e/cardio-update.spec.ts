import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const manifest = JSON.parse(fs.readFileSync('reports/build-manifest.json', 'utf8'));
const url = (path: string) => `http://127.0.0.1:3000${manifest.basePath}${path}`;

test('category aliases, actual counts and expanded symptom categories work', async ({ page }) => {
  await page.goto(url('/diseases/'));
  await page.getByLabel('어떤 질환이 궁금하신가요?').fill('심장혈관');
  await expect(page.locator('.result-card')).toHaveCount(23);
  await expect(page.locator('.result-count')).toContainText('23개');
  await page.getByRole('button', { name: '심장·혈관 23개', exact: true }).click();
  await expect(page.getByRole('button', { name: '심장·혈관 23개', exact: true })).toContainText(
    '23',
  );
  await expect(page.locator('.result-count')).toHaveText('심장·혈관 · “심장혈관” 검색 결과 23개');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.goto(url('/symptoms/'));
  await expect(page.locator('.filter-row button')).toHaveCount(12);
  await page.getByRole('button', { name: '신장 9개', exact: true }).click();
  await expect(page.locator('.result-card')).toHaveCount(9);
  await expect(page.locator('.result-card[href$="/symptoms/gi/flank-pain/"]')).toBeVisible();
  await page.getByRole('button', { name: '내분비·대사·전신 증상 22개', exact: true }).click();
  await expect(page.locator('.result-card')).toHaveCount(22);
  await expect(page.locator('.result-count')).toHaveText('내분비·대사·전신 증상 · 22개');
  await page.getByRole('button', { name: '전체 150개', exact: true }).click();
  await expect(page.locator('.result-card')).toHaveCount(150);
  await page.getByRole('button', { name: '암 치료 중 증상 17개', exact: true }).click();
  await expect(page.locator('.result-card')).toHaveCount(17);
  await page.getByRole('button', { name: '호흡기·감염 16개', exact: true }).click();
  await expect(page.locator('.result-card')).toHaveCount(16);
  await expect(page.locator('.result-card[href$="/conditions/influenza/"]')).toBeVisible();
});

test('site search includes the introductory definition of a disease', async ({ page }) => {
  await page.goto(url('/search/?q=높은%20혈압이%20지속되는'));
  const first = page.locator('.result-card').first();
  await expect(first).toHaveAttribute('href', manifest.basePath + '/diseases/cardio/hypertension/');
  await expect(first).toContainText('고혈압이란 무엇인가요?');
});

test('new disease is accessible, uses the disease menu and has one complete footer on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url('/diseases/cardio/heart-failure/'));
  await expect(page.locator('.page-category')).toHaveText('질환백과');
  await expect(page.locator('.qa-list details')).toHaveCount(3);
  await expect(page.locator('.article-footer')).toHaveCount(1);
  await expect(page.locator('.medical-safety')).toHaveCount(1);
  await expect(page.locator('.heart-reservation')).toHaveCount(1);
  await expect(page.locator('.document-notice')).toHaveCount(0);
  await page.locator('.article-clinic summary').click();
  await expect(page.locator('.article-clinic')).toContainText('031-202-7555');
  await expect(page.locator('.article-clinic')).toContainText('지하주차장');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.screenshot({ path: 'reports/cardio-heart-failure-mobile.png', fullPage: true });
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.medical-safety')).toBeVisible();
});

test('test availability and emergency articles preserve different result times', async ({
  page,
}) => {
  await page.goto(url('/services/heart/cardiac-markers/'));
  const rows = page.locator('#purpose tbody tr');
  await expect(rows).toHaveCount(6);
  await expect(rows.first()).toContainText('20분');
  for (let i = 1; i < 6; i++) await expect(rows.nth(i)).toContainText('다음 날');
  await expect(page.locator('#planned-test')).toContainText('향후 도입 예정');
  await page.goto(url('/services/examinations/#ambulatory-blood-pressure'));
  await expect(page.locator('#ambulatory-blood-pressure')).toContainText('CART BP Pro');
  await expect(page.locator('#ambulatory-blood-pressure')).toContainText('약 1시간');
  await page.goto(url('/diseases/cardio/acute-myocardial-infarction/'));
  await expect(page.locator('.urgent-note')).toContainText('즉시 119');
  await expect(page.locator('#summary')).not.toContainText('안정적인 경우');
});

test('visa safety and document panels match all five translated page languages', async ({
  page,
}) => {
  for (const language of ['en', 'zh-hans', 'th', 'ru', 'ne']) {
    await page.goto(url(`/${language}/checkups/visa/`));
    await expect(page.locator('.article-footer')).toHaveCount(1);
    await expect(page.locator('.medical-safety')).toContainText('119');
    await expect(page.locator('.document-notice')).toHaveCount(1);
    await expect(page.locator('.article-clinic')).toHaveCount(0);
    expect(await page.locator('.article-footer').innerText()).not.toMatch(/[가-힣]/);
  }
});

test('revised cardiovascular articles retain their figures, tables and linked references on mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Exercise the local export independently of external video service availability.
  await page.route('https://www.youtube-nocookie.com/**', (route) => route.fulfill({ body: '' }));
  const articles = [
    ['hypertension', 3, 2, 8],
    ['secondary-hypertension', 2, 1, 6],
    ['dyslipidemia', 16, 2, 6],
    ['atherosclerosis', 6, 0, 6],
    ['stable-angina', 2, 0, 7],
    ['acute-myocardial-infarction', 6, 0, 8],
    ['vasospastic-angina', 3, 0, 5],
    ['myocardial-bridge', 1, 0, 6],
  ] as const;
  for (const [slug, images, tables, references] of articles) {
    await page.goto(url('/diseases/cardio/' + slug + '/'));
    const body = page.locator('.article-manuscript');
    await expect(body.locator('img')).toHaveCount(images);
    await expect(body.locator('table')).toHaveCount(tables);
    await expect(page.locator('#sources li[id^="guide-"]')).toHaveCount(references);
    const links = body.locator('a[href^="#"]');
    expect(
      await links.evaluateAll((elements) =>
        elements.every(
          (a) => document.querySelectorAll((a as HTMLAnchorElement).hash).length === 1,
        ),
      ),
    ).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    if (slug === 'acute-myocardial-infarction') {
      await expect(body.locator('iframe')).toHaveAttribute(
        'src',
        /youtube-nocookie\.com\/embed\/0Oe39EJvP7Q$/,
      );
      const video = body.locator('video');
      await video.evaluate(async (element: HTMLVideoElement) => {
        element.muted = true;
        await element.play();
      });
      await expect
        .poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime))
        .toBeGreaterThan(0);
    }
  }
});
