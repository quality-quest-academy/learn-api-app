import { expect, test } from '@playwright/test';

const api = process.env.API_BASE_URL || 'http://localhost:5000';

test('HTTP error training route shows the real 500 response without navigating away', async ({ page }) => {
  const responses: Array<{ method: string; pathname: string; status: number; body: unknown }> = [];
  page.on('response', async (response) => {
    if (new URL(response.url()).pathname === '/api/training/http/error') {
      responses.push({
        method: response.request().method(),
        pathname: new URL(response.url()).pathname,
        status: response.status(),
        body: await response.json(),
      });
    }
  });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/training/http/error');
  await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();
  await expect(page.getByText('500 Internal Server Error')).toBeVisible();
  await expect(page.getByText(/server couldn’t complete your request/i)).toBeVisible();
  expect(page.url()).toContain('/training/http/error');
  const card = page.getByRole('alert');
  expect((await card.boundingBox())?.width).toBeLessThanOrEqual(900);
  await page.setViewportSize({ width: 390, height: 844 });
  const mobileCard = await card.boundingBox();
  expect(mobileCard?.x).toBeGreaterThanOrEqual(0);
  expect((mobileCard?.x || 0) + (mobileCard?.width || 0)).toBeLessThanOrEqual(391);
  await expect.poll(() => responses).toEqual([{
    method: 'GET',
    pathname: '/api/training/http/error',
    status: 500,
    body: { message: 'Simulated server error' },
  }]);

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();
  await expect.poll(() => responses).toHaveLength(2);
  expect(responses.every((response) => response.method === 'GET' && response.status === 500)).toBe(true);
  expect(page.url()).toContain('/training/http/error');
  await page.getByRole('link', { name: 'Back to Home' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Welcome to Learn API App!' })).toBeVisible();

  const direct = await page.request.get(`${api}/api/training/http/error`);
  expect(direct.status()).toBe(500);
  expect(await direct.json()).toEqual({ message: 'Simulated server error' });
});

test('a 500 from another API endpoint replaces the current page with the shared error screen', async ({ page }) => {
  await page.route('**/api/products', (route) =>
    route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"Simulated server error"}' }),
  );
  await page.goto('/products');
  const responsePromise = page.waitForResponse((response) =>
    new URL(response.url()).pathname === '/api/products' && response.status() === 500,
  );
  await page.getByRole('button', { name: 'Show All' }).click();
  const response = await responsePromise;
  expect(response.request().method()).toBe('GET');
  await expect(page.getByText('500 Internal Server Error')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to Home' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Products' })).toHaveCount(0);
});

test('training route announces loading and does not confirm an unexpected response', async ({ page }) => {
  await page.route('**/api/training/http/error', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    await route.fulfill({ status: 503, contentType: 'application/json', body: '{"message":"Unavailable"}' });
  });
  await page.goto('/training/http/error');
  await expect(page.getByRole('status')).toContainText('Loading training simulation');
  await expect(page.getByRole('heading', { name: 'Training request could not be verified' })).toBeVisible();
  await expect(page.getByText('500 Internal Server Error')).toHaveCount(0);
});

test('training route does not confirm a network failure as HTTP 500', async ({ page }) => {
  await page.route('**/api/training/http/error', (route) => route.abort());
  await page.goto('/training/http/error');
  await expect(page.getByRole('heading', { name: 'Training request could not be verified' })).toBeVisible();
  await expect(page.getByText('500 Internal Server Error')).toHaveCount(0);
});
