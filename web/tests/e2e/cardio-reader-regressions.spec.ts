import { expect, test, type Page } from '@playwright/test';

const cardio = './diseases/cardio/';
const directory = cardio + 'cardiomyopathy/';
const dilated = cardio + 'dilated-cardiomyopathy/';

async function expectChapter(page: Page, hash: string) {
  await expect(page.locator('.article-toc[data-responsive]')).toHaveCount(1);
  await expect(page).toHaveURL(new RegExp(hash + '$'));
  // Check the settled position with the site's default smooth scrolling enabled.
  const heading = page.locator(hash + ' h2').first();
  await expect
    .poll(() =>
      heading.evaluate(async (title) => {
        await document.fonts.ready;
        const top = title.getBoundingClientRect().top;
        for (let i = 0; i < 6; i++) {
          await new Promise(requestAnimationFrame);
          if (Math.abs(title.getBoundingClientRect().top - top) > 1) return false;
        }
        const header = document.querySelector('header')!.getBoundingClientRect();
        const { x, width, height } = title.getBoundingClientRect();
        const hit = document.elementFromPoint(x + width / 2, top + height / 2);
        return title.contains(hit) && top >= header.bottom && top <= header.bottom + 48;
      }),
    )
    .toBe(true);
  await expect(page.locator('.article-toc a[aria-current="location"]')).toHaveAttribute(
    'href',
    hash,
  );
}

test('returns to the footnote after a native TOC jump and a change to landscape', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(cardio + 'atrial-fibrillation/');
  const toc = page.locator('.article-toc[data-responsive]');
  await toc.locator('> summary').click();
  await toc.locator('a[href="#topic-01"]').click();
  await expectChapter(page, '#topic-01');
  const link = page.locator('#topic-09 sup a').first();
  await link.click();
  await expect(page).toHaveURL(/#r1$/);
  await expect(page.locator('#r1')).toBeInViewport();
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goBack();
  await expect(page).toHaveURL(/#topic-01$/);
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await expect(toc.locator('[aria-current="location"]')).toHaveAttribute('href', '#topic-09');
  expect(
    await page.evaluate(
      () => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).type,
    ),
  ).not.toBe('reload');
});

test('lands on the requested mobile chapter from a topic, a search and a reload', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(directory);
  await page.locator('.cm-chips button[aria-pressed]').filter({ hasText: '가족검진' }).click();
  await page.locator('.cm-topic:visible a').last().click();
  await expectChapter(page, '#p18');
  await page.reload();
  await expectChapter(page, '#p18');
  await page.goto(directory);
  await page.locator('.cm-find input').fill('가족검진');
  await page.locator('.cm-result').first().click();
  await expectChapter(page, '#p14');
});

test('aligns direct desktop fragments after enhancing both kinds of article', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(cardio + 'second-degree-av-block/#s2715');
  await expectChapter(page, '#s2715');
  await page.goto(cardio + 'arrhythmogenic-cardiomyopathy/#p18');
  await expectChapter(page, '#p18');
});

test('takes over a video already playing with native controls before hydration', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const scripts = Promise.withResolvers<void>();
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await scripts.promise;
    await route.continue();
  });
  const movie = page.locator('#p10 video');
  try {
    await page.goto(dilated, { waitUntil: 'commit' });
    await movie.scrollIntoViewIfNeeded();
    await expect(movie).toHaveJSProperty('controls', true);
    await movie.press('Space');
    await expect(movie).toHaveJSProperty('paused', false);
  } finally {
    scripts.resolve();
  }
  await expect(movie).toHaveJSProperty('controls', false);
  await expect(movie).toHaveJSProperty('paused', false);
  const pause = page.locator('#p10 .cm-controls').getByRole('button', { name: '일시정지' });
  await expect(pause).toBeVisible();
  await expect(pause).toBeFocused();
  const position = await page.evaluate(() => scrollY);
  await page.keyboard.press('Space');
  await expect(movie).toBeInViewport();
  expect(await page.evaluate(() => scrollY)).toBe(position);
  await expect(movie).toHaveJSProperty('paused', true);
  await expect(page.locator('#p10 .cm-playback')).toContainText('정지');
});

test('does not confirm a still until the last requested frame has loaded', async ({ page }) => {
  const media = Promise.withResolvers<void>();
  await page.route('**/*.mp4', async (route) => {
    await media.promise;
    await route.continue();
  });
  const figure = page.locator('#p10 figure');
  const first = figure.getByRole('button', { name: '이완기 말' });
  const last = figure.getByRole('button', { name: '수축 후기' });
  const status = figure.locator('.cm-playback');
  try {
    await page.goto(dilated);
    await first.click();
    await expect(status).toContainText('이완기 말 · 불러오는 중');
    await expect(first).toHaveAttribute('aria-pressed', 'false');
    await last.click();
    await expect(status).toContainText('수축 후기 · 불러오는 중');
    await expect(last).toHaveAttribute('aria-pressed', 'false');
  } finally {
    media.resolve();
  }
  await expect(last).toHaveAttribute('aria-pressed', 'true');
  await expect(first).toHaveAttribute('aria-pressed', 'false');
  await expect(status).toContainText('수축 후기 · 정지');
  await expect(figure.locator('video')).toHaveJSProperty('seeking', false);
  await figure.getByRole('button', { name: '재생', exact: true }).click();
  await expect(last).toHaveAttribute('aria-pressed', 'false');
  await expect(status).toContainText('반복 재생');
});

test('clears pending still selection on a failed video request', async ({ page }) => {
  await page.route('**/*.mp4', (route) => route.abort());
  await page.goto(dilated);
  const figure = page.locator('#p10 figure');
  await figure.getByRole('button', { name: '수축 후기' }).click();
  await expect(figure.locator('.cm-playback')).toHaveCount(0);
  await expect(figure.locator('[role="status"]')).toContainText('영상 파일 열기');
  await expect(figure.locator('video')).toHaveJSProperty('controls', true);
  await expect(figure.locator('.cm-file')).toBeVisible();
});

test('waits for seek completion on browsers without video frame callbacks', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(HTMLVideoElement.prototype, 'requestVideoFrameCallback', {
      value: undefined,
    });
  });
  await page.goto(dilated);
  const figure = page.locator('#p10 figure');
  const still = figure.getByRole('button', { name: '수축 후기' });
  await still.click();
  await expect(still).toHaveAttribute('aria-pressed', 'true');
  const movie = figure.locator('video');
  await expect(movie).toHaveJSProperty('seeking', false);
  expect(await movie.evaluate((v: HTMLVideoElement) => v.readyState)).toBeGreaterThanOrEqual(2);
  expect(await movie.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeCloseTo(17.35 / 51, 3);
});

test('prints all topics and annotated posters without changing the screen state', async ({
  page,
}) => {
  await page.goto(directory);
  await page.locator('.cm-find input').fill('박출률');
  await expect(page.locator('.cm-result').first()).toBeVisible();
  await expect(page.locator('.cm-cards')).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.cm-cards a:visible')).toHaveCount(4);
  await expect(page.locator('.cm-topic a:visible')).toHaveCount(32);
  const headings = page.locator('.cm-topic h3');
  await expect(headings).toHaveCount(8);
  expect(
    await headings.evaluateAll((titles) =>
      titles.every((title) => {
        const style = getComputedStyle(title);
        return title.clientHeight > 1 && style.clipPath === 'none' && style.clip === 'auto';
      }),
    ),
  ).toBe(true);
  await expect(page.locator('#cm-results')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await expect(page.locator('.cm-cards')).toBeHidden();
  await expect(page.locator('.cm-result').first()).toBeVisible();
  await page.goto(dilated);
  const figure = page.locator('#p10 figure');
  await figure.getByRole('button', { name: '표시 숨기기' }).click();
  await expect(figure.locator('.cm-overlay')).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(figure.locator('.cm-overlay')).toBeVisible();
  await expect(figure.locator('.cm-print-poster')).toBeVisible();
  await expect(figure.locator('video')).toBeHidden();
  await expect(figure.locator('.cm-controls')).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await expect(figure.locator('.cm-overlay')).toBeHidden();
});

test('highlights the matched phrase in late excerpts for aliases and spaced queries', async ({
  page,
}) => {
  await page.goto(directory);
  for (const term of ['심초음파', '심장 초음파']) {
    await page.locator('.cm-find input').fill(term);
    const result = page.locator('.cm-result[href$="/hypertrophic-cardiomyopathy/#p1"]');
    while (!(await result.count()) && (await page.locator('.cm-more').isVisible())) {
      await page.locator('.cm-more').click();
    }
    await expect(result.locator('small mark')).toHaveText('심장초음파');
    await expect(result.locator('small')).toHaveText(/^…/);
  }
});

test('respects scrolling before scripts arrive on a deep link', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const gate = Promise.withResolvers<void>();
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await gate.promise;
    await route.continue();
  });
  const chapter = page.locator('#p18');
  const top = () => chapter.evaluate((el) => el.getBoundingClientRect().top);
  let readingPosition = 0;
  try {
    await page.goto(cardio + 'arrhythmogenic-cardiomyopathy/#p18', { waitUntil: 'commit' });
    await expect.poll(top).toBeLessThan(150);
    await page.mouse.wheel(0, 1250);
    await expect.poll(top).toBeLessThan(-1000);
    readingPosition = await top();
  } finally {
    gate.resolve();
  }
  await page.waitForLoadState('load');
  await page.locator('.article-toc[data-responsive]').waitFor({ state: 'attached' });
  await page.evaluate(async () => {
    for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame);
  });
  expect(Math.abs((await top()) - readingPosition)).toBeLessThan(40);
});

test('keeps the mobile table of contents open when expanded before hydration', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const gate = Promise.withResolvers<void>();
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await gate.promise;
    await route.continue();
  });
  const toc = page.locator('.article-toc');
  try {
    await page.goto(dilated, { waitUntil: 'commit' });
    await toc.locator(':scope > summary').click();
    await expect(toc).toHaveJSProperty('open', true);
  } finally {
    gate.resolve();
  }
  await expect(toc).toHaveAttribute('data-responsive', 'true');
  await expect(toc).toHaveJSProperty('open', true);
});

test('announces the actual native playback speed across hydration and rate changes', async ({
  page,
}) => {
  const gate = Promise.withResolvers<void>();
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await gate.promise;
    await route.continue();
  });
  const movie = page.locator('#p10 video');
  try {
    await page.goto(dilated, { waitUntil: 'commit' });
    await movie.scrollIntoViewIfNeeded();
    await movie.press('Space');
    await expect(movie).toHaveJSProperty('paused', false);
    await movie.evaluate((v: HTMLVideoElement) => {
      v.playbackRate = 1.5;
    });
  } finally {
    gate.resolve();
  }
  await expect(movie).toHaveJSProperty('controls', false);
  const status = page.locator('#p10 .cm-playback');
  await expect(status).toHaveText('1.5배속 · 반복 재생');
  for (const rate of [0.5, 0.75, 1, 1.25, 1.5]) {
    await movie.evaluate((v: HTMLVideoElement, r) => {
      v.playbackRate = r;
    }, rate);
    await expect(status).toHaveText((rate === 1 ? '정상 속도' : rate + '배속') + ' · 반복 재생');
    await expect(page.locator('#p10').getByRole('button', { name: '0.5배속' })).toHaveAttribute(
      'aria-pressed',
      String(rate === 0.5),
    );
  }
});

test('shows the matching abbreviation or topic without exposing the keyword list', async ({
  page,
}) => {
  await page.goto(directory);
  for (const q of ['DCM', 'HCM', 'ACM', 'RCM', '가족검사', '가족검진']) {
    await page.locator('.cm-find input').fill(q);
    const more = page.locator('.cm-more');
    while (await more.isVisible()) await more.click();
    const cards = page.locator('.cm-result');
    const family = q.startsWith('가족');
    await expect(cards).toHaveCount(family ? 5 : q === 'RCM' ? 19 : 20);
    await expect(page.locator('.cm-result:not(:has(mark))')).toHaveCount(0);
    if (family) {
      const rcm = page.locator('.cm-result[href$="/restrictive-cardiomyopathy/#p15"]');
      await expect(rcm.locator('mark').first()).toHaveText('가족검진');
      await expect(rcm).not.toContainText('가족검진 가족상담 유전상담');
    } else {
      await expect(cards.nth(1).locator('mark').first()).toHaveText(q);
    }
  }
});
