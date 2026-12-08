// Runs Lighthouse CI (lighthouserc.json) against a fresh build in dist/, with Playwright's bundled
// Chromium through CHROME_PATH. lhci serves dist/ itself on a random port and closes it when done.
// Chrome keeps its sandbox locally; only on CI runners (CI set) is --no-sandbox added.
import { spawnSync } from 'node:child_process';
import { chromium } from '@playwright/test';

const chromePath = process.env.CHROME_PATH || chromium.executablePath();

function run(command, args, env = {}) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    env: { ...process.env, ...env },
    shell: process.platform === 'win32',
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run('npm', ['run', 'build']);
run('npx', ['--no-install', 'lhci', 'autorun', '--config=lighthouserc.json'], {
  CHROME_PATH: chromePath,
  ...(process.env.CI ? { LHCI_COLLECT__SETTINGS__CHROME_FLAGS: '--no-sandbox' } : {}),
});
