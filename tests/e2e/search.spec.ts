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
    let calls = 0;
    await page.route('**/search-index.json', (route) => {
      calls += 1;
      return calls === 1 ? route.fulfill({ status: 503, body: '' }) : route.fallback();
    });
    await page.goto('/');
    const box = page.getByRole('searchbox', { name: 'Search posts' });

    await box.fill('webmcp');
    await expect(page.getByText('Search is unavailable right now.')).toBeVisible();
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
