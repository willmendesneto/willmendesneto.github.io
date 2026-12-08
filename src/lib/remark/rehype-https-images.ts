import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';

/**
 * Remote post images (Medium, YouTube thumbnails) skip the Astro image pipeline. Older posts load
 * them over http://; the site is HTTPS-only and the CSP lists https origins, so the build rewrites
 * them to https:// (both hosts serve it). They also get lazy loading, as local images do.
 */
export function rehypeHttpsImages() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      const src = node.properties?.src;
      if (node.tagName !== 'img' || typeof src !== 'string' || !/^https?:\/\//.test(src)) return;
      if (src.startsWith('http://')) node.properties.src = `https://${src.slice('http://'.length)}`;
      node.properties.loading ??= 'lazy';
      node.properties.decoding ??= 'async';
    });
  };
}
