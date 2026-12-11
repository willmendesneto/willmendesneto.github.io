import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const MISSING = '/nope/';

async function paintedPixels(page: Page): Promise<number> {
  return page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-testid="dev-null"]');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || canvas.width === 0) return 0;
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let painted = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i]! > 0) painted += 1;
    return painted;
  });
}

test.describe('404 tank, "Lost in /dev/null"', () => {
  test('keeps the heading and links readable, with the tank as decoration', async ({ page }) => {
    await page.goto(MISSING);

    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'All posts' })).toHaveAttribute('href', '/posts/');
    await expect(page.getByTestId('dev-null')).toHaveAttribute('aria-hidden', 'true');
  });

  test('on a phone the tank and its controls come first, above the text', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 768, 'phones only');
    await page.goto(MISSING);
    await expect(page.locator('[data-dev-null]')).toHaveAttribute('data-active', 'true');

    const tank = await page.getByTestId('dev-null').boundingBox();
    const heading = await page.getByRole('heading', { level: 1 }).boundingBox();
    const shake = await page.getByRole('button', { name: 'Shake' }).boundingBox();

    expect(tank!.y + tank!.height).toBeLessThanOrEqual(heading!.y);
    expect(shake!.y + shake!.height).toBeLessThanOrEqual(heading!.y);
    expect(shake!.y + shake!.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  });

  for (const width of [820, 1440]) {
    test(`on a ${width}px screen the text stays on top, over the tank`, async ({ page }) => {
      test.skip((page.viewportSize()?.width ?? 0) < 768, 'tablet and desktop');
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(MISSING);
      await expect(page.locator('[data-dev-null]')).toHaveAttribute('data-active', 'true');

      const tank = await page.getByTestId('dev-null').boundingBox();
      const heading = await page.getByRole('heading', { level: 1 }).boundingBox();
      const shake = await page.getByRole('button', { name: 'Shake' }).boundingBox();

      expect(tank!.y).toBeLessThan(heading!.y);
      expect(tank!.y + tank!.height).toBeGreaterThan(heading!.y + heading!.height);
      expect(shake!.y).toBeGreaterThan(heading!.y + heading!.height);
    });
  }

  test('the links over the tank still take the reader somewhere', async ({ page }) => {
    await page.goto(MISSING);

    await page.getByRole('link', { name: 'All posts' }).click();

    await expect(page).toHaveURL(/\/posts\/$/);
  });

  test('draws the water and the digits, and shows the controls', async ({ page }) => {
    await page.goto(MISSING);

    await expect(page.locator('[data-dev-null]')).toHaveAttribute('data-active', 'true');
    await expect(page.getByRole('button', { name: 'Shake' })).toBeVisible();
    await expect.poll(() => paintedPixels(page)).toBeGreaterThan(1000);
  });

  test('the Shake button makes waves and says so', async ({ page }) => {
    await page.goto(MISSING);
    const tank = page.locator('[data-dev-null]');
    // The status line changes only on a push, so it proves the click made the waves, without
    // waiting for the welcome wave to settle (slow on CI WebKit).
    await expect(tank).toHaveAttribute('data-active', 'true');
    await expect(tank.getByRole('status')).not.toHaveText('Making waves in /dev/null.');

    await page.getByRole('button', { name: 'Shake' }).click();

    await expect(tank.getByRole('status')).toHaveText('Making waves in /dev/null.');
    await expect(tank).toHaveAttribute('data-state', 'moving');
  });

  test('dragging across the water sloshes it', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 768, 'mouse drag on desktop');
    await page.goto(MISSING);
    const tank = page.locator('[data-dev-null]');
    await expect(tank).toHaveAttribute('data-active', 'true');
    await expect(tank.getByRole('status')).not.toHaveText('Making waves in /dev/null.');
    const box = await page.getByTestId('dev-null').boundingBox();
    expect(box).not.toBeNull();
    const y = box!.y + box!.height - 60;

    await page.mouse.move(box!.x + 200, y);
    await page.mouse.down();
    for (let i = 1; i <= 10; i += 1) await page.mouse.move(box!.x + 200 + i * 40, y);
    await page.mouse.up();

    await expect(tank.getByRole('status')).toHaveText('Making waves in /dev/null.');
    await expect(tank).toHaveAttribute('data-state', 'moving');
  });

  test('a phone shake (devicemotion) makes waves', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'desktop Safari has no DeviceMotionEvent constructor');
    await page.goto(MISSING);
    const tank = page.locator('[data-dev-null]');
    await expect(tank).toHaveAttribute('data-active', 'true');
    await expect(tank.getByRole('status')).not.toHaveText('Making waves in /dev/null.');

    // A real phone sends motion events continuously; under a loaded CI runner one may land early.
    await expect(async () => {
      await page.evaluate(() =>
        window.dispatchEvent(
          new DeviceMotionEvent('devicemotion', { acceleration: { x: 20, y: 0, z: 0 } }),
        ),
      );
      await expect(tank.getByRole('status')).toHaveText('Making waves in /dev/null.', {
        timeout: 500,
      });
    }).toPass({ timeout: 5_000 });
    await expect(tank).toHaveAttribute('data-state', 'moving');
  });

  test('asks for motion access only on a tap of Shake, and works when it is refused', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      // iOS Safari's permission API, refused: the boundary the page must survive.
      const motion = window.DeviceMotionEvent as unknown as Record<string, unknown>;
      (window as unknown as { motionAsks: number }).motionAsks = 0;
      motion.requestPermission = () => {
        (window as unknown as { motionAsks: number }).motionAsks += 1;
        return Promise.reject(new Error('denied'));
      };
    });
    await page.goto(MISSING);
    const tank = page.locator('[data-dev-null]');
    await expect(tank).toHaveAttribute('data-active', 'true');
    const asks = () =>
      page.evaluate(() => (window as unknown as { motionAsks: number }).motionAsks);
    expect(await asks()).toBe(0);

    await page.getByRole('button', { name: 'Shake' }).click();

    expect(await asks()).toBe(1);
    await expect(tank.getByRole('status')).toHaveText('Making waves in /dev/null.');
  });

  test('tells touch readers to shake the phone', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 768, 'touch screens');
    await page.goto(MISSING);

    await expect(page.locator('[data-dev-null]').getByRole('status')).toHaveText(
      'Shake your phone, or tap Shake.',
    );
  });

  test('Freeze stops the process, and shaking breaks the ice', async ({ page }) => {
    await page.goto(MISSING);
    const tank = page.locator('[data-dev-null]');
    const freeze = page.getByRole('button', { name: 'Freeze' });
    await expect(tank).toHaveAttribute('data-active', 'true');

    await freeze.click();

    await expect(freeze).toHaveAttribute('aria-pressed', 'true');
    await expect(tank.getByRole('status')).toHaveText(
      'SIGSTOP: process frozen. Shake to break the ice.',
    );
    await expect(tank).toHaveAttribute('data-state', 'frozen');

    const shake = page.getByRole('button', { name: 'Shake' });
    await shake.click();
    await expect(tank.getByRole('status')).toHaveText('The ice is cracking.');
    await shake.click();
    await shake.click();

    await expect(tank.getByRole('status')).toHaveText('SIGCONT: the ice broke.', {
      timeout: 10_000,
    });
    await expect(freeze).toHaveAttribute('aria-pressed', 'false');
    await expect(tank).toHaveAttribute('data-state', 'moving');
  });

  test('pressing Freeze again lets the water run', async ({ page }) => {
    await page.goto(MISSING);
    const tank = page.locator('[data-dev-null]');
    const freeze = page.getByRole('button', { name: 'Freeze' });
    await expect(tank).toHaveAttribute('data-active', 'true');
    await freeze.click();

    await freeze.click();

    await expect(freeze).toHaveAttribute('aria-pressed', 'false');
    await expect(tank.getByRole('status')).toHaveText('SIGCONT: the water runs again.');
  });

  test('with reduced motion: one still frame and no controls', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();

    await page.goto(MISSING);

    await expect.poll(() => paintedPixels(page)).toBeGreaterThan(1000);
    await expect(page.locator('[data-dev-null]')).not.toHaveAttribute('data-active', 'true');
    await expect(page.getByRole('button', { name: 'Shake' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Freeze' })).toBeHidden();
    await context.close();
  });

  test('loads with no CSP violation or script error', async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' && !/status of 404/.test(message.text()))
        problems.push(message.text());
    });
    page.on('pageerror', (error) => problems.push(error.message));

    await page.goto(MISSING);
    await page.getByRole('button', { name: 'Shake' }).click();
    await page.waitForTimeout(500);

    expect(problems).toEqual([]);
  });

  for (const colorScheme of ['dark', 'light'] as const) {
    test(`passes axe in the ${colorScheme} theme, with the ice on`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(MISSING);
      await expect(page.locator('[data-dev-null]')).toHaveAttribute('data-active', 'true');
      await page.getByRole('button', { name: 'Freeze' }).click();

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();

      expect(results.violations.map((v) => `${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
    });
  }
});
