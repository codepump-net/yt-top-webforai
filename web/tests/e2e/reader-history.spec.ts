import { expect, test, type Locator, type Page } from '@playwright/test';

const cardio = './diseases/cardio/';
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
test.beforeEach(async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', (route) => route.abort());
});

async function settled(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame);
  });
}

async function repeatVisit(page: Page, link: Locator) {
  const list = page.url();
  const destination = new URL((await link.getAttribute('href'))!, list).href;
  await page.goForward();
  await expect(page).toHaveURL(destination);
  await page.goBack();
  await expect(page).toHaveURL(list);
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
}

test('keeps a tabbed disease result visible when full-text matches move it down', async ({
  page,
}) => {
  const gate = Promise.withResolvers<void>();
  await page.route('**/search-index.json', async (route) => {
    await gate.promise;
    await route.continue();
  });
  const cards = page.locator('.result-card');
  const link = page.locator('.result-card[href$="/deep-vein-thrombosis/"]');
  try {
    await page.goto('./diseases/');
    await page.locator('#site-query').fill('출혈');
    await expect(cards).toHaveCount(2);
    await cards.first().focus();
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
  } finally {
    gate.resolve();
  }
  await expect(page.getByText('본문에서도 검색하고 있습니다.')).toHaveCount(0);
  await settled(page);
  expect(await cards.count()).toBeGreaterThan(2);
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport({ ratio: 0.9 });
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/deep-vein-thrombosis\/$/);
});

test('refocuses the selected guide when a URL search can finish after returning', async ({
  page,
}) => {
  const gate = Promise.withResolvers<void>();
  await page.route(
    '**/search-index.json',
    async (route) => {
      await gate.promise;
      await route.abort();
    },
    { times: 1 },
  );
  const cards = page.locator('.result-card');
  const link = page.locator('.result-card[href$="/deep-vein-thrombosis/"]');
  try {
    await page.goto('./diseases/#q=출혈');
    await expect(cards).toHaveCount(2);
    await link.click();
    await expect(page).toHaveURL(/deep-vein-thrombosis\/$/);
  } finally {
    gate.resolve();
  }
  await page.goBack();
  await expect(page.locator('#site-query')).toHaveValue('출혈');
  await expect(cards.nth(2)).toBeVisible();
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await expect(page.locator('.result-count')).not.toContainText('일부');
  await repeatVisit(page, link);
});

test('marks incomplete disease results on return until the visitor searches again', async ({
  page,
}) => {
  const gate = Promise.withResolvers<void>();
  await page.route(
    '**/search-index.json',
    async (route) => {
      await gate.promise;
      await route.abort();
    },
    { times: 1 },
  );
  const field = page.locator('#site-query');
  const cards = page.locator('.result-card');
  try {
    await page.goto('./diseases/');
    await field.fill('출혈');
    await expect(cards).toHaveCount(2);
    await expect(page.getByText('본문에서도 검색하고 있습니다.')).toBeVisible();
    await cards.last().click();
    await expect(page).toHaveURL(/deep-vein-thrombosis\/$/);
  } finally {
    gate.resolve();
  }
  await page.goBack();
  await expect(cards.last()).toBeFocused();
  await expect(field).toHaveValue('');
  const status = page.locator('.result-count');
  await expect(status).toContainText('일부');
  await expect(status).toContainText('다시 입력');
  expect(
    await page.evaluate(() =>
      JSON.stringify([history.state, location.href, localStorage, sessionStorage]),
    ),
  ).not.toContain('출혈');
  await repeatVisit(page, cards.last());
  await expect(status).toContainText('일부');
  await field.fill('출혈');
  expect(await page.evaluate(() => history.state?.searchPosition)).toBeUndefined();
  await expect(cards.nth(2)).toBeVisible();
  await expect(status).not.toContainText('일부');
  await cards.first().click();
  await page.goBack();
  await expect(cards.first()).toBeFocused();
  await expect(status).toContainText('이전 검색 결과');
  await expect(status).not.toContainText('일부');
});

test('restores the open test guide and link after leaving a disclosure', async ({ page }) => {
  await page.goto(cardio + 'long-qt-syndrome/');
  await expect(page.locator('.article-toc[data-responsive]')).toHaveCount(1);
  const details = page.locator('details#tests-summary');
  const link = details.locator('a[href$="/arrhythmia/tests/"]');
  await expect(details).toHaveJSProperty('open', false);
  await details.locator('summary').first().click();
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page).toHaveURL(/arrhythmia\/tests\/$/);
  await page.goBack();
  await expect(details).toHaveJSProperty('open', true);
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await expect(page.locator('.rhythm-body details[open]')).toHaveCount(1);
  await page.goto(cardio + 'long-qt-syndrome/');
  await expect(details).toHaveJSProperty('open', false);
});

test('returns to the same footnote after rotating while reading a reference', async ({ page }) => {
  await page.goto(cardio + 'atrial-fibrillation/#topic-01');
  await expect(page.locator('.article-toc[data-responsive]')).toHaveCount(1);
  const link = page.locator('#topic-09 sup a').first();
  await link.scrollIntoViewIfNeeded();
  await settled(page);
  await link.click();
  await expect(page).toHaveURL(/#r1$/);
  await page.setViewportSize({ width: 844, height: 390 });
  await settled(page);
  await page.goBack();
  await expect(page).toHaveURL(/#topic-01$/);
  await settled(page);
  await expect(link).toBeInViewport();
  await expect(page.locator('.article-toc [aria-current="location"]')).toHaveAttribute(
    'href',
    '#topic-09',
  );
});

for (const hash of ['', '#q=VT']) {
  test(`keeps related links above the contact bar when /search/${hash} finishes loading`, async ({
    page,
  }) => {
    const gate = Promise.withResolvers<void>();
    await page.route('**/search-index.json', async (route) => {
      await gate.promise;
      await route.continue();
    });
    const link = page.locator('.article-connections a[href$="/sitemap/"]');
    try {
      await page.goto('./search/' + hash);
      await expect(page.locator('.search-load-status')).toContainText('불러오고');
      await page.locator('.article-connections a').nth(-2).focus();
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
      // Reproduce tabbing just far enough to see the link before the list grows.
      await link.evaluate((el) =>
        window.scrollBy({
          top:
            el.getBoundingClientRect().bottom -
            document.querySelector('.mobile-contact')!.getBoundingClientRect().top +
            20,
          behavior: 'instant',
        }),
      );
      await settled(page);
    } finally {
      gate.resolve();
    }
    await expect(page.locator('.filter-count').first()).toBeVisible();
    await settled(page);
    await expect(link).toBeFocused();
    expect(
      await link.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.bottom <= document.querySelector('.mobile-contact')!.getBoundingClientRect().top &&
          r.top >= document.querySelector('header')!.getBoundingClientRect().bottom
        );
      }),
    ).toBe(true);
  });
}

test('keeps keyboard focus above the contact bar when the site index arrives', async ({ page }) => {
  const gate = Promise.withResolvers<void>();
  await page.route('**/search-index.json', async (route) => {
    await gate.promise;
    await route.continue();
  });
  const button = page.getByRole('button', { name: /^공지사항/ });
  try {
    await page.goto('./search/');
    await expect(page.locator('.search-load-status')).toContainText('불러오고');
    await page.locator('.filter-row button').nth(-2).focus();
    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    await settled(page);
    await expect(page.locator('.filter-count')).toHaveCount(0);
  } finally {
    gate.resolve();
  }
  await expect(button).toContainText(/\d+개/);
  await settled(page);
  await expect(button).toBeFocused();
  expect(
    await button.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return (
        r.bottom <= document.querySelector('.mobile-contact')!.getBoundingClientRect().top &&
        r.top >= document.querySelector('header')!.getBoundingClientRect().bottom &&
        el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
      );
    }),
  ).toBe(true);
});

for (const destination of ['footnote', 'another page']) {
  test(
    'restores the reading position after visiting ' + destination + ' from a deep link',
    async ({ page }) => {
      await page.goto(cardio + 'atrial-fibrillation/#topic-01');
      const toc = page.locator('.article-toc[data-responsive]');
      await expect(toc).toHaveCount(1);
      await settled(page);
      const link =
        destination === 'footnote'
          ? page.locator('#topic-09 sup a').first()
          : page.locator('.article-section a[href$="/restrictive-cardiomyopathy/#p14"]').first();
      await link.scrollIntoViewIfNeeded();
      await settled(page);
      const href = new URL((await link.getAttribute('href'))!, page.url()).href;
      const y = await page.evaluate(() => scrollY);
      await link.click();
      await expect(page).toHaveURL(href);
      await settled(page);
      await page.goBack();
      await expect(page).toHaveURL(/atrial-fibrillation\/#topic-01$/);
      await expect(toc).toHaveCount(1);
      await settled(page);
      await expect(link).toBeInViewport();
      expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThan(90);
    },
  );
}

test('restores a filtered rhythm directory and supports resetting the restored selection', async ({
  page,
}) => {
  await page.goto(cardio + 'arrhythmia/');
  const field = page.locator('#site-query');
  const cards = page.locator('.result-card');
  await field.fill('2 대 1');
  const filter = page.locator('.filter-row button').filter({ hasText: '방실차단' });
  await filter.click();
  await expect(cards).toHaveCount(2);
  await cards.last().click();
  await expect(page).toHaveURL(/mobitz-type-ii-av-block\/$/);
  await page.goBack();
  await expect(cards).toHaveCount(2);
  await expect(cards.last()).toBeFocused();
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await repeatVisit(page, cards.last());
  await expect(cards).toHaveCount(2);
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '초기화' }).click();
  expect(await page.evaluate(() => history.state?.searchPosition)).toBeUndefined();
  await expect(cards).toHaveCount(26);
  await expect(field).toBeFocused();
});

test('restores the category-only site search after the index reloads', async ({ page }) => {
  await page.goto('./search/');
  const filter = page.getByRole('button', { name: /^질환 \d+개$/ });
  await filter.click();
  const cards = page.locator('.result-card');
  await expect(cards.first()).toBeVisible();
  const count = await cards.count();
  const selected = cards.nth(12);
  const url = new URL((await selected.getAttribute('href'))!, page.url()).href;
  await selected.click();
  await expect(page).toHaveURL(url);
  await page.goBack();
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await expect(cards).toHaveCount(count);
  await expect(selected).toBeFocused();
  await expect(selected).toBeInViewport();
  await repeatVisit(page, selected);
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
});

test('keeps the whole category when the original URL query was cleared before navigating', async ({
  page,
}) => {
  await page.goto('./search/#q=VT');
  const input = page.locator('#site-query');
  await expect(input).toHaveValue('VT');
  await input.clear();
  await page.getByRole('button', { name: /^질환 \d+개$/ }).click();
  const cards = page.locator('.result-card');
  await expect(cards.nth(50)).toBeVisible();
  const count = await cards.count();
  const href = new URL((await cards.last().getAttribute('href'))!, page.url()).href;
  await cards.last().click();
  await expect(page).toHaveURL(href);
  await page.goBack();
  await expect(input).toHaveValue('');
  await expect(cards).toHaveCount(count);
  await expect(cards.last()).toBeFocused();
});

test('restores local disease search order without storing the query', async ({ page }) => {
  await page.goto('./diseases/');
  await page.locator('#site-query').fill('VT');
  await expect(page.locator('.result-count')).toContainText('“VT”');
  await expect(page.getByText('본문에서도 검색하고 있습니다.')).toHaveCount(0);
  const cards = page.locator('.result-card');
  const urls = () => cards.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
  const before = await urls();
  await cards.first().click();
  await expect(page).toHaveURL(/ventricular-tachycardia\/$/);
  await page.goBack();
  await expect(cards.first()).toBeFocused();
  expect(await urls()).toEqual(before);
  await expect(page.locator('#site-query')).toHaveValue('');
  await repeatVisit(page, cards.first());
  expect(await urls()).toEqual(before);
  await page.locator('#site-query').fill('AT');
  await expect(cards.first()).toHaveAttribute('href', /atrial-tachycardia\/$/);
});

test('returns to expanded cardiomyopathy results without persisting the search text', async ({
  page,
}) => {
  await page.goto(cardio + 'cardiomyopathy/');
  const query = '박출률';
  const input = page.locator('.cm-find input');
  await input.fill(query);
  await page.locator('.cm-more').click();
  const links = page.locator('.cm-result');
  await expect(links).toHaveCount(19);
  const urls = () => links.evaluateAll((els) => els.map((el) => el.getAttribute('href')));
  const before = await urls();
  const card = links.nth(12);
  await page.evaluate(() =>
    window.addEventListener('click', (e) => e.preventDefault(), { once: true }),
  );
  await card.click();
  const state = await page.evaluate(() =>
    JSON.stringify([history.state, location.href, localStorage, sessionStorage]),
  );
  expect(state).not.toContain(query);
  expect(state).not.toContain(encodeURIComponent(query));
  await card.click();
  await expect(page).toHaveURL(new URL(before[12]!, page.url()).href);
  await page.goBack();
  await expect(links).toHaveCount(19);
  await expect(card).toBeFocused();
  await expect(card).toBeInViewport();
  expect(await urls()).toEqual(before);
  await expect(input).toHaveValue('');
  await expect(page.locator('.cm-count')).toContainText('이전 검색 결과');
  await repeatVisit(page, card);
  expect(await urls()).toEqual(before);
  await page.getByRole('button', { name: '지우기' }).click();
  expect(await page.evaluate(() => history.state?.searchPosition)).toBeUndefined();
  await expect(page.locator('.cm-cards')).toBeVisible();
  await input.fill('가족검진');
  await expect(links).toHaveCount(5);
});

test('returns to the selected topic and section in the cardiomyopathy directory', async ({
  page,
}) => {
  await page.goto(cardio + 'cardiomyopathy/');
  const topic = page.locator('.cm-chips button[aria-pressed]').filter({ hasText: '가족검진' });
  await topic.click();
  const link = page.locator('.cm-topic:visible a').nth(1);
  await link.click();
  await expect(page).toHaveURL(/hypertrophic-cardiomyopathy\/#p17$/);
  await page.goBack();
  await expect(topic).toHaveAttribute('aria-pressed', 'true');
  await expect(link).toHaveAttribute('href', /hypertrophic-cardiomyopathy\/#p17$/);
  await expect(link).toBeFocused();
  await repeatVisit(page, link);
  await expect(topic).toHaveAttribute('aria-pressed', 'true');
});

test('reconciles two movies started before hydration and leaves the active movie playing', async ({
  page,
}) => {
  const gate = Promise.withResolvers<void>();
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await gate.promise;
    await route.continue();
  });
  const movies = page.locator('article video');
  try {
    await page.goto(cardio + 'ventricular-tachycardia/', { waitUntil: 'commit' });
    for (const i of [0, 1]) {
      const movie = movies.nth(i);
      await movie.scrollIntoViewIfNeeded();
      await movie.press('Space');
      await expect(movie).toHaveJSProperty('paused', false);
    }
  } finally {
    gate.resolve();
  }
  await expect(page.locator('.article-toc[data-responsive]')).toHaveCount(1);
  await expect(movies.first()).toHaveJSProperty('paused', true);
  await expect(movies.nth(1)).toHaveJSProperty('paused', false);
  await movies.first().press('Space');
  await expect(movies.nth(1)).toHaveJSProperty('paused', true);
});

test('prints closed case figures and transcripts, hides zoom hints and restores the original disclosures', async ({
  page,
}) => {
  await page.goto(cardio + 'wpw-syndrome/');
  const details = page.locator('.rhythm-body details');
  await expect(page.locator('.article-toc[data-responsive]')).toHaveCount(1);
  await details.last().locator('summary').first().click();
  const snapshot = () =>
    details.evaluateAll((els) => els.map((el) => (el as HTMLDetailsElement).open));
  const before = await snapshot();
  expect(before).toContain(true);
  expect(before).toContain(false);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  expect((await snapshot()).every(Boolean)).toBe(true);
  await expect(page.locator('#wpw-case-b figcaption')).toBeVisible();
  expect(
    await page
      .locator('#wpw-case-b a.cardio-zoom')
      .evaluate((el) => getComputedStyle(el, '::after').display),
  ).toBe('none');
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({ media: 'screen' });
  expect(await snapshot()).toEqual(before);
});
