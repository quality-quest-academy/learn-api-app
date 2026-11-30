import { test as base, type APIRequestContext } from '@playwright/test';

export const test = base.extend<{ api: APIRequestContext }>({
  api: async ({ playwright, baseURL }, use) => {
    const api = await playwright.request.newContext({
      baseURL: process.env.API_BASE_URL || baseURL,
    });

    try {
      await use(api);
    } finally {
      await api.dispose();
    }
  },
});

export { expect } from '@playwright/test';
