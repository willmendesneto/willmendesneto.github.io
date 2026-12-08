import { expect, test } from '@playwright/test';

async function paintedPixels(page: import('@playwright/test').Page): Promise<number> {
  return page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="aurora-trail"]');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || canvas.width === 0) return 0;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let painted = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0) painted += 1;
    return painted;
  });
}

test.describe('aurora trail background', () => {
  test('is a decorative fixed canvas behind the content', async ({ page }) => {
    await page.goto('/');
    const canvas = page.getByTestId('aurora-trail');
    await expect(canvas).toHaveAttribute('aria-hidden', 'true');
    await expect(canvas).toHaveCSS('position', 'fixed');
    await expect(canvas).toHaveCSS('pointer-events', 'none');
    await expect(canvas).toHaveCSS('z-index', '-1');
  });

  test('paints a trail on desktop when the mouse moves, then fades', async ({
    page,
    browserName,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 768, 'desktop only');
    // Headless WebKit on the CI runner reports its pointer media and frame timing unreliably;
    // the drawing is the same canvas code, covered here on Chromium.
    test.skip(browserName === 'webkit', 'covered on Chromium');
    await page.goto('/');
    const canvas = page.getByTestId('aurora-trail');
    await expect(canvas).toHaveAttribute('data-active', 'true');
    await expect.poll(() => paintedPixels(page)).toBe(0);
    await page.mouse.move(200, 300);
    for (let i = 1; i <= 15; i += 1) await page.mouse.move(200 + i * 30, 300 + i * 8);
    await expect.poll(() => paintedPixels(page)).toBeGreaterThan(1000);
    await expect.poll(() => paintedPixels(page), { timeout: 10_000 }).toBe(0);
  });

  test('stays off on touch screens', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 768, 'mobile only');
    await page.goto('/');
    await expect(page.getByTestId('aurora-trail')).not.toHaveAttribute('data-active', 'true');
  });

  test('stays off with reduced motion', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByTestId('aurora-trail')).not.toHaveAttribute('data-active', 'true');
    await page.mouse.move(200, 300);
    await page.mouse.move(500, 400);
    expect(await paintedPixels(page)).toBe(0);
    await context.close();
  });
});

test('only the home page has the trail', async ({ page }) => {
  await page.goto('/posts/');
  await expect(page.getByTestId('aurora-trail')).toHaveCount(0);
});
