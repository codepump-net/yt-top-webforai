import { expect, it } from 'vitest';
import { load } from 'cheerio';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import pages from '../../../content/pages.json' with { type: 'json' };

const page = (slug) => pages.find((p) => p.id === 'cardio-' + slug);
const block = (slug, id) => page(slug).blocks.find((b) => b.id === id);

it.each([
  ['arrhythmia', null],
  ['premature-atrial-contractions', 'topic-04'],
  ['wpw-syndrome', 'topic-04'],
  ['ventricular-fibrillation', 's1815'],
  ['long-qt-syndrome', 's1906'],
  ['brugada-syndrome', 's2114'],
  ['early-repolarization-syndrome', 'urgent-signs'],
  ['early-repolarization-syndrome', 's2302'],
  ['complete-av-block', 's3401'],
  ['arrhythmogenic-cardiomyopathy', 'p3'],
])('separates the 119 call from the breathing check before compressions in %s %s', (slug, id) => {
  const text = id ? load(block(slug, id).bodyHtml).text() : page(slug).urgentNotice;
  expect(text).toMatch(
    /반응이 없으면 즉시 119에 신고.*?AED.*?(?:숨을 쉬지 않거나|정상 호흡이 없거나) 헐떡이기만 하(?:면|는 등 호흡이 정상이 아니면) 바로 가슴압박을 시작/s,
  );
  expect(text).not.toContain('의식이 없거나 정상 호흡이 없으면');
});

it('links the response instructions to the KDCA guidance in the warning itself', () => {
  const $ = load(block('premature-atrial-contractions', 'topic-04').bodyHtml);
  expect($('.warn').text()).toMatch(/주변이 안전.*어깨.*반응이 없으면.*119.*호흡을 확인.*가슴압박/);
  expect($('.warn a').attr('href')).toMatch(/^https:\/\/health\.kdca\.go\.kr\/.*cntnts_sn=6869$/);
});

it('keeps the verified 023 heart video paired with its corrected final caption', () => {
  const $ = load(block('early-repolarization-syndrome', 's2302').bodyHtml);
  const video = $('#s23movheart video');
  const caption = video.closest('figure').find('details li').last().text();
  expect(caption).toMatch(
    /^00:30.*반응이 없으면 즉시 119에 신고하고 AED를 요청하세요\. 정상 호흡이 없거나 헐떡이기만 하면 바로 가슴압박을 시작하세요\.$/,
  );
  // The last six seconds are subtitled inside the MP4. Check the reviewed frames' file too.
  const file = new URL('../../public' + video.attr('src'), import.meta.url);
  expect(createHash('sha256').update(readFileSync(file)).digest('hex')).toBe(
    '5879868165542eed4a48d105d3baacf3deffdea09fce2b41e72d54d7b5495911',
  );
});

it.each([
  'ventricular-fibrillation',
  'mobitz-type-ii-av-block',
  'high-grade-av-block',
  'complete-av-block',
])('puts emergencies before record preparation even at the %s clinic-care anchor', (slug) => {
  expect(block(slug, 'clinic-care').text).toMatch(
    /^응급 상황에서는 .*119 신고나 진료를 늦추지 마세요\. 상태가 안정된 뒤에는 .*심전도/,
  );
});
