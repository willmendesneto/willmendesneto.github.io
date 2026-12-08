// Generates the PNG icons from public/favicon.svg: public/icon-512.png (organisation logo in the
// JSON-LD and web app manifest) and public/apple-touch-icon.png (180x180). Renders the SVG in
// Playwright's Chromium (a dev dependency). Usage: npm run icons. Commit the PNGs.
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const root = join(import.meta.dirname, '..');
const svg = await readFile(join(root, 'public', 'favicon.svg'), 'utf8');
const icons = [
  { file: 'icon-512.png', size: 512 },
  { file: 'apple-touch-icon.png', size: 180 },
];

const browser = await chromium.launch();
try {
  for (const { file, size } of icons) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(
      `<!doctype html><html><head><style>html,body{margin:0;background:#07090b}svg{display:block;width:${size}px;height:${size}px}</style></head><body>${svg}</body></html>`,
    );
    const out = join(root, 'public', file);
    await page.screenshot({ path: out, type: 'png' });
    await page.close();
    const { size: bytes } = await stat(out);
    console.log(`wrote ${out} (${Math.round(bytes / 1024)} KB)`);
  }
} finally {
  await browser.close();
}
