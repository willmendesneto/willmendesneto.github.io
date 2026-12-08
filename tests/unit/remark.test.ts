import type { Root } from 'mdast';
import { describe, expect, it } from 'vitest';
import { remarkReadingTime } from '../../src/lib/remark/reading-time';
import { rehypeStripActiveContent } from '../../src/lib/remark/rehype-strip-active-content';

describe('remarkReadingTime', () => {
  it('stores minutesRead in the Astro frontmatter', () => {
    const words = Array.from({ length: 400 }, () => 'word').join(' ');
    const root: Root = {
      type: 'root',
      children: [{ type: 'paragraph', children: [{ type: 'text', value: words }] }],
    };
    const file = { data: {} as { astro?: { frontmatter?: Record<string, unknown> } } };

    remarkReadingTime()(root, file);

    expect(file.data.astro?.frontmatter?.minutesRead).toBe('2 min read');
  });
});

describe('rehypeStripActiveContent', () => {
  const el = (tagName: string, properties: Record<string, unknown> = {}) => ({
    type: 'element' as const,
    tagName,
    properties,
    children: [] as unknown[],
  });

  it('drops scripts and iframes and keeps the tweet blockquote', () => {
    const tree = {
      type: 'root' as const,
      children: [
        el('blockquote', { className: ['twitter-tweet'] }),
        el('script', { src: 'x.js' }),
        el('iframe'),
      ],
    };

    rehypeStripActiveContent()(tree as never);

    expect(tree.children.map((node) => node.tagName)).toEqual(['blockquote']);
  });

  it('removes on* handlers and javascript: URLs and keeps safe attributes', () => {
    const img = el('img', { src: 'a.png', alt: 'a', onError: 'alert(1)' });
    const link = el('a', { href: ' JavaScript:alert(1)', title: 't' });
    const safe = el('a', { href: 'https://example.com' });
    const tree = { type: 'root' as const, children: [img, link, safe] };

    rehypeStripActiveContent()(tree as never);

    expect(img.properties).toEqual({ src: 'a.png', alt: 'a' });
    expect(link.properties).toEqual({ title: 't' });
    expect(safe.properties).toEqual({ href: 'https://example.com' });
  });
});

describe('rehypeFocusableCode', () => {
  it('makes every pre focusable', async () => {
    const { rehypeFocusableCode } = await import('../../src/lib/remark/rehype-focusable-code');
    const tree = {
      type: 'root' as const,
      children: [{ type: 'element' as const, tagName: 'pre', properties: {}, children: [] }],
    };

    rehypeFocusableCode()(tree);

    expect(tree.children[0].properties).toEqual({ tabIndex: 0 });
  });
});

describe('rehypeHttpsImages', () => {
  it('upgrades http image sources, lazy-loads remote images and leaves local ones', async () => {
    const { rehypeHttpsImages } = await import('../../src/lib/remark/rehype-https-images');
    const img = (src: string) => ({
      type: 'element' as const,
      tagName: 'img',
      properties: { src },
      children: [],
    });
    const tree = {
      type: 'root' as const,
      children: [
        img('http://img.youtube.com/vi/x/0.jpg'),
        img('/_astro/a.webp'),
        img('https://cdn-images-1.medium.com/a.png'),
      ],
    };

    rehypeHttpsImages()(tree);

    expect(tree.children.map((node) => node.properties)).toEqual([
      { src: 'https://img.youtube.com/vi/x/0.jpg', loading: 'lazy', decoding: 'async' },
      { src: '/_astro/a.webp' },
      { src: 'https://cdn-images-1.medium.com/a.png', loading: 'lazy', decoding: 'async' },
    ]);
  });
});

describe('rehypeHeadingLevels', () => {
  const levels = async (source: number[]) => {
    const { rehypeHeadingLevels } = await import('../../src/lib/remark/rehype-heading-levels');
    const tree = {
      type: 'root' as const,
      children: source.map((level) => ({
        type: 'element' as const,
        tagName: `h${level}`,
        properties: {},
        children: [],
      })),
    };

    rehypeHeadingLevels()(tree);

    return tree.children.map((node) => Number(node.tagName.slice(1)));
  };

  it('starts the body at h2 when a post starts at h3', async () => {
    expect(await levels([3, 3, 4, 4, 3])).toEqual([2, 2, 3, 3, 2]);
  });

  it('closes skipped levels and keeps the nesting', async () => {
    expect(await levels([2, 4, 4, 2, 3])).toEqual([2, 3, 3, 2, 3]);
  });

  it('treats a later higher heading as a sibling of the first', async () => {
    expect(await levels([3, 2, 2, 4])).toEqual([2, 2, 2, 3]);
  });
});
