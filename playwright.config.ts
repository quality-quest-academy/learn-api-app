import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // These specs share a mutable backend, so keep writes from overlapping.
  workers: 1,
  reporter: 'list',
  outputDir: 'playwright-results',
  use: {
    baseURL: process.env.BASE_URL || 'https://app.qualityquest.academy',
    browserName: 'chromium',
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },
});
