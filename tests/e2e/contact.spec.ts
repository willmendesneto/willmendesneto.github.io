import { expect, test } from '@playwright/test';

test.describe('contact form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/contact/');
  });

  test('posts to Formspree', async ({ page }) => {
    await expect(page.locator('form[data-contact-form]')).toHaveAttribute(
      'action',
      'https://formspree.io/f/mjyrknrn',
    );
  });

  test('shows errors and focuses the first invalid field', async ({ page }) => {
    await page.getByRole('button', { name: 'Send message' }).click();

    await expect(page.getByText('Enter your email.')).toBeVisible();
    await expect(page.getByLabel('Your email *')).toBeFocused();
  });

  test('shows success after Formspree accepts', async ({ page }) => {
    await page.route('https://formspree.io/**', (route) =>
      route.fulfill({ status: 200, json: { ok: true } }),
    );

    await page.getByLabel('Your email *').fill('me@example.com');
    await page.getByLabel('Your message *').fill('Hello!');
    await page.getByRole('button', { name: 'Send message' }).click();

    await expect(page.getByRole('status')).toContainText('Thanks!');
  });

  test('keeps the values when sending fails', async ({ page }) => {
    await page.route('https://formspree.io/**', (route) =>
      route.fulfill({ status: 500, body: 'error' }),
    );

    await page.getByLabel('Your email *').fill('me@example.com');
    await page.getByLabel('Your message *').fill('Hello!');
    await page.getByRole('button', { name: 'Send message' }).click();

    await expect(page.getByRole('status')).toContainText('not sent');
    await expect(page.getByLabel('Your message *')).toHaveValue('Hello!');
  });

  test('keeps the values and gives focus back to the button when the network fails', async ({
    page,
  }) => {
    await page.route('https://formspree.io/**', (route) => route.abort('failed'));

    await page.getByLabel('Your email *').fill('me@example.com');
    await page.getByLabel('Your message *').fill('Hello!');
    await page.getByRole('button', { name: 'Send message' }).click();

    await expect(page.getByRole('status')).toContainText('not sent');
    await expect(page.getByLabel('Your email *')).toHaveValue('me@example.com');
    await expect(page.getByRole('button', { name: 'Send message' })).toBeEnabled();
    await expect(page.getByRole('button', { name: 'Send message' })).toBeFocused();
  });
});
