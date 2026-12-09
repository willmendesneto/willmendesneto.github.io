// Generates the 1200x630 Open Graph cards on the Terminal Noir background, the same look as
// innovacode.io: public/og.png (the site card) and one card per active post and workshop under
// public/og/ (docs/SEO-ANALYTICS.md). Renders HTML in Playwright's Chromium (a dev dependency) and
// screenshots it. Commit the PNGs: the build reads them.
//
//   npm run og                       every card, the site card included
//   npm run og -- <post folder>      one post's card
//   npm run og -- --missing          only the active posts that have no card yet (CI and deploy run
//                                    this, so a forgotten card never reaches the site)
//   npm run og -- --list-missing     print those posts and exit, without a browser
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, stat } from 'node:fs/promises';
import { basename, dirname, join, relative } from 'node:path';
import { chromium } from '@playwright/test';
import { parse } from 'yaml';

const root = join(import.meta.dirname, '..');
const MAX_BYTES = 200 * 1024;
const args = process.argv.slice(2);
const missingOnly = args.includes('--missing');
const listMissing = args.includes('--list-missing');
const only = args.find((arg) => !arg.startsWith('--'));

const font = (...parts) =>
  readFile(join(root, 'node_modules', ...parts)).then((b) => b.toString('base64'));
const mono = await font(
  '@fontsource',
  'jetbrains-mono',
  'files',
  'jetbrains-mono-latin-500-normal.woff2',
);
const sans = await font(
  '@fontsource-variable',
  'space-grotesk',
  'files',
  'space-grotesk-latin-wght-normal.woff2',
);

const escape = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const page = (body) => `<!doctype html>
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
h1.post { line-height: 1.08; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; overflow: hidden; }
p { margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 30px; color: #b7c3ca; }
p.meta { font-size: 26px; }
</style></head>
<body>${body}</body></html>`;

const MARK = '<div class="mark"><span>&lt;</span>willmendesneto<span>/&gt;</span></div>';

const siteCard = page(`${MARK}
<h1>Wilson Mendes</h1>
<p><span class="label">//</span> web platform · frontend · AI engineering</p>`);

/** Smaller type for longer titles, so four lines always fit. */
const titleSize = (title) => (title.length <= 40 ? 84 : title.length <= 70 ? 68 : 56);

const postCard = ({ title, date, tags, category }) =>
  page(`${MARK}
<h1 class="post" style="font-size:${titleSize(title)}px">${escape(title)}</h1>
<p class="meta"><span class="label">//</span> ${category === 'workshop' ? 'workshop' : 'post'} · ${escape(
    date.toISOString().slice(0, 10),
  )}${
    tags.length
      ? ` · ${tags
          .slice(0, 3)
          .map((tag) => `#${escape(tag)}`)
          .join(' ')}`
      : ''
  }</p>`);

/** Same mapping as src/lib/og.ts ogImagePath: /posts/foo/ → public/og/posts/foo.png. */
const cardFile = (path) => {
  const trimmed = String(path)
    .trim()
    .replace(/^\/+|\/+$/g, '');
  return join(root, 'public', 'og', `${trimmed}.png`);
};

async function activePosts() {
  const base = join(root, 'content', 'posts');
  const files = (await readdir(base, { recursive: true })).filter((file) =>
    file.endsWith('index.md'),
  );
  const posts = [];
  for (const file of files) {
    const source = await readFile(join(base, file), 'utf8');
    const data = parse(source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '') ?? {};
    if (data.status !== 'active') continue;
    if (only && dirname(file).split('/').pop() !== only) continue;
    const out = cardFile(data.path);
    if ((missingOnly || listMissing) && existsSync(out)) continue;
    posts.push({
      file: join('content', 'posts', file),
      out,
      title: String(data.title),
      date: new Date(data.date),
      tags: Array.isArray(data.tags) ? data.tags : [],
      category: data.category,
    });
  }
  return posts;
}

async function shoot(browser, html, out) {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  try {
    await tab.setContent(html);
    await tab.evaluate('document.fonts.ready');
    await mkdir(dirname(out), { recursive: true });
    await tab.screenshot({ path: out, type: 'png' });
  } finally {
    await tab.close();
  }
  const { size } = await stat(out);
  if (size >= MAX_BYTES) {
    console.error(`${out} is ${Math.round(size / 1024)} KB: cards must stay under 200 KB`);
    process.exitCode = 1;
  }
  return size;
}

const posts = await activePosts();
if (only && posts.length === 0) {
  console.error(`no active post in content/posts/${only}/`);
  process.exit(1);
}

if (listMissing) {
  for (const post of posts) console.log(post.file);
  process.exit(0);
}
if (missingOnly && posts.length === 0) {
  console.log('every active post has a social card');
  process.exit(0);
}
if (missingOnly && process.env.GITHUB_ACTIONS) {
  // Shown on the PR and the run summary: the build gets the card, but it belongs in the commit.
  for (const post of posts) {
    console.log(
      `::warning file=${post.file}::No social card committed for this post. CI made one for this run; run \`npm run og -- ${basename(dirname(post.file))}\` and commit ${relative(root, post.out)}.`,
    );
  }
}

const browser = await chromium.launch();
try {
  if (!only && !missingOnly) {
    const size = await shoot(browser, siteCard, join(root, 'public', 'og.png'));
    console.log(`wrote public/og.png (${Math.round(size / 1024)} KB)`);
  }
  for (const post of posts) {
    await shoot(browser, postCard(post), post.out);
  }
  console.log(`wrote ${posts.length} post card(s) under public/og/`);
} finally {
  await browser.close();
}
