import { expect, test } from '@playwright/test';

test.describe('content security policy', () => {
  for (const path of [
    '/',
    '/posts/',
    '/posts/validating-dependencies-in-your-project-with-depcheck-package/',
    '/contact/',
  ]) {
    test(`${path} loads with no CSP violation`, async ({ page }) => {
      const violations: string[] = [];
      page.on('console', (message) => {
        if (/Content Security Policy|Refused to/i.test(message.text()))
          violations.push(message.text());
      });

      await page.goto(path);
      await page.waitForLoadState('networkidle');

      expect(violations).toEqual([]);
    });
  }

  test('the policy is the first element of <head>', async ({ page }) => {
    await page.goto('/');

    const first = await page.evaluate(() => document.head.firstElementChild?.outerHTML ?? '');
    expect(first).toMatch(/<meta charset/);
    const second = await page.evaluate(() => document.head.children[1]?.getAttribute('http-equiv'));
    expect(second).toBe('Content-Security-Policy');
  });
});
