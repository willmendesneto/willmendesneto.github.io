import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';

const HEADING = /^h([1-6])$/;

/**
 * Posts were written for the Gatsby template and mostly start at `###`. Under the page `<h1>` that
 * skips a level (axe/Lighthouse heading-order). Renumbers body headings so the outermost level is h2
 * and no level is skipped, keeping the relative nesting the author wrote. Content files stay as they are.
 */
export function rehypeHeadingLevels() {
  return (tree: Root) => {
    const stack: { source: number; level: number }[] = [];
    visit(tree, 'element', (node: Element) => {
      const match = HEADING.exec(node.tagName);
      if (!match) return;
      const source = Number(match[1]);
      while (stack.length > 0 && stack[stack.length - 1].source >= source) stack.pop();
      const level = Math.min(stack.length > 0 ? stack[stack.length - 1].level + 1 : 2, 6);
      stack.push({ source, level });
      node.tagName = `h${level}`;
    });
  };
}
