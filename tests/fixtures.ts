import { expect, test as base, type APIResponse, type Page, type Response } from '@playwright/test';

const trainingUrl = 'http://127.0.0.1:5001';
type Resource = 'users' | 'roles';
type Writes = {
  track: (resource: Resource, response: APIResponse | Response) => Promise<number>;
  expectRejected: (resource: Resource, response: APIResponse | Response) => Promise<void>;
  removed: (resource: Resource, id: number) => void;
};

export function waitForApi(page: Page, method: string, path: string) {
  return page.waitForResponse(response =>
    response.request().method() === method && response.url() === trainingUrl + path);
}

export const test = base.extend<{ writes: Writes }>({
  baseURL: trainingUrl,
  writes: async ({ request }, use) => {
    const pending = new Set<string>();
    async function track(resource: Resource, response: APIResponse | Response) {
      expect(response.status()).toBe(201);
      const { id } = await response.json();
      expect(Number.isSafeInteger(id) && id > 1).toBe(true);
      pending.add(`/api/${resource}/${id}`);
      return id;
    }

    try {
      await use({
        track,
        async expectRejected(resource, response) {
          if (response.status() === 201) await track(resource, response);
          expect(response.status()).toBe(400);
        },
        removed(resource, id) {
          pending.delete(`/api/${resource}/${id}`);
        },
      });
    } finally {
      for (const path of pending) {
        const deletion = await request.delete(path);
        expect([200, 204, 404]).toContain(deletion.status());
      }
    }
  },
});

export { expect } from '@playwright/test';
