import { expect, test } from '@playwright/test';
import { site } from '../../src/config/site';

const jsonLd = async (page: import('@playwright/test').Page) =>
  JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}') as {
    '@graph': Record<string, unknown>[];
  };

test.describe('SEO', () => {
  test('home has a canonical on the site URL, Open Graph and JSON-LD', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${site.url}/`);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      `${site.url}/og.png`,
    );
    expect((await jsonLd(page))['@graph'].map((node) => node['@type'])).toContain('Person');
  });

  test('home has the same social and robots tags as innovacode.io', async ({ page }) => {
    await page.goto('/');
    const meta = (selector: string) => page.locator(`meta[${selector}]`);

    await expect(meta('name="robots"')).toHaveAttribute(
      'content',
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    );
    await expect(meta('name="application-name"')).toHaveAttribute('content', site.name);
    await expect(meta('property="og:locale"')).toHaveAttribute('content', 'en_US');
    await expect(meta('property="og:image:width"')).toHaveAttribute('content', '1200');
    await expect(meta('property="og:image:height"')).toHaveAttribute('content', '630');
    await expect(meta('property="og:image:alt"')).toHaveAttribute('content', /\S/);
    await expect(meta('name="twitter:image:alt"')).toHaveAttribute('content', /\S/);
  });

  test('post pages describe a BlogPosting', async ({ page }) => {
    await page.goto('/posts/ngx-skeleton-loader-testing-component-harness/');
    const posting = (await jsonLd(page))['@graph'].find((node) => node['@type'] === 'BlogPosting');

    expect(posting).toMatchObject({
      url: `${site.url}/posts/ngx-skeleton-loader-testing-component-harness/`,
      datePublished: '2026-11-24T09:00:00.000Z',
    });
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
  });

  test('the 404 page is noindex without a canonical', async ({ page }) => {
    await page.goto('/404.html');

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  });

  test('the feed lists active posts with absolute links and the blog footer', async ({
    request,
  }) => {
    const rss = await (await request.get('/rss.xml')).text();
    const items = rss.match(/<item>/g) ?? [];
    const index = (await (await request.get('/search-index.json')).json()) as { path: string }[];
    const posts = index.filter((entry) => entry.path.startsWith('/posts/'));

    expect(items.length).toBe(posts.length);
    expect(rss).toContain(
      `<link>${site.url}/posts/ngx-skeleton-loader-testing-component-harness/</link>`,
    );
    expect(rss).toContain('This is an article posted to my blog');
    // content:encoded is XML-escaped: look for escaped attribute values.
    expect(rss).not.toMatch(/(src|href|srcset)=&quot;\//);
    expect(rss).toContain(`src=&quot;${site.url}/_astro/`);
  });

  test('the sitemap leaves out the 404 and the redirect_from pages', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap-0.xml')).text();

    expect(sitemap).toContain(`${site.url}/posts/ngx-skeleton-loader-testing-component-harness/`);
    expect(sitemap).not.toContain('/404/');
    expect(sitemap).not.toContain('linting-web-accessibility-issues-in-your-htmlusing-just-css');
  });

  test('robots.txt points at the sitemap', async ({ request }) => {
    expect(await (await request.get('/robots.txt')).text()).toContain(
      `Sitemap: ${site.url}/sitemap-index.xml`,
    );
  });

  test('the service worker kill switch clears caches and unregisters itself', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'service worker lifecycle checked in Chromium');
    await page.goto('/');
    await page.evaluate(async () => {
      await (await caches.open('gatsby-runtime')).put('/stale', new Response('old'));
      await navigator.serviceWorker.register('/sw.js');
    });

    await expect
      .poll(
        () => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length),
        {
          timeout: 10_000,
        },
      )
      .toBe(0);
    await expect.poll(() => page.evaluate(() => caches.keys())).toEqual([]);
  });
});
