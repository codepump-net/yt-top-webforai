import { it, expect } from 'vitest';
import { articleFragment } from '../../src/lib/article-fragment.mjs';

it('limits manuscript markup to article content and supported media', () => {
  for (const html of [
    '<script>alert(1)</script>',
    '<img src="/elsewhere" onerror="alert(1)">',
    '<a href="javascript:alert(1)">자료</a>',
    '<iframe src="https://example.org/"></iframe>',
    '<iframe srcdoc="unreviewed"></iframe>',
  ])
    expect(() => articleFragment(html)).toThrow();
  const file = '/assets/cardio/' + 'a'.repeat(64) + '.png';
  const fragment = articleFragment(
    '<figure><img src="' + file + '" alt="검사 결과"><figcaption>검사 영상</figcaption></figure>',
    '/preview',
  );
  expect(fragment.media.has(file)).toBe(true);
  expect(fragment.html).toContain('/preview' + file);
  expect(fragment.text).toContain('검사 영상');
});
