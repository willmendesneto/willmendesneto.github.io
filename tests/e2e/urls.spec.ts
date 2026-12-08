import { expect, test } from '@playwright/test';
import fixture from '../fixtures/urls.json' with { type: 'json' };

// Every URL the Gatsby site served must still answer (docs/specs/blog-revamp.md, URL parity).
test.describe('URL parity with the Gatsby site', () => {
  for (const path of fixture.paths) {
    test(`serves ${path}`, async ({ request }) => {
      const response = await request.get(path);

      expect(response.status()).toBe(200);
    });
  }

  test('serves the feed and the sitemap', async ({ request }) => {
    const rss = await request.get('/rss.xml');
    const sitemap = await request.get('/sitemap-index.xml');

    expect(rss.status()).toBe(200);
    expect(await rss.text()).toContain('<title>Will Mendes Blog RSS Feed</title>');
    expect(sitemap.status()).toBe(200);
  });

  test('answers unknown paths with the 404 page', async ({ request }) => {
    const response = await request.get('/posts/this-post-does-not-exist/');

    expect(response.status()).toBe(404);
  });

  test('sends redirect_from URLs to the new post path', async ({ page }) => {
    await page.goto('/posts/linting-web-accessibility-issues-in-your-htmlusing-just-css/');

    await expect(page).not.toHaveURL(/htmlusing-just-css\/$/);
    await expect(page.locator('h1')).toBeVisible();
  });
});
