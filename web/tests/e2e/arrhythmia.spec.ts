import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const guide = (slug: string) => './diseases/cardio/' + slug + '/';
test.beforeEach(async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', (route) => route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('combines patient terms and rhythm groups without treating 2:1 as article 021', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('./diseases/');
  await page.locator('.heart-collections').getByText('부정맥').click();
  const cards = page.locator('.rhythm-directory .result-card');
  const search = page.getByLabel('질환명·증상·약어·편 번호로 찾기');
  await expect(cards).toHaveCount(26);
  for (const [phrase, slug] of [
    ['WPW', 'wpw-syndrome'],
    ['PSVT', 'supraventricular-tachycardia'],
    ['긴 QT', 'long-qt-syndrome'],
    ['맥이 툭', 'premature-atrial-contractions'],
  ]) {
    await search.fill(phrase);
    await expect(cards.and(page.locator('[href$="/' + slug + '/"]'))).toHaveCount(1);
  }
  for (const phrase of ['2대1', '2 대 1', '2 : 1', '2:1']) {
    await search.fill(phrase);
    await expect(cards).toHaveCount(2);
    await expect(cards.first()).toHaveAttribute('href', /two-to-one-av-block\/$/);
    await expect(cards.last()).toHaveAttribute('href', /mobitz-type-ii-av-block\/$/);
  }
  await page.getByRole('button', { name: '심방 부정맥 4개' }).click();
  await expect(page.locator('.empty-state')).toBeVisible();
  await page.getByRole('button', { name: '초기화' }).click();
  await expect(cards).toHaveCount(26);
  await expect(search).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('keeps a query typed while the directory scripts are still loading', async ({ page }) => {
  let release!: () => void;
  const scripts = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/_next/static/**/*.js*', async (route) => {
    await scripts;
    await route.continue();
  });
  try {
    await page.goto(guide('arrhythmia'), { waitUntil: 'commit' });
    await page.locator('#site-query').fill('2대1');
  } finally {
    release();
  }
  await expect(page.locator('.rhythm-directory .result-card')).toHaveCount(2);
  await expect(page.locator('#site-query')).toHaveValue('2대1');
});

test('prioritizes exact abbreviations and series numbers in all three searches', async ({
  page,
}) => {
  for (const path of [guide('arrhythmia'), './diseases/', './search/']) {
    await page.goto(path);
    const search = page.locator('#site-query');
    const first = page.locator('.search-results .result-card').first();
    for (const [phrase, slug] of [
      ['AT', 'atrial-tachycardia'],
      ['vt', 'ventricular-tachycardia'],
      ['NSVT', 'ventricular-tachycardia'],
      ['031', 'two-to-one-av-block'],
      ['016', 'ventricular-tachycardia'],
      ['014편', 'atrial-tachycardia'],
    ]) {
      await search.fill(phrase);
      await expect(first).toHaveAttribute('href', new RegExp('/' + slug + '/$'));
      if (path === guide('arrhythmia') && /^\d{3}$/.test(phrase))
        await expect(first.locator('.eyebrow')).toContainText(phrase + '편');
    }
  }
});

test('keeps the emergency advice on the existing FAQ anchor and in the site index', async ({
  page,
  request,
}) => {
  const path = guide('supraventricular-tachycardia');
  await page.goto(path + '#question-2');
  const answer = page.locator('#question-2 > p').first();
  await expect(answer).toBeVisible();
  await expect(answer).toContainText(/즉시 119에 신고하세요.*신고를 늦추지 마세요.*안정적일 때/);
  const items = await (await request.get('./search-index.json')).json();
  const entry = items.find((item: { url: string }) => item.url.endsWith(path.slice(1)));
  expect(entry.text).toContain('늦추지');
  expect(entry.text).not.toContain('시행하며');
});

test('locates the cited sections, including a collapsed case and another article', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(guide('wpw-syndrome'));
  await page.locator('#topic-06 summary').filter({ hasText: '부전도로 절제 전' }).click();
  await page.getByRole('link', { name: '4절의 증례 B' }).click();
  await expect(page.locator('#topic-04 #wpw-case-b[open] summary')).toBeInViewport();
  await page.goto(guide('ventricular-tachycardia'));
  await expect(page.locator('.rhythm-term')).toHaveText(
    '부정맥 016편 VT · NSVT · Ventricular tachycardia',
  );
  await expect(page.locator('.article-toc a[href="#topic-09"]')).toHaveText(/^09 /);
  await page.locator('#topic-03 a[href="#topic-09"]').click();
  await expect(page.locator('#topic-09 h2')).toBeInViewport();
  await expect(page.locator('#topic-09 h2')).toHaveText(/^09 /);
  await page.goto(guide('atrial-fibrillation-slow-ventricular-response'));
  await page.getByRole('link', { name: '029편의 전환 후 휴지기' }).click();
  await expect(page.locator('.rhythm-term')).toHaveText(
    '부정맥 029편 SND · Sinus node dysfunction',
  );
  await expect(page.locator('#s2906 h2')).toBeInViewport();
});

test('follows examination and legacy anchors, collapses mobile navigation and syncs ECG annotations', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(guide('arrhythmia/tests'));
  await page.locator('a[href$="/atrial-fibrillation/#monitor"]').first().click();
  await expect(page.locator('#monitor')).toBeInViewport();
  const figure = page.locator('figure:has(.cardio-switch)').first();
  const zoom = figure.locator('.cardio-zoom');
  const photo = zoom.locator('img');
  const marked = await photo.getAttribute('src');
  const plain = await photo.getAttribute('data-plain');
  const alt = await photo.getAttribute('data-plain-alt');
  await zoom.click();
  const viewer = page.getByRole('dialog', { name: '검사 그림 확대' });
  await viewer.getByRole('button', { name: '확대', exact: true }).click();
  await viewer.getByRole('button', { name: '판독 표시 숨기기' }).click();
  await expect(viewer.locator('img')).toHaveAttribute('alt', alt!);
  await expect(viewer.locator('a')).toHaveAttribute('href', new RegExp(plain! + '$'));
  await page.keyboard.press('Escape');
  await expect(zoom).toBeFocused();
  await expect(zoom).toHaveAttribute('href', new RegExp(plain! + '$'));
  await figure.locator('.cardio-switch').click();
  await expect(photo).toHaveAttribute('src', new RegExp(marked! + '$'));
  const toc = page.locator('.article-toc');
  await toc.locator(':scope > summary').click();
  await toc.locator('.more-sections summary').click();
  const link = toc.locator('a[href="#topic-09"]');
  await link.click();
  await expect(toc).not.toHaveAttribute('open');
  await expect(page.locator('#topic-09 h2').first()).toBeInViewport();
  await expect(link).toHaveAttribute('aria-current', 'location');
  await page.goto(guide('atrial-fibrillation') + '#question-2');
  await expect(page.locator('#question-2')).toHaveAttribute('open');
  await expect(page.locator('#question-2 summary')).toBeInViewport();
});

test('switches conduction examples and keeps medicine searches in the browser', async ({
  page,
}) => {
  await page.goto(guide('atrial-tachycardia'));
  for (const [i, rate] of [180, 90, 60].entries()) {
    await page.locator('.atlab input').nth(i).check();
    await expect(page.locator('.cblock:visible .cresult')).toContainText(rate + '회/분');
    await expect(page.locator('.cblock:visible .v')).toHaveCount(6 / (i + 1));
  }
  await page.goto(guide('long-qt-syndrome'));
  const field = page.getByLabel('주의할 약 성분명 찾기');
  await expect(field).toBeVisible();
  await expect(page.locator('.meditem')).toHaveCount(32);
  const requests: string[] = [];
  page.on('request', (r) => requests.push(decodeURI(r.url()) + ' ' + (r.postData() ?? '')));
  await field.fill('nomatch123');
  await expect(page.locator('.medicine-lookup [role=status]')).toContainText('찾지 못했습니다');
  await expect(page.locator('#drug-help')).toContainText('안전하다는 뜻은 아닙니다');
  const match = page.locator('.medicine-lookup a');
  for (const name of ['온단세트론', 'ONDANSETRON']) {
    await field.fill(name);
    await expect(match).toHaveAttribute('href', '#s19rx-ondansetron');
  }
  await match.click();
  await expect(page.locator('#s19rx-ondansetron')).toBeInViewport();
  expect(requests.join(' ')).not.toMatch(/온단세트론|ondansetron|nomatch123/i);
});

test('supports MP4 and WebM seeking and pauses the previous local movie', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(guide('supraventricular-tachycardia'));
  const checks = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(checks.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  for (const type of ['video/mp4', 'video/webm']) {
    const src = await page
      .locator('video source[type="' + type + '"]')
      .first()
      .getAttribute('src');
    const range = await page.request.get(src!, { headers: { Range: 'bytes=10-41' } });
    expect(range.status()).toBe(206);
    expect(range.headers()['content-type']).toBe(type);
    expect(range.headers()['content-range']).toMatch(/^bytes 10-41\/\d+$/);
    expect((await range.body()).length).toBe(32);
    const invalid = await page.request.get(src!, { headers: { Range: 'bytes=91-12' } });
    expect(invalid.status()).toBe(416);
  }
  const movies = page.locator('.rhythm-body video');
  for (const movie of await movies.all()) {
    await movie.scrollIntoViewIfNeeded();
    await movie.evaluate((v: HTMLVideoElement) => v.play());
  }
  await expect
    .poll(() => movies.evaluateAll((videos) => videos.map((v) => (v as HTMLVideoElement).paused)))
    .toEqual([true, false]);
});

test('defers third-party players and keeps the matching source and start time when blocked', async ({
  page,
}) => {
  await page.goto(guide('atrial-fibrillation'));
  const frame = page.locator('iframe[data-embed]').first();
  await expect(frame).not.toHaveAttribute('src');
  const url = 'https://www.youtube-nocookie.com/embed/wNPeVZ_9j_g?start=362';
  await expect(frame).toHaveAttribute('data-embed', url);
  await frame.scrollIntoViewIfNeeded();
  await expect(frame).toHaveAttribute('src', url);
  const original = page
    .locator('figure:has(iframe)')
    .first()
    .locator('a[href*="youtube.com/watch"]');
  await expect(original).toBeVisible();
  await expect(original).toHaveAttribute(
    'href',
    'https://www.youtube.com/watch?v=wNPeVZ_9j_g&t=362s',
  );
});

test('delivers all guides, citations and recordings without script', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.route('https://www.youtube-nocookie.com/**', (route) => route.abort());
    await page.goto(guide('arrhythmia'));
    const cards = page.locator('.rhythm-directory .result-card');
    await expect(cards).toHaveCount(26);
    await cards.first().click();
    await expect(page.locator('.rhythm-body ol li').first()).toBeAttached();
    await expect(page.locator('.rhythm-body video[controls]')).toHaveCount(3);
    await expect(page.locator('a.cardio-zoom').first()).toHaveAttribute(
      'href',
      /\/assets\/cardio\//,
    );
    await expect(page.locator('.cardio-switch')).toBeHidden();
    await expect(page.locator('a[href$="/restrictive-cardiomyopathy/#p14"]')).toBeVisible();
  } finally {
    await context.close();
  }
});
