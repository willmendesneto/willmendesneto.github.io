import { defineConfig, devices } from '@playwright/test';

// Never 4321: an ad-hoc dev or preview server on that port would be reused silently.
const port = Number(process.env.E2E_PORT ?? 4400);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    {
      name: 'chromium-desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile-chrome',
      testIgnore: /urls\.spec\.ts$/,
      use: { ...devices['Pixel 7'], viewport: { width: 375, height: 812 } },
    },
    {
      name: 'webkit',
      testIgnore: /urls\.spec\.ts$/,
      use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } },
    },
  ],
  // scripts/serve-dist.mjs mimics GitHub Pages (index.html per directory, 404.html with status 404).
  webServer: {
    command: 'npm run build && node scripts/serve-dist.mjs',
    env: { PORT: String(port) },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 300_000,
  },
});
