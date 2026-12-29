import fs from 'node:fs/promises';
import { articleFragment, articleMediaPath } from '../src/lib/article-fragment.mjs';
import arrhythmia from '../../content/arrhythmia.json' with { type: 'json' };
import cardiomyopathy from '../../content/cardiomyopathy.json' with { type: 'json' };
import cardioImages from '../../content/cardio-images.json' with { type: 'json' };
import sharp from 'sharp';
import { loadContent } from './data.mjs';
import { sha256, pageDigest, validateContent } from './content-contract.mjs';
import { validateRedrawnImage } from './redrawn-image-contract.mjs';
import { validateClinicFavicon } from './clinic-favicon-contract.mjs';
const data = await loadContent();
const mode = process.argv[2] ?? 'review';
const errors = validateContent(data.pages, { ...data, mode });
const articleFiles = new Set([
  arrhythmia.image.src,
  ...cardiomyopathy.cards.map((card) => card.image),
]);
for (const page of data.pages) {
  for (const block of page.blocks.filter((b) => b.bodyHtml)) {
    for (const file of articleFragment(block.bodyHtml).media) articleFiles.add(file);
  }
}
for (const file of articleFiles) {
  if (!articleMediaPath.test(file)) throw new Error('Invalid article media path: ' + file);
  const bytes = await fs.readFile('public' + file);
  if (sha256(bytes) !== file.split('/').pop().split('.')[0])
    errors.push('Article media integrity: ' + file);
}
for (const [id, image] of Object.entries(cardioImages)) {
  if (
    !data.pages.some((page) => page.id === id) ||
    !articleFiles.has(image.file) ||
    !/\.(jpg|svg)$/.test(image.file) ||
    !image.caption?.trim()
  ) {
    errors.push('Invalid cardio image selection: ' + id);
    continue;
  }
  const original = await sharp('public' + image.file).metadata();
  if (original.width !== image.width || original.height !== image.height)
    errors.push('Cardio image dimensions: ' + id);
  if (image.file.endsWith('.svg') || image.preview) {
    if (!/^\/assets\/cardio-previews\/[a-f0-9]{64}\.png$/.test(image.preview)) {
      errors.push('Missing diagram preview: ' + id);
      continue;
    }
    const bytes = await fs.readFile('public' + image.preview);
    const meta = await sharp(bytes).metadata();
    if (
      !image.preview.endsWith(sha256(bytes) + '.png') ||
      meta.format !== 'png' ||
      meta.width !== image.previewWidth ||
      meta.height !== image.previewHeight ||
      meta.width * image.height !== meta.height * image.width
    )
      errors.push('Invalid diagram preview: ' + id);
  }
}
const suppliedSources = new Map();
try {
  const [favicon, logo] = await Promise.all([
    fs.readFile('public/favicon.svg'),
    fs.readFile('public/assets/logo.webp'),
  ]);
  errors.push(...(await validateClinicFavicon(favicon, logo)));
} catch (error) {
  errors.push(`Clinic favicon verification failed: ${error.message}`);
}
for (const notice of data.notices.filter((item) => item.document)) {
  try {
    const bytes = await fs.readFile(`public${notice.document.pdf}`);
    if (
      bytes.subarray(0, 5).toString() !== '%PDF-' ||
      sha256(bytes) !== notice.document.sha256 ||
      bytes.length !== notice.document.bytes
    )
      errors.push(`Notice PDF integrity: ${notice.document.pdf}`);
  } catch (error) {
    errors.push(`Notice PDF verification failed: ${notice.document.pdf}: ${error.message}`);
  }
}
for (const asset of data.assets) {
  try {
    const bytes = await fs.readFile(`public${asset.file}`);
    if (sha256(bytes) !== asset.sha256 || bytes.length !== asset.bytes)
      errors.push(`Asset integrity: ${asset.file}`);
    if (asset.generatedOriginal) {
      const source = await fs.readFile('../' + asset.sourceFile);
      errors.push(...(await validateRedrawnImage(asset, bytes, source)));
    } else if (asset.imageKind === 'document-page') {
      const document = data.notices.find((n) =>
        n.document?.pages.some((p) => p.assetId === asset.id),
      )?.document;
      const metadata = await sharp(bytes).metadata();
      if (
        !document ||
        metadata.format !== 'png' ||
        metadata.width !== asset.width ||
        metadata.height !== asset.height ||
        asset.bytes > 5_000_000
      )
        errors.push(`Invalid full-page document image: ${asset.file}`);
    } else if (asset.bytes > 200_000) errors.push(`Image exceeds 200 kB: ${asset.file}`);
    if (asset.sourceCrop) {
      if (!suppliedSources.has(asset.sourceFile))
        suppliedSources.set(asset.sourceFile, await fs.readFile('../' + asset.sourceFile));
      const source = suppliedSources.get(asset.sourceFile);
      if (sha256(source) !== asset.sourceSha256)
        errors.push(`Supplied image source changed: ${asset.file}`);
      const cropPixels = await sharp(source)
        .extract(asset.sourceCrop)
        .removeAlpha()
        .raw()
        .toBuffer();
      const imagePixels = await sharp(bytes).removeAlpha().raw().toBuffer();
      const dimensions = await sharp(bytes).metadata();
      if (
        dimensions.width !== asset.sourceCrop.width ||
        dimensions.height !== asset.sourceCrop.height ||
        dimensions.width !== asset.width ||
        dimensions.height !== asset.height ||
        !cropPixels.equals(imagePixels)
      )
        errors.push(`Supplied image crop differs from source pixels: ${asset.file}`);
    }
  } catch (error) {
    errors.push(`Asset verification failed: ${asset.file}: ${error.message}`);
  }
}
const { clinic, physicians, assets, rendererDigest } = data;
await fs.mkdir('reports', { recursive: true });
await fs.writeFile(
  'reports/review-inventory.json',
  JSON.stringify(
    data.pages
      .filter((p) => p.indexable)
      .map((p) => ({
        pageId: p.id,
        path: p.path,
        requiredRole: p.risk === 'operational' ? 'operations' : 'medical',
        reviewStatus: p.reviewStatus,
        digest: pageDigest(p, { clinic, physicians, assets, rendererDigest }),
      })),
    null,
    2,
  ),
);
await fs.writeFile(
  'reports/content-validation.json',
  JSON.stringify({ mode, pages: data.pages.length, assets: data.assets.length, errors }, null, 2),
);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(
  `Content contract passed: ${data.pages.length} pages, ${data.assets.length} assets (${mode}).`,
);
