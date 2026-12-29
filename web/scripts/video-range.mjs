import { sha256 } from './content-contract.mjs';
import { load } from 'cheerio';

// Preserve occurrences and source order, including fallbacks on the same video.
export function exportedVideoPaths(html, basePath) {
  if (!html.includes('<video')) return [];
  const $ = load(html.toString());
  return $('video[src], video source[src]')
    .toArray()
    .map((node) => {
      const src = $(node).attr('src');
      if (!src.startsWith(basePath + '/assets/cardio/'))
        throw new Error('Unexpected video source: ' + src);
      return src.slice(basePath.length);
    });
}

export function videoListMatches(expected, actual) {
  return (
    Array.isArray(expected) &&
    expected.length === actual.length &&
    expected.every((url, index) => url === actual[index])
  );
}

export function videoSample(bytes) {
  if (bytes.length < 64) throw new Error('Video too short for range check');
  return { size: bytes.length, sampleSha256: sha256(bytes.subarray(32, 64)) };
}

// Check a nonzero offset so a 200 response for the entire movie cannot pass as a seek.
export async function checkVideoRange(url, expected) {
  if (!expected?.sampleSha256 || !(expected.size >= 64))
    return { url, ok: false, error: 'Missing build video sample' };
  try {
    const response = await fetch(url, {
      headers: { Range: 'bytes=32-63' },
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
    });
    const type = response.headers.get('content-type')?.split(';')[0];
    const range = response.headers.get('content-range');
    const expectedType = url.endsWith('.mp4') ? 'video/mp4' : 'video/webm';
    const headersMatch =
      response.status === 206 && type === expectedType && range === `bytes 32-63/${expected.size}`;
    if (!headersMatch) {
      await response.body?.cancel();
      return { url, status: response.status, type, range, ok: false };
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    return {
      url,
      status: response.status,
      type,
      range,
      ok: bytes.length === 32 && sha256(bytes) === expected.sampleSha256,
    };
  } catch (error) {
    return { url, ok: false, error: error.message };
  }
}
