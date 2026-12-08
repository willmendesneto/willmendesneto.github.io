import { describe, expect, it } from 'vitest';
import { normalizePath, routeParam } from '../../src/lib/paths';

describe('normalizePath', () => {
  it('adds the trailing slash Gatsby served directories with', () => {
    expect(normalizePath('/workshops/nodebots-workshop')).toBe('/workshops/nodebots-workshop/');
  });

  it('keeps a path that already ends with a slash', () => {
    expect(normalizePath('/posts/a/')).toBe('/posts/a/');
  });

  it('trims whitespace left by folded YAML values', () => {
    expect(normalizePath('  /posts/a\n')).toBe('/posts/a/');
  });

  it('maps the root to a single slash', () => {
    expect(normalizePath('/')).toBe('/');
  });
});

describe('routeParam', () => {
  it('drops the outer slashes for the catch-all route', () => {
    expect(routeParam('/posts/a')).toBe('posts/a');
  });
});
