// Fills content/.gist-cache/<id>.json for every `gist:` embed in content/posts (docs/CONTENT-PIPELINE.md).
// Run after adding a post with a gist: `npm run gists`, then commit the cache file. The build itself
// never calls GitHub. Uses GITHUB_TOKEN when set (60 requests/hour without it). A failed fetch keeps
// the existing cache file and exits 1 at the end, so the post renders a link instead of the code.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
// Node 24 strips the types itself, so the script shares the mapping with the build.
import { toCachedGist } from '../src/lib/gist.ts';

const root = 'content/posts';
const cacheDir = 'content/.gist-cache';
const refresh = process.argv.includes('--refresh');
const GIST = /`gist:([\w-]+)\/([0-9a-f]+)(?:#[^`]+)?`/gi;
// Gists the GitHub API cannot serve (docs/CONTENT-PIPELINE.md). Their posts show a link. They are
// skipped unless --refresh is passed, so a failure here always means a new problem.
const KNOWN_UNAVAILABLE = new Map([
  ['5d52fb081b3570c81e3a', 'paulirish: the API answers HTTP 502'],
]);

const files = (await readdir(root, { recursive: true })).filter((f) => f.endsWith('.md'));
const refs = new Map();
for (const file of files) {
  const text = await readFile(join(root, file), 'utf8');
  for (const [, user, id] of text.matchAll(GIST)) refs.set(id, user);
}

await mkdir(cacheDir, { recursive: true });
const cached = new Set((await readdir(cacheDir)).map((f) => f.replace(/\.json$/, '')));
const headers = { accept: 'application/vnd.github+json', 'user-agent': 'gist-cache-script' };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

let failed = 0;
for (const [id, user] of refs) {
  if (cached.has(id) && !refresh) continue;
  if (KNOWN_UNAVAILABLE.has(id) && !refresh) {
    console.log(`skipped gist ${id} (${KNOWN_UNAVAILABLE.get(id)})`);
    continue;
  }
  try {
    const response = await fetch(`https://api.github.com/gists/${id}`, {
      headers,
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const gist = await response.json();
    if (Object.values(gist.files ?? {}).some((f) => f?.truncated)) {
      console.warn(`gist ${id}: a file is truncated by the API`);
    }
    const out = toCachedGist(gist, user);
    await writeFile(join(cacheDir, `${id}.json`), `${JSON.stringify(out, null, 2)}\n`);
    console.log(`cached gist ${id} (${out.files.length} files)`);
  } catch (error) {
    failed += 1;
    console.error(`gist ${id}: ${error instanceof Error ? error.message : String(error)}`);
  }
}
console.log(`${refs.size} gists referenced, ${failed} failed`);
process.exit(failed ? 1 : 0);
