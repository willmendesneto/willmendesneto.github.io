import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';

/**
 * Code blocks scroll sideways on narrow screens, so keyboard users must be able to focus them
 * (WCAG 2.1.1, axe scrollable-region-focusable). Adds tabindex="0" to every <pre>.
 */
export function rehypeFocusableCode() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      if (node.tagName === 'pre') node.properties = { ...node.properties, tabIndex: 0 };
    });
  };
}
