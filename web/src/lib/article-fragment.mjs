import { load } from 'cheerio';
import { assetPath } from './urls.mjs';

const tags = new Set(
  'p h3 a sup strong small br span ol ul li div figure figcaption img details summary table thead tbody tr th td video source iframe'.split(
    ' ',
  ),
);
const attributes = {
  a: ['href'],
  img: ['src', 'width', 'height', 'alt', 'loading', 'decoding'],
  video: ['controls', 'playsinline', 'preload', 'poster'],
  iframe: ['src', 'title', 'loading', 'allowfullscreen', 'referrerpolicy'],
  source: ['src', 'type'],
  div: ['role', 'tabindex'],
  th: ['scope'],
};
const articleMediaPath = /^\/assets\/cardio\/[a-f0-9]{64}\.(?:jpg|jpeg|png|svg|mp4)$/;

// Parse only the editorial elements supported by this static article template.
export function articleFragment(html, base = '') {
  const $ = load(html, {}, false);
  const media = new Set();
  for (const el of $('*').toArray()) {
    if (!tags.has(el.name)) throw new Error('Unsupported article element: ' + el.name);
    for (const [key, value] of Object.entries(el.attribs)) {
      if (!['id', 'class', 'aria-label', ...(attributes[el.name] ?? [])].includes(key))
        throw new Error('Unsupported article attribute: ' + key);
      if (!['href', 'src', 'poster'].includes(key)) continue;
      if (el.name !== 'iframe' && articleMediaPath.test(value)) {
        media.add(value);
        $(el).attr(key, assetPath(value, base));
      } else if (el.name === 'a' && /^(?:https:\/\/|#[a-z][a-z0-9-]*$)/.test(value)) {
        continue;
      } else if (
        el.name !== 'iframe' ||
        !/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}$/.test(value)
      ) {
        throw new Error('Unsupported article resource: ' + value);
      }
    }
  }
  return { html: $.html(), text: $.root().text(), media };
}
