import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { normalizePath } from './paths';

/**
 * The old URLs that `redirect_from` turns into meta refresh pages, read straight from the post
 * files because astro.config.mjs runs before the content collection exists. The sitemap leaves
 * them out: they are noindex and only point to the new URL.
 */
export function redirectPaths(root = 'content/posts'): Set<string> {
  const paths = new Set<string>();
  for (const file of readdirSync(root, { recursive: true, encoding: 'utf8' })) {
    if (!file.endsWith('index.md')) continue;
    const front = readFileSync(join(root, file), 'utf8').match(/^---\n([\s\S]*?)\n---/);
    const data = (parse(front?.[1] ?? '') ?? {}) as { status?: string; redirect_from?: unknown };
    if (data.status !== 'active' || !Array.isArray(data.redirect_from)) continue;
    for (const from of data.redirect_from) paths.add(normalizePath(String(from)));
  }
  return paths;
}
