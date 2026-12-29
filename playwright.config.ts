import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // These specs share a mutable backend, so keep writes from overlapping.
  workers: 1,
  reporter: 'list',
  outputDir: 'playwright-results',
  webServer: [
    {
      command: 'node backend/server.js',
      url: 'http://localhost:5000',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    // All write tests use their own loopback process and a fresh in-memory store.
    {
      command: 'node backend/server.js --qualityquest',
      env: { PORT: '5001' },
      url: 'http://127.0.0.1:5001',
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:5000',
    browserName: 'chromium',
    headless: true,
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },
});
