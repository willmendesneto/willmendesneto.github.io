import { describe, expect, it } from 'vitest';
import { bcp47, ogImagePath, ogLocale } from '../../src/lib/og';

describe('ogImagePath', () => {
  it('maps a post URL to its card under /og/', () => {
    expect(ogImagePath('/posts/foo/')).toBe('/og/posts/foo.png');
  });

  it('accepts the path forms the frontmatter uses', () => {
    expect(ogImagePath('posts/foo')).toBe('/og/posts/foo.png');
    expect(ogImagePath(' /posts/foo ')).toBe('/og/posts/foo.png');
  });
});

describe('ogLocale and bcp47', () => {
  it('gives the Portuguese posts pt_BR and pt-BR', () => {
    expect(ogLocale('pt-br')).toBe('pt_BR');
    expect(bcp47('pt-BR')).toBe('pt-BR');
  });

  it('falls back to English for any other value', () => {
    expect(ogLocale('en')).toBe('en_US');
    expect(ogLocale('')).toBe('en_US');
    expect(bcp47('es')).toBe('en');
  });
});
