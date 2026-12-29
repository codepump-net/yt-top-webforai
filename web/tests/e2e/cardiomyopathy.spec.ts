import { test, expect } from '@playwright/test';
import catalog from '../../../content/cardiomyopathy.json';

const guide = (slug = '') => './diseases/cardio/' + slug + 'cardiomyopathy/';

test('finds exact sections in cardiomyopathy guides without sending patient queries', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto(guide());
  const search = page.getByRole('searchbox', { name: '심근병증 네 편 통합 검색' });
  await expect(search).toBeVisible();
  const requests: string[] = [];
  page.on('request', (request) =>
    requests.push(decodeURIComponent(request.url()) + (request.postData() ?? '')),
  );
  await expect(page.locator('.cm-cards a')).toHaveCount(4);
  await expect(page.locator('.cm-topic a')).toHaveCount(32);
  await search.fill('박출률');
  await expect(page.locator('.cm-count')).toContainText('19개');
  await expect(page.locator('.cm-result mark').first()).toHaveText('박출률');
  await expect(page.locator('.cm-result').first()).toHaveAttribute(
    'href',
    /restrictive-cardiomyopathy\/#p3$/,
  );
  await page.locator('.cm-more').click();
  await expect(page.locator('.cm-result')).toHaveCount(19);
  await search.fill('가족검진');
  await expect(page.locator('.cm-result')).toHaveCount(5);
  await search.fill('ARVC');
  await expect(page.locator('.cm-result').first()).toHaveAttribute(
    'href',
    /arrhythmogenic-cardiomyopathy\/#p1$/,
  );
  await search.fill('결과없음123');
  await expect(page.locator('.cm-count')).toContainText('일치하는 항목이 없습니다');
  await search.press('Escape');
  expect(requests.join(' ')).not.toMatch(/가족검진|박출률|ARVC|결과없음123/);
  await page.locator('.cm-chips button[aria-pressed]').filter({ hasText: '가족검진' }).click();
  await page.locator('.cm-topic:visible a').nth(1).click();
  await expect(page).toHaveURL(/hypertrophic-cardiomyopathy\/#p17$/);
  await expect(page.locator('#p17 h2')).toBeInViewport();
});

test('retains direct links, printed poster, native fallback and topic navigation without script', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(guide());
    await expect(page.locator('.cm-topic:visible a')).toHaveCount(32);
    await page.locator('.cm-cards a').first().click();
    await expect(page.locator('.cm-body')).toHaveCount(20);
    await expect(page.locator('.cm-body video[controls]')).toHaveCount(2);
    await expect(page.locator('.cm-file')).toHaveCount(2);
    await expect(page.locator('a.cardio-zoom')).toHaveCount(5);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('#p10 .cm-print-poster')).toBeVisible();
  } finally {
    await context.close();
  }
});

test('checks image toggles, chapter navigation and frame controls on each guide', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [i, card] of catalog.cards.entries()) {
    const url = guide(card.id.slice('cardio-'.length, -'cardiomyopathy'.length));
    await page.goto(url);
    await page.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
    await expect(page.locator('.article-toc .more-sections')).toHaveCount(6);
    await expect(page.locator('.cm-body')).toHaveCount([20, 20, 19, 20][i]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    const first = page
      .locator('.cm-exam')
      .filter({ has: page.locator('.cardio-switch') })
      .first();
    const zoom = first.locator('.cardio-zoom');
    await expect(zoom).toBeVisible();
    const marked = await zoom.getAttribute('href');
    await zoom.click();
    const modal = page.locator('.cardio-viewer');
    await modal.getByRole('button', { name: '원본 보기' }).click();
    await expect(modal.locator('img')).toHaveAttribute('alt', /원본/);
    await expect(zoom).not.toHaveAttribute('href', marked!);
    await page.keyboard.press('Escape');
    await expect(zoom).toBeFocused();
    await expect(zoom.locator('.cm-print-marked')).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(zoom.locator('.cm-print-marked')).toBeVisible();
    await expect(zoom.locator('.cm-unmarked')).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
    await first.locator('.cardio-switch').click();
    await expect(zoom).toHaveAttribute('href', marked!);

    for (const [key, config] of Object.entries(catalog.playback)) {
      if (!key.startsWith(card.id + '#')) continue;
      const figure = page.locator(key.slice(key.indexOf('#')) + ' figure');
      const movie = figure.locator('video');
      for (const still of [...config.stills].reverse()) {
        const control = figure.getByRole('button', { name: still.label, exact: true });
        await control.click();
        await expect(control).toHaveAttribute('aria-pressed', 'true');
        await expect(figure.locator('.cm-playback')).toHaveText(still.label + ' · 정지');
        await expect
          .poll(() =>
            movie.evaluate((v: HTMLVideoElement) =>
              v.paused && !v.seeking && v.readyState >= 2 ? v.currentTime : -1,
            ),
          )
          .toBeCloseTo((still.frame + 0.35) / config.fps, 3);
      }
      await figure.getByRole('button', { name: '0.5배속' }).click();
      await expect
        .poll(() =>
          movie.evaluate(
            (v: HTMLVideoElement) => !v.paused && v.playbackRate === 0.5 && v.currentTime > 0.05,
          ),
        )
        .toBe(true);
      await figure.getByRole('button', { name: '일시정지' }).click();
      await figure.getByRole('button', { name: '표시 숨기기' }).click();
      await expect(figure.locator('.cm-overlay')).toBeHidden();
      await page.emulateMedia({ media: 'print' });
      await expect(figure.locator('.cm-overlay')).toBeVisible();
      await expect(figure.locator('.cm-print-poster')).toBeVisible();
      await page.emulateMedia({ media: 'screen' });
      await expect(figure.locator('.cm-overlay')).toBeHidden();
      await figure.getByRole('button', { name: '표시 보기' }).click();
      await expect(figure.locator('.cm-overlay')).toBeVisible();
      const range = await page.request.get((await movie.getAttribute('src'))!, {
        headers: { Range: 'bytes=0-31' },
      });
      expect(range.status()).toBe(206);
      expect(range.headers()['content-type']).toBe('video/mp4');
    }
  }
});
