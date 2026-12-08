import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Code, Paragraph, Root, RootContent } from 'mdast';
import { visit } from 'unist-util-visit';
import { filesToShow, gistUrl, languageFor, parseGistRef, type CachedGist } from '../gist';

export const GIST_CACHE_DIR = 'content/.gist-cache';

/** A gist from the cache, or null when it is not cached or unreadable. */
export function readCache(id: string, dir: string = GIST_CACHE_DIR): CachedGist | null {
  const file = join(dir, `${id}.json`);
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, 'utf8')) as CachedGist;
  } catch {
    return null;
  }
}

/** Replaces `gist:` paragraphs with code blocks from the cache (src/lib/gist.ts). */
export function remarkGist(options: { cacheDir?: string } = {}) {
  const cacheDir = options.cacheDir ?? GIST_CACHE_DIR;
  return (tree: Root) => {
    visit(tree, 'paragraph', (node: Paragraph, index, parent) => {
      if (!parent || index === undefined) return;
      const children = node.children.filter(
        (child) => !(child.type === 'text' && child.value.trim() === ''),
      );
      const [only] = children;
      if (children.length !== 1 || only.type !== 'inlineCode') return;
      const ref = parseGistRef(only.value);
      if (!ref) return;

      const url = gistUrl(ref);
      const gist = readCache(ref.id, cacheDir);
      const files = gist ? filesToShow(gist, ref) : [];
      const link: Paragraph = {
        type: 'paragraph',
        children: [
          {
            type: 'link',
            url,
            children: [
              {
                type: 'text',
                value: files.length ? 'View this gist on GitHub' : `Gist ${ref.id} on GitHub`,
              },
            ],
          },
        ],
      };
      if (!files.length) {
        console.warn(
          `[gist] ${ref.id} is not in ${cacheDir}: rendered as a link. Run npm run gists.`,
        );
      }
      const blocks: Code[] = files.map((file) => ({
        type: 'code',
        lang: languageFor(file.name),
        meta: `title="${file.name}"`,
        value: file.content.replace(/\n$/, ''),
      }));
      parent.children.splice(index, 1, ...(blocks as RootContent[]), link);
      return index + blocks.length + 1;
    });
  };
}
