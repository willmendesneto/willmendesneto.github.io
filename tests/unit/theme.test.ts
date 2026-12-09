import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { THEME_BOOT_SNIPPET, resolveTheme } from '../../src/lib/theme';

describe('resolveTheme', () => {
  it('uses the stored choice over the system setting', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('follows the system setting without a stored choice', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
  });

  it('ignores an invalid stored value', () => {
    expect(resolveTheme('sepia', true)).toBe('dark');
  });
});

describe('THEME_BOOT_SNIPPET', () => {
  function boot(stored: string | null, prefersDark: boolean, storageThrows = false) {
    const documentElement = { dataset: {} as Record<string, string> };
    runInNewContext(THEME_BOOT_SNIPPET, {
      localStorage: {
        getItem: () => {
          if (storageThrows) throw new Error('blocked');
          return stored;
        },
      },
      matchMedia: () => ({ matches: prefersDark }),
      document: { documentElement },
    });
    return documentElement.dataset.theme;
  }

  it('matches resolveTheme', () => {
    expect(boot('light', true)).toBe('light');
    expect(boot(null, true)).toBe('dark');
    expect(boot('nope', false)).toBe('light');
  });

  it('falls back to the system setting when storage is blocked', () => {
    expect(boot(null, true, true)).toBe('dark');
  });

  it('stays small enough to inline before first paint', () => {
    expect(THEME_BOOT_SNIPPET.length).toBeLessThan(600);
  });
});

describe('theme crossfade', () => {
  it('uses the same length in the script and in global.css', async () => {
    const { readFileSync } = await import('node:fs');
    const { THEME_FADE_CLASS, THEME_FADE_MS } = await import('../../src/lib/theme');
    const css = readFileSync('src/styles/global.css', 'utf8');
    const block = css.slice(css.indexOf(`:root.${THEME_FADE_CLASS} *,`));

    expect(block).toContain(`background-color ${THEME_FADE_MS}ms`);
    expect(block).toContain(`theme-icon-turn ${THEME_FADE_MS}ms`);
  });
});
