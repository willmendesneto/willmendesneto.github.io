import { expect, test } from '@playwright/test';

test.describe('home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('introduces Wilson with roles and photo', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: 'Wilson Mendes' })).toBeVisible();
    await expect(page.getByText('Principal Software Engineer · Solution Architect')).toBeVisible();
    await expect(page.getByAltText(/Wilson Mendes, Principal/)).toBeVisible();
  });

  test('keeps every about-me link of the old home', async ({ page }) => {
    const about = page.locator('#about');
    const hrefs = [
      'https://developers.google.com/profile/u/willmendesneto',
      'https://mvp.microsoft.com/en-us/PublicProfile/5003872?fullName=Wilson%20Mendes%20Neto',
      'https://leanpub.com/nodebots-javascript-and-robotic-in-the-real-world',
      'https://github.com/webpack/webpack/graphs/contributors',
      'https://github.com/paulirish/pwmetrics/graphs/contributors',
      'https://github.com/robbyrussell/oh-my-zsh/graphs/contributors',
      'https://github.com/willmendesneto?tab=repositories',
      'https://bit.ly/code-quick-tips',
      'https://www.investorbase.com/',
      'https://2018.jsconf.asia/',
      'https://gdg-siberia.com/speakers/',
    ];

    for (const href of hrefs) {
      await expect(about.locator(`a[href="${href}"]`).first()).toBeAttached();
    }
  });

  test('lists the six latest posts, newest first', async ({ page }) => {
    const dates = await page
      .locator('[data-latest-posts] time')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('datetime') ?? ''));

    expect(dates).toHaveLength(6);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  test('links to every dedicated page', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Main' });

    for (const href of ['/posts/', '/talks/', '/workshops/', '/contact/']) {
      await expect(nav.locator(`a[href="${href}"]`)).toBeVisible();
    }
  });

  test('has no horizontal scroll', async ({ page }) => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );

    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('terminal cursor', () => {
  const animation = (page: import('@playwright/test').Page, selector: string) =>
    page
      .locator(selector)
      .first()
      .evaluate((node) => getComputedStyle(node).animationName);

  test('the logo and the whoami command show a slow blinking cursor', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('header a .cursor')).toHaveText('_');
    await expect(
      page.locator('[data-terminal] p', { hasText: 'whoami' }).locator('.cursor'),
    ).toHaveText('_');
    await expect(page.locator('[data-terminal] .cursor')).toHaveCount(1);
    expect(await animation(page, 'header a .cursor')).toBe('cursor-blink');
    const duration = await page
      .locator('header a .cursor')
      .evaluate((node) => getComputedStyle(node).animationDuration);
    expect(parseFloat(duration)).toBeGreaterThanOrEqual(1.2);
    const type = await page.locator('header a .cursor').evaluate((node) => {
      const css = getComputedStyle(node);
      return { size: css.fontSize, weight: Number(css.fontWeight) };
    });
    expect(type).toEqual({ size: '24px', weight: 700 });
  });

  test('the cursor stays still when the reader asks for less motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    await expect(page.locator('header a .cursor')).toBeVisible();
    expect(await animation(page, 'header a .cursor')).toBe('none');
  });

  test('the hero terminal lists gde, mvp and oss, with no writing line', async ({ page }) => {
    await page.goto('/');

    const terminal = page.locator('[data-terminal]');
    await expect(terminal.locator('dt')).toHaveText(['gde', 'mvp', 'oss']);
    await expect(terminal).toContainText('angular, web, web ai, cloud ai');
    await expect(terminal.locator('dd').nth(2)).toHaveText(
      /^angular, react, vue, webpack, typescript, ngx-skeleton-loader, feature-toggle-service/,
    );
    await expect(terminal).not.toContainText('writing');
  });
});
