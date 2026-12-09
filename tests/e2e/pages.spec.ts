import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { talks, workshops } from '../../src/content/talks';

const searchIndex = () =>
  JSON.parse(readFileSync('dist/search-index.json', 'utf8')) as { path: string }[];

test.describe('dedicated pages', () => {
  test('/posts/ lists every active post by date, grouped by year', async ({ page }) => {
    await page.goto('/posts/');

    const dates = await page
      .locator('[data-search-entry] time')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('datetime') ?? ''));
    const posts = searchIndex().filter((entry) => !entry.path.startsWith('/workshops/'));

    expect(dates.length).toBe(posts.length);
    expect([...dates].sort().reverse()).toEqual(dates);
    await expect(page.getByRole('heading', { level: 2, name: '2026' })).toBeVisible();
  });

  test('/talks/ lists every talk, newest first, with events and no dates', async ({ page }) => {
    await page.goto('/talks/');

    await expect(page.locator('[data-talks] > li')).toHaveCount(talks.length);
    await expect(page.locator('[data-talks] h2').first()).toHaveText(talks[0].title);
    await expect(page.locator('[data-talks] a').first()).toHaveAttribute('href', /^https:\/\//);
    await expect(page.locator('[data-talks] [data-session-events]').first()).toBeVisible();
    await expect(page.locator('[data-talks] time')).toHaveCount(0);
  });

  test('/workshops/ lists every workshop and links to the workshop pages', async ({ page }) => {
    await page.goto('/workshops/');

    await expect(page.locator('[data-workshops] > li')).toHaveCount(workshops.length);
    await expect(page.locator('[data-workshops] time')).toHaveCount(0);

    await expect(
      page.locator('[data-workshops] h2 a[href="/workshops/nodebots-workshop/"]'),
    ).toBeVisible();
  });

  test('a post page shows date, reading time, tags and share links', async ({ page }) => {
    await page.goto('/posts/ngx-skeleton-loader-testing-component-harness/');

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'ngx-skeleton-loader/testing',
    );
    await expect(page.locator('article header time')).toHaveText('November 24, 2026');
    await expect(page.locator('article header')).toContainText('min read');
    await expect(page.locator('[data-share]')).toHaveCount(4);
    await expect(page.getByRole('navigation', { name: 'More posts' })).toBeVisible();
  });

  test('older and newer links point to the neighbours in the same category', async ({ page }) => {
    await page.goto('/posts/angularjs-about-filter/');
    const more = page.getByRole('navigation', { name: 'More posts' });

    await expect(more.getByRole('link', { name: /older/ })).toHaveAttribute(
      'href',
      '/posts/creating-a-single-crud-in-a-single-angularjs-controller/',
    );
    await expect(more.getByRole('link', { name: /newer/ })).toHaveAttribute(
      'href',
      '/posts/checking-your-build-in-snap-ci-via-nodebots-using-nodejs-and-arduino/',
    );
  });

  test('a workshop with no sibling workshop has no older/newer links', async ({ page }) => {
    await page.goto('/workshops/');
    await page.locator('main a[href^="/workshops/"]').first().click();

    await expect(page.getByRole('navigation', { name: 'More posts' })).toHaveCount(0);
  });

  test('the header marks the page itself as current and a post as inside its section', async ({
    page,
  }) => {
    const nav = page.getByRole('navigation', { name: 'Main' });

    await page.goto('/posts/');
    await expect(nav.getByRole('link', { name: 'posts' })).toHaveAttribute('aria-current', 'page');
    await page.goto('/posts/angularjs-about-filter/');
    await expect(nav.getByRole('link', { name: 'posts' })).toHaveAttribute('aria-current', 'true');
  });

  for (const path of ['/about/', '/contact/', '/privacy/']) {
    test(`${path} has at least 500 characters of prose`, async ({ page }) => {
      await page.goto(path);

      // Agents that verify trust pages count prose, not form labels or section labels.
      const paragraphs = await page.locator('main p:not(.label)').allInnerTexts();
      const text = paragraphs.join(' ').replace(/\s+/g, ' ').trim();
      expect(text.length).toBeGreaterThanOrEqual(500);
    });
  }

  test('the 404 page answers unknown paths', async ({ page }) => {
    const response = await page.goto('/nope/');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  });

  test('the 404 page gives agents a Markdown recovery guide', async ({ page }) => {
    await page.goto('/nope/');

    const guide = page.locator('[data-agent-recovery]');
    await expect(guide).toContainText('# Page not found (404)');
    await expect(guide).toContainText('/llms.txt');
    await expect(guide).toContainText('/sitemap.xml');
  });
});
