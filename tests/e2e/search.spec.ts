import { expect, test } from '@playwright/test';

test.describe('search', () => {
  test('the home box lists matching posts as you type', async ({ page }) => {
    await page.goto('/');
    const box = page.getByRole('searchbox', { name: 'Search posts' });

    await box.fill('webmcp');

    const results = page.locator('#home-search-results a');
    await expect(results.first()).toContainText('WebMCP');
    await expect(page.locator('[data-search-status]').first()).toHaveText(/\d+ results?/);
  });

  test('the posts page filters the list from ?q=', async ({ page }) => {
    await page.goto('/posts/?q=skeleton');

    const visible = page.locator('[data-search-entry]:not([hidden])');
    await expect(visible.first()).toContainText('ngx-skeleton-loader');
    expect(await visible.count()).toBeLessThan(10);
  });

  test('announces the full count when more posts match than the list shows', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('searchbox', { name: 'Search posts' }).fill('angular');

    await expect(page.locator('#home-search-results a')).toHaveCount(8);
    await expect(page.locator('[data-search-status]').first()).toHaveText(
      /^\d+ results, showing 8\./,
    );
  });

  test('says so visibly when nothing matches', async ({ page }) => {
    await page.goto('/posts/?q=zzzxqv');

    await expect(page.getByText('No posts match your search.')).toBeVisible();
    await expect(page.locator('[data-search-entry]:not([hidden])')).toHaveCount(0);
  });

  test('tells the reader when the index cannot load, and retries later', async ({ page }) => {
    // Fail every load until the message shows: the box also loads the index on focus, and that
    // load can fail and be cleared before the first input event, which would then succeed.
    let available = false;
    await page.route('**/search-index.json', (route) =>
      available ? route.fallback() : route.fulfill({ status: 503, body: '' }),
    );
    await page.goto('/');
    const box = page.getByRole('searchbox', { name: 'Search posts' });

    await box.fill('webmcp');
    await expect(page.getByText('Search is unavailable right now.')).toBeVisible();
    available = true;
    await box.fill('webmcp ');

    await expect(page.locator('#home-search-results a').first()).toContainText('WebMCP');
  });

  test('Escape on a result clears the box and returns focus to it', async ({ page }) => {
    await page.goto('/');
    const box = page.getByRole('searchbox', { name: 'Search posts' });
    await box.fill('webmcp');
    await expect(page.locator('#home-search-results a').first()).toBeVisible();

    await box.press('ArrowDown');
    await page.keyboard.press('Escape');

    await expect(box).toBeFocused();
    await expect(box).toHaveValue('');
  });

  test('without JavaScript the home box submits to /posts/?q=', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');

    await page.getByRole('searchbox', { name: 'Search posts' }).fill('angular');
    await page.getByRole('searchbox', { name: 'Search posts' }).press('Enter');

    await expect(page).toHaveURL(/\/posts\/\?q=angular$/);
    await context.close();
  });
});
