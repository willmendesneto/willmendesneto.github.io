import type { Root } from 'mdast';
import { toString } from 'mdast-util-to-string';
import getReadingTime from 'reading-time';

interface AstroFile {
  data: { astro?: { frontmatter?: Record<string, unknown> } };
}

/** Adds `minutesRead` (e.g. "4 min read") to each post's remarkPluginFrontmatter. */
export function remarkReadingTime() {
  return (tree: Root, file: AstroFile) => {
    const frontmatter = (file.data.astro ??= {}).frontmatter ?? {};
    frontmatter.minutesRead = getReadingTime(toString(tree)).text;
    file.data.astro.frontmatter = frontmatter;
  };
}
