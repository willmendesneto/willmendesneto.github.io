import { describe, expect, it } from 'vitest';
import { shareLinks } from '../../src/lib/share';

describe('shareLinks', () => {
  const links = shareLinks('https://example.dev/posts/a b/', 'A & B', ['ai', 'web']);

  it('covers the networks the old template had', () => {
    expect(links.map((link) => link.network)).toEqual([
      'X (Twitter)',
      'LinkedIn',
      'Facebook',
      'WhatsApp',
    ]);
  });

  it('encodes the url, title and hashtags', () => {
    expect(links[0].href).toBe(
      'https://twitter.com/intent/tweet?url=https%3A%2F%2Fexample.dev%2Fposts%2Fa%20b%2F&text=A%20%26%20B&via=willmendesneto&hashtags=ai%2Cweb',
    );
  });
});
