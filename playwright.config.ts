import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';

process.env.PLAYWRIGHT_BROWSERS_PATH = resolve('.playwright-browsers');
const port = Number(process.env.E2E_PORT || 4173);
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  projects: [
    { name: '桌面 Chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'Pixel 7', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${port}${port === 4173 ? '' : ' --bypass-lock'}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: process.env.E2E_REUSE_SERVER === '1', timeout: 120_000,
  },
});
