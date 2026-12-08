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
