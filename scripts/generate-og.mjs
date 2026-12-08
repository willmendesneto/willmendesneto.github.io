// Generates public/og.png (1200x630 Open Graph image) on the Terminal Noir background, the same
// look as innovacode.io. Renders HTML in Playwright's Chromium (a dev dependency) and screenshots it.
// Usage: npm run og. Commit the PNG (< 200 KB).
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const root = join(import.meta.dirname, '..');
const out = join(root, 'public', 'og.png');
const fontFile = (pkg, file) =>
  readFile(join(root, 'node_modules', '@fontsource', ...pkg, 'files', file));
const mono = (await fontFile(['jetbrains-mono'], 'jetbrains-mono-latin-500-normal.woff2')).toString(
  'base64',
);
const sans = (
  await readFile(
    join(
      root,
      'node_modules',
      '@fontsource-variable',
      'space-grotesk',
      'files',
      'space-grotesk-latin-wght-normal.woff2',
    ),
  )
).toString('base64');

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
@font-face { font-family: 'JetBrains Mono'; src: url(data:font/woff2;base64,${mono}) format('woff2'); }
@font-face { font-family: 'Space Grotesk'; src: url(data:font/woff2;base64,${sans}) format('woff2'); font-weight: 300 700; }
html, body { margin: 0; width: 1200px; height: 630px; }
body {
  background-color: #07090b;
  background-image: linear-gradient(#11181d 1px, transparent 1px), linear-gradient(90deg, #11181d 1px, transparent 1px);
  background-size: 64px 64px;
  display: flex; flex-direction: column; justify-content: center; gap: 28px; padding: 0 96px; box-sizing: border-box;
  color: #e8edf0;
}
.mark { font-family: 'JetBrains Mono', monospace; font-size: 34px; color: #e8edf0; }
.mark span, .label { color: #19c2c2; }
h1 { margin: 0; font-family: 'Space Grotesk', sans-serif; font-weight: 700; font-size: 96px; letter-spacing: -0.02em; }
p { margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 30px; color: #b7c3ca; }
</style></head>
<body>
<div class="mark"><span>&lt;</span>willmendesneto<span>/&gt;</span></div>
<h1>Wilson Mendes</h1>
<p><span class="label">//</span> web platform · frontend · AI engineering</p>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  await page.evaluate('document.fonts.ready');
  await page.screenshot({ path: out, type: 'png' });
} finally {
  await browser.close();
}

const { size } = await stat(out);
console.log(`wrote ${out} (${Math.round(size / 1024)} KB)`);
if (size >= 200 * 1024) {
  console.error('og.png must stay under 200 KB');
  process.exitCode = 1;
}
