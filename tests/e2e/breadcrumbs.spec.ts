import { expect, test } from '@playwright/test';

const POST = {
  path: '/posts/ngx-skeleton-loader-testing-component-harness/',
};

test.describe('breadcrumbs', () => {
  for (const [path, label] of [
    ['/posts/', 'posts'],
    ['/talks/', 'talks'],
    ['/workshops/', 'workshops'],
    ['/about/', 'about'],
    ['/contact/', 'contact'],
    ['/privacy/', 'privacy'],
  ] as const) {
    test(`${path} shows home › ${label}`, async ({ page }) => {
      await page.goto(path);

      const trail = page.getByRole('navigation', { name: 'Breadcrumb' });
      await expect(trail.getByRole('listitem')).toHaveCount(2);
      await expect(trail.getByRole('link', { name: 'home' })).toHaveAttribute('href', '/');
      await expect(trail.locator('[aria-current="page"]')).toHaveText(label);
    });
  }

  test('a post shows home › posts › its title', async ({ page }) => {
    await page.goto(POST.path);

    const trail = page.getByRole('navigation', { name: 'Breadcrumb' });
    const title = await page.getByRole('heading', { level: 1 }).innerText();
    await expect(trail.getByRole('listitem')).toHaveCount(3);
    await expect(trail.getByRole('link', { name: 'posts' })).toHaveAttribute('href', '/posts/');
    await expect(trail.locator('[aria-current="page"]')).toHaveText(title);
  });

  test('the home page has no breadcrumb', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0);
  });

  test('a long post title stays on one line on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(POST.path);

    const current = page.getByRole('navigation', { name: 'Breadcrumb' }).locator('[aria-current]');
    const box = await current.boundingBox();
    expect(box?.height ?? 0).toBeLessThan(24);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
  });
});

test.describe('page copy', () => {
  test('/about/ is titled "About Me"', async ({ page }) => {
    await page.goto('/about/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('About Me');
  });

  test('/contact/ keeps a space between "and" and the GitHub link', async ({ page }) => {
    await page.goto('/contact/');

    await expect(page.getByText('You can also find me on LinkedIn and GitHub.')).toBeVisible();
  });

  test('inline links are semibold', async ({ page }) => {
    await page.goto('/contact/');

    const weight = await page
      .getByRole('link', { name: 'GitHub', exact: true })
      .first()
      .evaluate((node) => getComputedStyle(node).fontWeight);
    expect(Number(weight)).toBeGreaterThanOrEqual(600);
  });
});

test.describe('header menu', () => {
  const menuLink = (page: import('@playwright/test').Page, name: string) =>
    page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true });
  const style = (link: import('@playwright/test').Locator) =>
    link.evaluate((node) => {
      const css = getComputedStyle(node);
      return { weight: Number(css.fontWeight), background: css.backgroundColor };
    });

  test('the current page is a bold, filled pill', async ({ page }) => {
    await page.goto('/talks/');

    const current = await style(menuLink(page, 'talks'));
    const other = await style(menuLink(page, 'posts'));
    expect(current.weight).toBeGreaterThanOrEqual(700);
    expect(current.background).not.toBe(other.background);
    expect(other.weight).toBeLessThan(700);
  });

  test('a post marks its section with a lighter pill than the page itself', async ({ page }) => {
    await page.goto(POST.path);
    const section = await style(menuLink(page, 'posts'));

    await page.goto('/posts/');
    const own = await style(menuLink(page, 'posts'));

    expect(section.weight).toBeGreaterThanOrEqual(700);
    expect(section.background).not.toBe(own.background);
  });

  test('the current pill is a shared element for the page change', async ({ page }) => {
    await page.goto('/talks/');

    const name = await menuLink(page, 'talks').evaluate((node) =>
      getComputedStyle(node).getPropertyValue('view-transition-name'),
    );
    expect(name).toBe('nav-current');
  });

  test('no page change animation when the reader asks for less motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/talks/');

    const name = await menuLink(page, 'talks').evaluate((node) =>
      getComputedStyle(node).getPropertyValue('view-transition-name'),
    );
    expect(name).not.toBe('nav-current');
  });
});

test.describe('post page width', () => {
  test('a post lines up with the other pages on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/posts/');
    const listing = await page.getByRole('navigation', { name: 'Breadcrumb' }).boundingBox();

    await page.goto(POST.path);
    const post = await page.getByRole('navigation', { name: 'Breadcrumb' }).boundingBox();

    expect(post?.x).toBe(listing?.x);
  });

  test('a long post lists its sections beside the text on wide screens', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(POST.path);

    const toc = page.getByRole('navigation', { name: 'on this page' });
    await expect(toc).toBeVisible();
    const first = toc.getByRole('link').first();
    const target = (await first.getAttribute('href')) ?? '';
    expect(target).toMatch(/^#/);
    await expect(page.locator(target)).toHaveCount(1);
  });

  test('the section list is hidden on narrower screens', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto(POST.path);

    await expect(page.getByRole('navigation', { name: 'on this page' })).toBeHidden();
  });

  for (const width of [1024, 768, 375]) {
    test(`below the wide layout the text fills the page width like /posts/ (${width}px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/posts/');
      const listing = await page.locator('main > div').first().boundingBox();

      await page.goto(POST.path);
      const body = await page.locator('[data-post-body]').boundingBox();

      expect(body?.x).toBe(listing?.x);
      expect(body?.width).toBe(listing?.width);
    });
  }
});
