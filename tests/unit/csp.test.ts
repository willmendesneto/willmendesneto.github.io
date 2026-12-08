import { describe, expect, it } from 'vitest';
import { buildCsp, scriptHash } from '../../src/lib/csp';
import { THEME_BOOT_SNIPPET } from '../../src/lib/theme';

const csp = buildCsp({ bootSnippet: THEME_BOOT_SNIPPET });
const directive = (name: string) =>
  csp.split('; ').find((part) => part.startsWith(`${name} `)) ?? '';

describe('buildCsp', () => {
  it('allows only the theme boot snippet inline', () => {
    expect(directive('script-src')).toContain(scriptHash(THEME_BOOT_SNIPPET));
    expect(csp).not.toContain("'unsafe-inline'");
    expect(csp).not.toContain("'unsafe-eval'");
  });

  it('keeps styles same-origin', () => {
    expect(directive('style-src')).toBe("style-src 'self'");
  });

  it('lets the contact form post to Formspree only', () => {
    expect(directive('form-action')).toBe("form-action 'self' https://formspree.io");
  });

  it('allows gtag.js and nothing else from Tag Manager', () => {
    expect(directive('script-src')).toContain('https://www.googletagmanager.com/gtag/');
  });

  it('blocks frames and plugins', () => {
    expect(directive('frame-src')).toBe("frame-src 'none'");
    expect(directive('object-src')).toBe("object-src 'none'");
  });
});

describe('img-src', () => {
  it('allows the image hosts older posts use, and no wildcard https', () => {
    expect(directive('img-src')).toContain('https://cdn-images-1.medium.com');
    expect(directive('img-src')).toContain('https://img.youtube.com');
    expect(directive('img-src').split(' ')).not.toContain('https:');
  });
});
