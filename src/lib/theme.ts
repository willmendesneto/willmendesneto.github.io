/**
 * Light and dark theme (docs/THEME.md). The stored choice wins; without one the system setting
 * decides. THEME_BOOT_SNIPPET runs inline in <head> before first paint, so the page never flashes
 * the wrong theme; its SHA-256 hash is in the CSP (src/lib/csp.ts). Keep it tiny and in sync with
 * resolveTheme, which the unit tests and the toggle use.
 */
export type Theme = 'light' | 'dark';

/** Length of the crossfade when the visitor clicks the toggle; matches `.theme-fading` in global.css. */
export const THEME_FADE_MS = 450;

/** Class on <html> while the colours crossfade (docs/THEME.md). */
export const THEME_FADE_CLASS = 'theme-fading';

/** localStorage key holding the visitor's explicit choice. */
export const THEME_KEY = 'wm:theme';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

export function resolveTheme(stored: string | null | undefined, prefersDark: boolean): Theme {
  if (isTheme(stored)) return stored;
  return prefersDark ? 'dark' : 'light';
}

export const THEME_BOOT_SNIPPET = `(function(){var t;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t})();`;
