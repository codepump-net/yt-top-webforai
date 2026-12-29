import { test, expect } from '@playwright/test';

test('retries an interrupted disease index on refocus without reloading or retrying each key', async ({
  page,
}) => {
  let attempts = 0;
  await page.route('**/search-index.json', (route) =>
    ++attempts === 1 ? route.abort() : route.continue(),
  );
  await page.goto('./diseases/#q=이완기혈압은');
  const search = page.locator('#site-query');
  await expect(page.getByText(/본문 검색을 불러오지 못했습니다/)).toBeVisible();
  await expect.soft(page.locator('.empty-state')).toHaveCount(0);
  await search.focus();
  await expect(page.locator('.result-card').first()).toHaveAttribute(
    'href',
    /\/cardio\/hypertension\/$/,
  );
  await expect(search).toHaveValue('이완기혈압은');
  await search.fill('이완기혈압');
  expect(attempts).toBe(2);
});

test('supports explicit retry after a failed lookup while editing', async ({ page }) => {
  let attempts = 0;
  await page.route('**/search-index.json', (route) =>
    ++attempts === 1 ? route.fulfill({ status: 503 }) : route.continue(),
  );
  await page.goto('./diseases/#q=VT');
  const retry = page.getByRole('button', { name: '본문 검색 다시 시도' });
  await expect(retry).toBeVisible();
  await expect(page.locator('.result-card').first()).toHaveAttribute(
    'href',
    /\/ventricular-tachycardia\/$/,
  );
  await retry.click();
  await expect(page.getByText('본문에서도 검색하고 있습니다.')).toHaveCount(0);
  await expect(retry).toHaveCount(0);
  await page.locator('#site-query').fill('이완기혈압은');
  await expect(page.locator('.result-card').first()).toHaveAttribute(
    'href',
    /\/cardio\/hypertension\/$/,
  );
  expect(attempts).toBe(2);
});

test('waits for the site index before announcing counts or no matches, even on failure', async ({
  page,
}) => {
  const gate = Promise.withResolvers<void>();
  await page.route('**/search-index.json', async (route) => {
    await gate.promise;
    await route.abort();
  });
  const results = page.locator('.empty-state, .result-count, .filter-count');
  try {
    await page.goto('./search/#q=VT');
    await expect(page.locator('#site-query')).toHaveValue('VT');
    await expect(page.locator('.search-load-status')).toContainText('불러오고 있습니다');
    await expect(results).toHaveCount(0);
    await page.locator('#site-query').fill('AT');
  } finally {
    gate.resolve();
  }
  await expect(page.locator('.search-load-status')).toContainText('불러오지 못했습니다');
  await expect(results).toHaveCount(0);
  await page.unroute('**/search-index.json');
  await page.getByRole('button', { name: '다시 불러오기' }).click();
  await expect(page.locator('.result-card').first()).toHaveAttribute(
    'href',
    /\/atrial-tachycardia\/$/,
  );
  await page.locator('#site-query').fill('zzzz없는항목');
  await expect(page.locator('.empty-state')).toBeVisible();
});

test('restores each hash query on back and forward after editing locally', async ({ page }) => {
  await page.goto('./search/#q=VT');
  const input = page.locator('#site-query');
  const first = page.locator('.result-card').first();
  await expect(first).toHaveAttribute('href', /\/ventricular-tachycardia\/$/);
  await page.evaluate(() => {
    location.hash = 'q=AT';
  });
  await expect(input).toHaveValue('AT');
  await input.fill('심장초음파');
  await expect(first).toContainText('심장초음파');
  await expect(page).toHaveURL(/#q=AT$/);
  await page.goBack();
  await expect(input).toHaveValue('VT');
  await expect(first).toHaveAttribute('href', /\/ventricular-tachycardia\/$/);
  await page.goForward();
  await expect(input).toHaveValue('AT');
  await expect(first).toHaveAttribute('href', /\/atrial-tachycardia\/$/);
});

test('reuses prepared article text and batches broad site results with keyboard access', async ({
  page,
}) => {
  await page.goto('./search/#q=VT');
  await expect(page.locator('.result-card').first()).toBeVisible();
  // Count repeated work independently of CPU speed.
  await page.evaluate(() => {
    const normalize = String.prototype.normalize;
    String.prototype.normalize = function (form) {
      if (this.length > 1000) document.body.dataset.renormalized = 'true';
      return normalize.call(this, form);
    };
  });
  const search = page.locator('#site-query');
  await search.fill('심');
  const cards = page.locator('.result-card');
  await expect(page.locator('.result-count')).toContainText('“심”');
  await expect(page.locator('body')).not.toHaveAttribute('data-renormalized', 'true');
  await expect(cards).toHaveCount(50);
  const total = Number((await page.locator('.result-count').innerText()).match(/(\d+)개/)![1]);
  expect(total).toBeGreaterThan(100);
  const more = page.getByRole('button', { name: /더 보기 \(/ });
  await more.press('Enter');
  await expect(cards).toHaveCount(100);
  await expect(cards.nth(50)).toBeFocused();
  for (let shown = 100; shown < total; shown += 50) await more.click();
  await expect(cards).toHaveCount(total);
  await expect(more).toHaveCount(0);
  expect(
    new Set(await cards.evaluateAll((links) => links.map((a) => a.getAttribute('href')))).size,
  ).toBe(total);
  await search.fill('심장');
  await expect(cards).toHaveCount(50);
});

test('restores the expanded results and the selected card after returning from a guide', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./search/#q=심');
  const cards = page.locator('.result-card');
  await expect(cards).toHaveCount(50);
  await page.getByRole('button', { name: /더 보기 \(/ }).click();
  await expect(cards).toHaveCount(100);
  const selected = cards.nth(55);
  await selected.scrollIntoViewIfNeeded();
  const href = await selected.getAttribute('href');
  await selected.click();
  await expect(page).toHaveURL(new URL(href!, page.url()).href);
  await page.goBack();
  await expect(page.locator('#site-query')).toHaveValue('심');
  await expect(cards).toHaveCount(100);
  await expect(selected).toHaveAttribute('href', href!);
  await expect(selected).toBeInViewport();
  await expect(selected).toBeFocused();
  await page.locator('#site-query').fill('심장');
  await expect(cards).toHaveCount(50);
});

test('skip links keep the edited query, filter and expanded results', async ({ page }) => {
  for (const path of ['./search/', './diseases/', './symptoms/', './diseases/cardio/arrhythmia/']) {
    await page.goto(path);
    const search = page.locator('#site-query');
    await search.fill('심');
    const filter = page.locator('.filter-row button').nth(1);
    await filter.click();
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    if (path === './search/') await page.getByRole('button', { name: /더 보기 \(/ }).click();
    // The directories show title matches before the full-text index adds body matches.
    await expect(page.getByText('본문에서도 검색하고 있습니다.')).toHaveCount(0);
    await expect(page.getByText(/본문 검색을 불러오지 못했습니다/)).toHaveCount(0);
    const cards = page.locator('.result-card');
    const urls = () => cards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
    const before = await urls();
    await page.locator('.skip-link').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
    await expect(search).toHaveValue('심');
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(urls).toEqual(before);
  }
});

test('a skip link keeps a pending directory search active until body matches arrive', async ({
  page,
}) => {
  const gate = Promise.withResolvers<void>();
  await page.route('**/search-index.json', async (route) => {
    await gate.promise;
    await route.continue();
  });
  const input = page.locator('#site-query');
  const pending = page.getByText('본문에서도 검색하고 있습니다.');
  const match = page.locator('.result-card[href$="/cardio/hypertension/"]');
  try {
    await page.goto('./diseases/');
    await input.fill('이완기혈압은');
    await expect(pending).toBeVisible();
    await expect(match).toHaveCount(0);
    await page.locator('.skip-link').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
    await expect(pending).toBeVisible();
  } finally {
    gate.resolve();
  }
  await expect(pending).toHaveCount(0);
  await expect(input).toHaveValue('이완기혈압은');
  await expect(match).toBeVisible();
});

test('recovers the locally edited result order without persisting the search term', async ({
  page,
}) => {
  await page.goto('./search/');
  const input = page.locator('#site-query');
  await input.fill('심장초음파');
  await page.getByRole('button', { name: /더 보기 \(/ }).click();
  const cards = page.locator('.result-card');
  const urls = () => cards.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
  const before = await urls();
  const selected = cards.nth(55);
  // Inspect the entry just before navigation without affecting the next activation.
  await page.evaluate(() =>
    window.addEventListener('click', (e) => e.preventDefault(), { once: true }),
  );
  await selected.click();
  const navigation = await page.evaluate(() =>
    JSON.stringify([location.href, history.state, localStorage, sessionStorage]),
  );
  expect(navigation).not.toContain('심장초음파');
  expect(navigation).not.toContain(encodeURIComponent('심장초음파'));
  await selected.click();
  await expect(page).toHaveURL(new URL(before[55]!, page.url()).href);
  await page.goBack();
  await expect(selected).toBeFocused();
  await expect(selected).toBeInViewport();
  expect(await urls()).toEqual(before);
  await expect(input).toHaveValue('');
  await expect(page.locator('.result-count')).toContainText('이전 검색 결과');
  await input.fill('VT');
  await expect(cards.first()).toHaveAttribute('href', /\/ventricular-tachycardia\/$/);
});
