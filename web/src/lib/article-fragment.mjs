import { load } from 'cheerio';
import { assetPath } from './urls.mjs';

const tags = new Set(
  'p h3 a sup strong small br span ol ul li dl dt dd div figure figcaption img details summary table thead tbody tr th td video source iframe em i u fieldset legend label input button'.split(
    ' ',
  ),
);
const attributes = {
  a: ['href'],
  img: ['src', 'width', 'height', 'alt', 'loading', 'decoding', 'data-plain', 'data-plain-alt'],
  video: [
    'controls',
    'playsinline',
    'preload',
    'loading',
    'width',
    'height',
    'poster',
    'src',
    'aria-describedby',
    'muted',
    'loop',
  ],
  iframe: ['src', 'title', 'loading', 'allowfullscreen', 'referrerpolicy'],
  source: ['src', 'type'],
  div: ['role', 'tabindex', 'aria-hidden'],
  ol: ['start'],
  small: ['lang'],
  span: ['tabindex'],
  input: ['type', 'name', 'value', 'checked'],
  button: ['type', 'aria-pressed', 'hidden'],
  label: ['for'],
  th: ['scope'],
};
export const articleMediaPath =
  /^\/assets\/cardio\/[a-f0-9]{64}\.(?:jpg|jpeg|png|svg|webp|mp4|webm)$/;
const guideLink = /^\/diseases\/cardio\/(?:[a-z-]+\/)+(?:#[a-z][a-z0-9-]*)?$/;

// Parse only the editorial elements supported by this static article template.
export function articleFragment(html, base = '', { deferEmbeds = false } = {}) {
  const $ = load(html, {}, false);
  const media = new Set();
  for (const el of $('*').toArray()) {
    if (!tags.has(el.name)) throw new Error('Unsupported article element: ' + el.name);
    if (el.name === 'input' && el.attribs.type !== 'radio')
      throw new Error('Only radio choices are allowed in articles');
    if (el.name === 'button' && el.attribs.type !== 'button')
      throw new Error('Invalid article button');
    for (const [key, value] of Object.entries(el.attribs)) {
      if (!['id', 'class', 'aria-label', ...(attributes[el.name] ?? [])].includes(key))
        throw new Error('Unsupported article attribute: ' + key);
      if (!['href', 'src', 'poster', 'data-plain'].includes(key)) continue;
      if (el.name !== 'iframe' && articleMediaPath.test(value)) {
        media.add(value);
        $(el).attr(key, assetPath(value, base));
      } else if (
        el.name === 'a' &&
        (guideLink.test(value) || value === '/services/heart/holter/')
      ) {
        $(el).attr(key, assetPath(value, base));
      } else if (el.name === 'a' && /^(?:https:\/\/|#[a-z][a-z0-9-]*$)/.test(value)) {
        continue;
      } else if (
        el.name !== 'iframe' ||
        !/^https:\/\/www\.youtube-nocookie\.com\/embed\/[\w-]{11}(?:\?start=\d+)?$/.test(value)
      ) {
        throw new Error('Unsupported article resource: ' + value);
      }
    }
  }
  // Only move a URL after validating it. Each recording also has a static source link.
  if (deferEmbeds) {
    $('iframe[src]').each((_, frame) => {
      $(frame).attr('data-embed', frame.attribs.src).removeAttr('src');
    });
  }
  return { html: $.html(), text: $.root().text(), media };
}
