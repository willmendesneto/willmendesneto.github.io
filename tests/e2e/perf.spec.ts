import { expect, test, type Page } from '@playwright/test';

test.describe('performance and privacy budgets', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'CDP metrics are Chromium only');

  test('sends no request off the site origin on first load', async ({ page, baseURL }) => {
    const offOrigin: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.origin !== new URL(baseURL!).origin && url.protocol.startsWith('http'))
        offOrigin.push(url.href);
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    expect(offOrigin).toEqual([]);
  });

  test('sends no analytics request before consent on a post page', async ({ page }) => {
    const tracking: string[] = [];
    page.on('request', (request) => {
      if (/googletagmanager|google-analytics|doubleclick/.test(request.url()))
        tracking.push(request.url());
    });

    await page.goto('/posts/validating-dependencies-in-your-project-with-depcheck-package/');
    await page.waitForLoadState('networkidle');

    expect(tracking).toEqual([]);
  });

  for (const [name, path] of [
    ['the home page', '/'],
    ['the 404 page', '/nope/'],
  ] as const) {
    test(`ships under 30 KB of gzipped JavaScript on ${name}`, async ({ page }) => {
      const client = await page.context().newCDPSession(page);
      await client.send('Network.enable');
      let bytes = 0;
      const scripts = new Set<string>();
      client.on('Network.responseReceived', (event) => {
        if (event.type === 'Script') scripts.add(event.requestId);
      });
      client.on('Network.loadingFinished', (event) => {
        if (scripts.has(event.requestId)) bytes += event.encodedDataLength;
      });

      await page.goto(path);
      await page.waitForLoadState('networkidle');

      expect(bytes).toBeLessThan(30 * 1024);
    });
  }

  for (const [name, path] of [
    ['the home page', '/'],
    ['the 404 page', '/nope/'],
  ] as const) {
    test(`keeps layout shift on ${name} at or under 0.02, even on a slow CPU`, async ({ page }) => {
      await expectLowLayoutShift(page, path);
    });
  }
});

async function expectLowLayoutShift(page: Page, path: string): Promise<void> {
  // Lighthouse measures a phone (412px wide) on a slow CPU, where scripts run after first paint:
  // anything they reveal must not wrap the header and push the page down.
  await page.setViewportSize({ width: 412, height: 823 });
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.route('**/_astro/*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });
  await page.goto(path);
  const cls = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as {
            value: number;
            hadRecentInput: boolean;
          }[]) {
            if (!entry.hadRecentInput) total += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
        setTimeout(() => resolve(total), 1500);
      }),
  );

  expect(cls).toBeLessThanOrEqual(0.02);
}
