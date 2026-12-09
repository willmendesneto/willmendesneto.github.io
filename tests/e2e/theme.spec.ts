import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('light and dark theme', () => {
  test('follows the system setting on first visit', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('sets the theme before first paint (no flash)', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.addInitScript(() => {
      // Record the theme the moment <body> exists, before any module script runs.
      new MutationObserver((_records, observer) => {
        if (document.body) {
          (window as unknown as { firstTheme: string }).firstTheme =
            document.documentElement.dataset.theme ?? '';
          observer.disconnect();
        }
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto('/');

    expect(
      await page.evaluate(() => (window as unknown as { firstTheme: string }).firstTheme),
    ).toBe('dark');
  });

  test('the toggle switches the theme and remembers it', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Switch to light theme' });

    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.reload();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
  });

  test('crossfades the colours for 450 ms when the toggle is clicked', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' });
    await page.goto('/');
    const html = page.locator('html');

    await page.getByRole('button', { name: 'Switch to light theme' }).click();

    await expect(html).toHaveClass(/theme-fading/);
    expect(
      await page.evaluate(() => getComputedStyle(document.body).transitionDuration.split(', ')[0]),
    ).toBe('0.45s');
    await expect(html).toHaveAttribute('data-theme', 'light');
    // The class goes away after the fade, so hover transitions keep their own timing.
    await expect(html).not.toHaveClass(/theme-fading/, { timeout: 2_000 });
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
      .toBe('rgb(246, 248, 249)');
  });

  test('switches instantly with reduced motion', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto('/');

    await page.getByRole('button', { name: 'Switch to light theme' }).click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('html')).not.toHaveClass(/theme-fading/);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
      'rgb(246, 248, 249)',
    );
  });

  test('hides the toggle without JavaScript and still follows the system theme', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'light' });
    const page = await context.newPage();
    await page.goto('/');

    await expect(page.locator('[data-theme-toggle]')).toBeHidden();
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(background).toBe('rgb(246, 248, 249)');
    await context.close();
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`has no accessibility violations in ${scheme} mode`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });

      for (const path of [
        '/',
        '/posts/',
        '/posts/ngx-skeleton-loader-testing-component-harness/',
        '/contact/',
      ]) {
        await page.goto(path);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze();

        expect(results.violations.map((v) => `${path}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
      }
    });
  }
});
