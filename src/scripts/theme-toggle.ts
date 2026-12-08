// Theme toggle (docs/THEME.md). The boot snippet already set data-theme; this only flips it,
// stores the choice and follows the system setting while the visitor has made no choice.
import { THEME_KEY, isTheme, resolveTheme, type Theme } from '../lib/theme';

function stored(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function apply(theme: Theme, buttons: HTMLButtonElement[]): void {
  document.documentElement.dataset.theme = theme;
  for (const button of buttons) {
    const next = theme === 'dark' ? 'light' : 'dark';
    button.setAttribute('aria-label', `Switch to ${next} theme`);
  }
}

export function initThemeToggle(): void {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')];
  const media = matchMedia('(prefers-color-scheme: dark)');
  const current = (): Theme => {
    const value = document.documentElement.dataset.theme;
    return isTheme(value) ? value : resolveTheme(stored(), media.matches);
  };
  apply(current(), buttons);
  // Rendered invisible: without JavaScript the button could do nothing (the system theme applies).
  // visibility keeps its space, so showing it shifts no layout.
  for (const button of buttons) button.classList.remove('invisible');

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const next: Theme = current() === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Blocked storage: the choice lasts for this page only.
      }
      apply(next, buttons);
    });
  }

  media.addEventListener('change', (event) => {
    if (!isTheme(stored())) apply(event.matches ? 'dark' : 'light', buttons);
  });
}
