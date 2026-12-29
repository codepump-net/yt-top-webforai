import { afterEach, expect, it, vi } from 'vitest';
import { sha256 } from '../../scripts/content-contract.mjs';
import {
  checkVideoRange,
  exportedVideoPaths,
  videoListMatches,
  videoSample,
} from '../../scripts/video-range.mjs';

const bytes = Buffer.from(Array.from({ length: 128 }, (_, i) => i));
const sample = bytes.subarray(32, 64);
const expected = { size: 128, sampleSha256: sha256(sample) };
const url = 'https://example.test/assets/cardio/movie.';

function mockRange({ type = 'video/mp4', range = 'bytes 32-63/128', body = sample, status = 206 }) {
  const fetch = vi.fn(
    async () =>
      new Response(body, {
        status,
        headers: { 'Content-Type': type, 'Content-Range': range },
      }),
  );
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

it.each(['', '/review'])('records video and fallback occurrences under "%s"', (base) => {
  const html = Buffer.from(
    `<video src="${base}/assets/cardio/a.mp4"></video>
    <video><source src="${base}/assets/cardio/a.mp4"><source src="${base}/assets/cardio/b.webm"></video>`,
  );
  const paths = exportedVideoPaths(html, base);
  expect(paths).toEqual(['/assets/cardio/a.mp4', '/assets/cardio/a.mp4', '/assets/cardio/b.webm']);
  expect(videoListMatches(paths, [...paths])).toBe(true);
  expect(videoListMatches([], [])).toBe(true);
});

it.each([
  ['all missing', []],
  ['one missing', ['first']],
  ['substituted', ['first', 'other']],
  ['duplicated', ['first', 'first']],
  ['reordered', ['second', 'first']],
  ['unexpected', ['first', 'second', 'extra']],
])('rejects a page with videos %s even if the remaining files are valid', (_, actual) => {
  expect(videoListMatches(['first', 'second'], actual)).toBe(false);
});

it('requires page-level evidence even if no videos were found', () => {
  expect(videoListMatches(undefined, [])).toBe(false);
});

it('records the exact exported sample and length', () => {
  expect(videoSample(bytes)).toEqual(expected);
  expect(() => videoSample(bytes.subarray(0, 63))).toThrow();
});

it.each(['mp4', 'webm'])('accepts matching %s bytes at the requested offset', async (ext) => {
  const fetch = mockRange({ type: 'video/' + ext });
  expect((await checkVideoRange(url + ext, expected)).ok).toBe(true);
  expect(fetch).toHaveBeenCalledWith(
    url + ext,
    expect.objectContaining({
      headers: { Range: 'bytes=32-63' },
    }),
  );
});

it.each([
  ['zero-filled bytes', { body: Buffer.alloc(32) }],
  ['wrong offset in body', { body: bytes.subarray(0, 32) }],
  ['short body', { body: sample.subarray(1) }],
  ['wrong total length', { range: 'bytes 32-63/129' }],
  ['wrong range', { range: 'bytes 0-31/128' }],
  ['wrong type', { type: 'video/webm' }],
  ['full response', { status: 200 }],
])('rejects a response with %s', async (_, response) => {
  mockRange(response);
  expect((await checkVideoRange(url + 'mp4', expected)).ok).toBe(false);
});

it('fails closed without an exported sample', async () => {
  const fetch = mockRange({});
  expect((await checkVideoRange(url + 'mp4')).ok).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
});
