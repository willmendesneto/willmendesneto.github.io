import { expect, test } from '@playwright/test';

test.describe('post content', () => {
  test('optimises Markdown images with a srcset', async ({ page }) => {
    await page.goto('/posts/ngx-skeleton-loader-testing-component-harness/');
    const image = page.locator('[data-post-body] img').first();

    await expect(image).toHaveAttribute('srcset', /320w/);
    await expect(image).toHaveAttribute('src', /\.webp$/);
  });

  test('renders gists as highlighted code with a link to the gist', async ({ page }) => {
    await page.goto('/posts/validating-dependencies-in-your-project-with-depcheck-package/');
    const body = page.locator('[data-post-body]');

    await expect(body.locator('pre code').first()).toBeVisible();
    await expect(
      body.locator('a[href^="https://gist.github.com/willmendesneto/"]').first(),
    ).toBeAttached();
  });

  test('highlights fenced code with Prism classes', async ({ page }) => {
    await page.goto('/posts/ngx-skeleton-loader-testing-component-harness/');

    await expect(page.locator('[data-post-body] pre .token').first()).toBeAttached();
  });

  test('opens external links in a new tab', async ({ page }) => {
    await page.goto('/posts/ngx-skeleton-loader-testing-component-harness/');
    const external = page.locator('[data-post-body] a[href^="https://github.com/"]').first();

    await expect(external).toHaveAttribute('target', '_blank');
    await expect(external).toHaveAttribute('rel', /noopener/);
  });

  test('keeps the tweet as a quote without the Twitter script', async ({ page }) => {
    await page.goto('/posts/publishing-angular-module-with-np-package/');

    await expect(page.locator('blockquote.twitter-tweet')).toBeAttached();
    await expect(page.locator('script[src*="platform.twitter.com"]')).toHaveCount(0);
  });
});
