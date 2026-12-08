import type { Element, Root } from 'hast';
import { SKIP, visit } from 'unist-util-visit';

const DROPPED = new Set(['script', 'iframe', 'object', 'embed']);
const URL_PROPERTIES = ['href', 'src', 'action', 'formAction', 'xLinkHref'];

/**
 * Removes active content from post HTML (docs/CONTENT-PIPELINE.md): script, iframe, object and embed
 * elements, `on*` handlers and `javascript:` URLs. Runs after rehype-raw, so raw HTML written in a
 * post is covered too. The CSP blocks all of these on the site; the feed has no CSP, so this is
 * what protects feed readers. The tweet embed stays a readable blockquote without widgets.js.
 */
export function rehypeStripActiveContent() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element, index, parent) => {
      if (DROPPED.has(node.tagName) && parent && index !== undefined) {
        parent.children.splice(index, 1);
        return [SKIP, index];
      }
      for (const key of Object.keys(node.properties)) {
        if (/^on/i.test(key)) delete node.properties[key];
      }
      for (const key of URL_PROPERTIES) {
        const value = node.properties[key];
        if (typeof value === 'string' && /^\s*javascript:/i.test(value))
          delete node.properties[key];
      }
      return undefined;
    });
  };
}
