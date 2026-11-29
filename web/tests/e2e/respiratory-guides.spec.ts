import { expect, test } from '@playwright/test';
import fs from 'node:fs';

const { basePath } = JSON.parse(fs.readFileSync('reports/build-manifest.json', 'utf8'));
const root = `http://127.0.0.1:3000${basePath}`;

test('oxygen guidance keeps the emergency action and individual exceptions with the table', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(root + '/symptoms/respiratory/low-oxygen-saturation/');
    await expect(page.locator('.urgent-note')).toContainText('119');
    const table = page.getByRole('table', { name: /코로나19 재택 관찰/ });
    await expect(table.getByRole('row').filter({ hasText: '92% 이하' })).toContainText('응급실');
    await expect(table.getByRole('row').filter({ hasText: '93–94%' })).toContainText('당일');
    await expect(table.getByRole('row').filter({ hasText: '가정 산소치료' })).toContainText('개인별 기준');
    const pregnancy = table.getByRole('row').filter({ hasText: '임신' });
    await expect(pregnancy).toContainText('94% 이하이면 기다리지 말고 즉시 병원');
    await pregnancy.getByRole('link', { name: '참고문헌 3번', exact: true }).click();
    await expect(page).toHaveURL(/#ref-3$/);
    await expect(page.locator('#ref-3 a').first()).toHaveAttribute('href', /merseycare\.nhs\.uk/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await context.close();
});

test('patients can find the respiratory guides using everyday expressions', async ({ page }) => {
  await page.goto(root + '/symptoms/');
  const search = page.getByRole('searchbox');
  for (const [term, slug] of [
    ['피가래', 'blood-streaked-sputum'],
    ['숨쉴 때 가슴통증', 'pleuritic-chest-pain'],
    ['산소포화도', 'low-oxygen-saturation'],
    ['밤에 땀', 'persistent-cough-tuberculosis'],
  ]) {
    await search.fill(term);
    await expect(page.locator(`.result-card[href$="/symptoms/respiratory/${slug}/"]`)).toBeVisible();
  }
});
