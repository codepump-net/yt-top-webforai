// Run deliberately when a selected diagram changes. Commit the rendered PNGs with the catalog.
// Do not make releases depend on the fonts or browser installed on the build machine.
import fs from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { sha256 } from './content-contract.mjs';

const catalogPath = '../content/cardio-images.json';
const images = JSON.parse(await fs.readFile(catalogPath, 'utf8'));
const folder = '/assets/cardio-previews';
await fs.mkdir('public' + folder, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route('**/*', (route) => route.abort());
  for (const image of Object.values(images)) {
    if (!image.file.endsWith('.svg')) continue;
    if (!/^\/assets\/cardio\/[a-f0-9]{64}\.svg$/.test(image.file))
      throw new Error('Invalid diagram path');
    const bytes = await fs.readFile('public' + image.file);
    if (!image.file.endsWith(sha256(bytes) + '.svg')) throw new Error('Diagram hash mismatch');
    const scale = Math.max(1, Math.ceil(600 / image.width));
    image.previewWidth = image.width * scale;
    image.previewHeight = image.height * scale;
    await page.setViewportSize({ width: image.previewWidth, height: image.previewHeight });
    await page.setContent(
      '<style>body{margin:0}img{display:block;width:100%;height:100%}</style><img src="data:image/svg+xml;base64,' +
        bytes.toString('base64') +
        '">',
    );
    await page.locator('img').evaluate((img) => img.decode());
    const png = await page.screenshot({ type: 'png' });
    image.preview = folder + '/' + sha256(png) + '.png';
    await fs.writeFile('public' + image.preview, png);
  }
} finally {
  await browser.close();
}
await fs.writeFile(catalogPath, JSON.stringify(images, null, 2) + '\n');
