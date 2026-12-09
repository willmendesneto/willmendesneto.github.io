import { expect, test } from '@playwright/test';

test.describe('hero name decode', () => {
  test('keeps the real name in the heading while the glyphs resolve', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const heading = page.getByRole('heading', { level: 1, name: 'Wilson Mendes' });
    const decode = page.locator('[data-decode]');

    await expect(heading).toBeVisible();
    await expect(decode).toHaveAttribute('data-decode-state', 'playing');
    await expect(page.locator('.decode-glyphs')).toHaveAttribute('aria-hidden', 'true');
    await expect(decode).toHaveAttribute('data-decode-state', 'done', { timeout: 3_000 });
    await expect(page.locator('.decode-glyphs')).toBeHidden();
    await expect(heading).toHaveText('Wilson Mendes');
  });

  test('plays again on every reload', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const decode = page.locator('[data-decode]');
    await expect(decode).toHaveAttribute('data-decode-state', 'done', { timeout: 3_000 });

    await page.reload();

    await expect(decode).toHaveAttribute('data-decode-state', 'playing');
    await expect(decode).toHaveAttribute('data-decode-state', 'done', { timeout: 3_000 });
  });

  test('does not replay when coming back to the home from another page', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const decode = page.locator('[data-decode]');
    await expect(decode).toHaveAttribute('data-decode-state', 'done', { timeout: 3_000 });

    await page.goto('/talks/');
    await page.goto('/');

    await expect(decode).toHaveAttribute('data-decode-state', 'done');
    expect(await page.evaluate(() => sessionStorage.getItem('wm:hero-decoded'))).toBe('1');
  });

  test('shows the name at once with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    await expect(page.locator('[data-decode]')).toHaveAttribute('data-decode-state', 'done');
    await expect(page.locator('.decode-glyphs')).toBeHidden();
  });

  test('moves no layout while it plays', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'layout-shift entries exist in Chromium only');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const box = await page.getByRole('heading', { level: 1 }).boundingBox();
    await expect(page.locator('[data-decode]')).toHaveAttribute('data-decode-state', 'done', {
      timeout: 3_000,
    });

    expect(await page.getByRole('heading', { level: 1 }).boundingBox()).toEqual(box);
  });
});
