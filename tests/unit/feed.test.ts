import { describe, expect, it } from 'vitest';
import { absolutize, feedFooter } from '../../src/lib/feed';

const origin = 'https://example.dev';

describe('absolutize', () => {
  it('makes root-relative href and src absolute', () => {
    const html = '<a href="/posts/a/">a</a><img src="/_astro/x.webp">';

    expect(absolutize(html, origin)).toBe(
      '<a href="https://example.dev/posts/a/">a</a><img src="https://example.dev/_astro/x.webp">',
    );
  });

  it('rewrites every candidate of a srcset', () => {
    const html = '<img srcset="/_astro/a.webp 320w, /_astro/b.webp 640w">';

    expect(absolutize(html, origin)).toBe(
      '<img srcset="https://example.dev/_astro/a.webp 320w, https://example.dev/_astro/b.webp 640w">',
    );
  });

  it('leaves absolute and anchor links alone', () => {
    const html = '<a href="https://github.com">g</a><a href="#top">t</a>';

    expect(absolutize(html, origin)).toBe(html);
  });
});

describe('feedFooter', () => {
  it('links back to the post', () => {
    expect(feedFooter('https://example.dev/posts/a/', 'example.dev')).toContain(
      'href="https://example.dev/posts/a/"',
    );
  });
});
