import { expect, test, type Page } from '@playwright/test';

const TRACKING = /googletagmanager|google-analytics|doubleclick/;

/** Records tracking requests and aborts them, so tests never send data to Google. */
async function recordTracking(page: Page): Promise<string[]> {
  const requests: string[] = [];
  await page.route(TRACKING, async (route) => {
    requests.push(route.request().url());
    await route.abort();
  });
  return requests;
}

test.describe('analytics consent', () => {
  test('asks before loading anything, and loads nothing on decline', async ({ page }) => {
    const tracking = await recordTracking(page);
    await page.goto('/');

    const banner = page.getByRole('region', { name: 'Analytics consent' });
    await expect(banner).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(tracking).toEqual([]);

    await banner.getByRole('button', { name: 'Decline' }).click();
    await expect(banner).toBeHidden();
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(banner).toBeHidden();
    expect(tracking).toEqual([]);
  });

  test('loads Google Analytics after accept, and remembers the choice', async ({ page }) => {
    const tracking = await recordTracking(page);
    await page.goto('/');

    const banner = page.getByRole('region', { name: 'Analytics consent' });
    await banner.getByRole('button', { name: 'Accept' }).click();
    await expect(banner).toBeHidden();
    await expect.poll(() => tracking.some((url) => url.includes('gtag/js?id=G-'))).toBe(true);

    await page.goto('/posts/');
    await expect(banner).toBeHidden();
  });
});
