import { expect, test } from '@playwright/test';

const frontend = process.env.BASE_URL || 'http://localhost:5173';
const api = process.env.API_BASE_URL || 'http://localhost:5000';

test('product API filters, details, errors, and recovery', async ({ request }) => {
  const allResponse = await request.get(`${api}/api/products`);
  expect(allResponse.status()).toBe(200);
  expect(allResponse.headers()['content-type']).toContain('application/json');
  const all = await allResponse.json();
  expect(all).toHaveLength(10);
  expect(all.slice(0, 3)).toEqual([
    { id: 1, title: 'Mysz przewodowa', price: 59 },
    { id: 2, title: 'Mysz bezprzewodowa', price: 99 },
    { id: 3, title: 'Klawiatura', price: 79 },
  ]);
  expect(all.map((product: { id: number }) => product.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

  for (const [query, ids] of [
    ['name=mysz&price_to=80', [1]],
    ['name=MYSZ', [1, 2]],
    ['name=przew', [1, 2]],
    ['price_to=80', [1, 3]],
    ['name=mysz&price_to=98', [1]],
    ['name=mysz&price_to=99', [1, 2]],
    ['name=mysz&price_to=120', [1, 2]],
  ] as const) {
    const response = await request.get(`${api}/api/products?${query}`);
    expect(response.status()).toBe(200);
    expect((await response.json()).map((item: { id: number }) => item.id)).toEqual(ids);
  }

  const badPrice = await request.get(`${api}/api/products?name=mysz&price_to=abc`);
  expect(badPrice.status()).toBe(400);
  expect(await badPrice.json()).toEqual({ message: 'price_to must be a number' });

  for (const product of [
    { id: 1, title: 'Mysz przewodowa', price: 59, tags: ['mysz', 'USB'], brand: { name: 'Koral' } },
    { id: 2, title: 'Mysz bezprzewodowa', price: 99, tags: ['mysz', 'Bluetooth', 'biuro'], brand: { name: 'Fala' } },
    { id: 3, title: 'Klawiatura', price: 79, tags: ['klawiatura', 'USB'], brand: { name: 'Koral' } },
    { id: 10, title: 'Hub USB', price: 139, tags: ['hub', 'USB'], brand: { name: 'Koral' } },
  ]) {
    const response = await request.get(`${api}/api/products/${product.id}`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    expect(await response.json()).toEqual(product);
  }

  const missing = await request.get(`${api}/api/products/999999999`);
  expect(missing.status()).toBe(404);
  expect(await missing.json()).toEqual({ message: 'Product not found' });
  const simulatedError = await request.get(`${api}/api/training/http/error`);
  expect(simulatedError.status()).toBe(500);
  expect(await simulatedError.json()).toEqual({ message: 'Simulated server error' });
  expect((await request.get(`${api}/api/products/1`)).status()).toBe(200);
});

test('catalog puzzle changes only the outgoing filter and shows API results', async ({ page }) => {
  await page.goto('/products');
  await page.getByLabel('Search phrase').fill('mysz');
  await page.getByLabel('Price up to (PLN)').fill('80');
  await page.getByLabel('Mode').selectOption({ label: 'Puzzle' });

  const puzzleResponse = page.waitForResponse((response) =>
    response.url().includes('price_to=120') && response.status() === 200,
  );
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  const response = await puzzleResponse;
  expect(response.url()).toContain('name=mysz');
  const results = page.getByRole('region', { name: 'Product results' });
  await expect(results.getByRole('link', { name: /Mysz przewodowa/ })).toBeVisible();
  await expect(results.getByRole('link', { name: /Mysz bezprzewodowa/ })).toBeVisible();
  await expect(page.getByLabel('Price up to (PLN)')).toHaveValue('80');

  const repeatedSearch = page.waitForResponse((response) =>
    response.url().includes('price_to=120') && response.status() === 200,
  );
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await repeatedSearch;

  await page.getByLabel('Mode').selectOption({ label: 'Normal' });
  const regularResponse = page.waitForResponse((res) =>
    res.url().includes('price_to=80') && res.status() === 200,
  );
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await regularResponse;
  await expect(results.getByRole('link', { name: /Mysz przewodowa/ })).toBeVisible();
  await expect(results.getByRole('link', { name: /Mysz bezprzewodowa/ })).toHaveCount(0);

  await page.getByLabel('Mode').selectOption({ label: 'Puzzle' });
  await page.reload();
  await expect(page.getByLabel('Mode')).toHaveValue('Normal');
  await page.getByLabel('Mode').selectOption({ label: 'Normal' });
  await page.getByLabel('Search phrase').fill('');
  await page.getByLabel('Price up to (PLN)').fill('');
  const allProductsResponse = page.waitForResponse((response) =>
    response.url().endsWith('/api/products') && response.status() === 200,
  );
  await page.getByRole('button', { name: 'Show All' }).click();
  expect((await allProductsResponse).url()).toBe(`${api}/api/products`);
  await expect(results.getByRole('link')).toHaveCount(10);
  await expect(results.getByRole('link', { name: /Hub USB/ })).toHaveAttribute('href', '/products/10');
  await expect(results.getByRole('link', { name: /Mysz przewodowa/ })).toBeVisible();
  await expect(results.getByRole('link', { name: /Mysz bezprzewodowa/ })).toBeVisible();
  await expect(results.getByRole('link', { name: /Klawiatura/ })).toBeVisible();
  await expect(results.getByRole('link', { name: /Mysz przewodowa/ })).toHaveAttribute('href', '/products/1');
  await expect(results.getByRole('link', { name: /Mysz bezprzewodowa/ })).toHaveAttribute('href', '/products/2');
  await expect(results.getByRole('link', { name: /Klawiatura/ })).toHaveAttribute('href', '/products/3');

  for (const scenario of [
    { mode: 'Puzzle', price: '98', ids: ['1'] },
    { mode: 'Normal', price: '99', ids: ['1', '2'] },
    { mode: 'Normal', price: '120', ids: ['1', '2'] },
  ]) {
    await page.getByLabel('Search phrase').fill('mysz');
    await page.getByLabel('Price up to (PLN)').fill(scenario.price);
    await page.getByLabel('Mode').selectOption({ label: scenario.mode });
    const sentPrice = scenario.mode === 'Puzzle' && scenario.price === '80' ? '120' : scenario.price;
    const matchingResponse = page.waitForResponse((res) =>
      res.url().includes(`price_to=${sentPrice}`) && res.status() === 200,
    );
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await matchingResponse;
    await expect(results.getByRole('link')).toHaveCount(scenario.ids.length);
    for (const id of scenario.ids) {
      await expect(results.getByRole('link', { name: id === '1' ? /Mysz przewodowa/ : /Mysz bezprzewodowa/ })).toBeVisible();
    }
  }
});

test('product-of-the-day redirects to product 2 and fetches its API data', async ({ page, request }) => {
  const redirect = await request.get(`${frontend}/product-of-the-day`, { maxRedirects: 0 });
  expect(redirect.status()).toBe(302);
  expect(redirect.headers().location).toBe('/products/2');

  await page.goto('/products');
  const productApi = page.waitForResponse((response) =>
    response.url().endsWith('/api/products/2') && response.status() === 200,
  );
  const detailUrl = page.waitForURL('**/products/2');
  await page.getByRole('link', { name: /Product of the Day/ }).click();
  await Promise.all([detailUrl, productApi]);
  await expect(page.getByRole('heading', { name: 'Mysz bezprzewodowa' })).toBeVisible();
});

test('product details, title counter, and OpenAPI are available locally', async ({ page, request }) => {
  const productDocument = await request.get(`${frontend}/products/2`);
  expect(productDocument.status()).toBe(200);
  expect(productDocument.headers()['content-type']).toContain('text/html');

  const specResponse = await request.get(`${api}/openapi.json`);
  expect(specResponse.status()).toBe(200);
  const spec = await specResponse.json();
  expect(spec.paths['/api/products'].get.parameters.map((parameter: { name: string }) => parameter.name))
    .toEqual(['name', 'price_to']);
  expect(spec.components.schemas.Product.required).toEqual(['id', 'title', 'price', 'tags', 'brand']);
  expect(spec.components.schemas.Product.properties.brand.required).toEqual(['name']);
  expect(spec.components.schemas.Product.properties.title.maxLength).toBe(60);
  expect(spec.paths['/api/products/{id}'].get.parameters[0].schema.minimum).toBe(1);
  expect(spec.paths['/api/products/{id}'].get.responses['200'].content['application/json'].schema.$ref)
    .toBe('#/components/schemas/Product');
  expect(spec.paths['/api/products/{id}'].get.responses['404'].description).toBe('Product not found');

  await page.goto('/products/2');
  await expect(page.getByRole('heading', { name: 'Mysz bezprzewodowa' })).toBeVisible();
  const detailImage = page.getByRole('img', { name: 'Mysz bezprzewodowa', exact: true });
  await expect.poll(() => detailImage.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await expect(page.getByText('99 zł')).toBeVisible();
  await expect(page.getByText('Brand: Fala')).toBeVisible();
  await expect(page.getByRole('list', { name: 'Tags' }).getByRole('listitem')).toHaveText([
    'mysz',
    'Bluetooth',
    'biuro',
  ]);
  for (const [id, title] of [[1, 'Mysz przewodowa'], [3, 'Klawiatura'], [10, 'Hub USB']] as const) {
    await page.goto(`/products/${id}`);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  }
  await page.goto('/products/2');
  const practice = page.getByLabel('Practice: title length');
  const count = page.locator('output');
  for (const length of [0, 1, 59, 60, 61]) {
    await practice.fill('x'.repeat(length));
    await expect(count).toHaveText(String(length));
  }
  await practice.fill(' a ');
  await expect(count).toHaveText('3');
  await practice.clear();
  await expect(count).toHaveText('0');

  await page.goto(`${api}/docs`);
  await expect(page).toHaveTitle('Swagger UI');
  await expect(page.getByRole('link', { name: '/api/products/{id}' })).toBeVisible();
  await page.getByRole('button', { name: /GET \/api\/products\/\{id\} Get a product by ID/ }).click();
  await page.getByRole('button', { name: 'Try it out' }).click();
  const productId = page.locator('input[placeholder="id"]');
  for (const [id, status, title] of [
    ['1', '200', 'Mysz przewodowa'],
    ['2', '200', 'Mysz bezprzewodowa'],
    ['999999999', '404', 'Product not found'],
  ]) {
    await productId.fill(id);
    await page.getByRole('button', { name: 'Execute' }).click();
    const responsePanel = page.locator('.responses-wrapper');
    await expect(page.getByRole('cell', { name: status, exact: true }).first()).toBeVisible();
    await expect(responsePanel).toContainText(title);
  }
});

test('all local product thumbnails load on desktop and mobile', async ({ page, request }) => {
  for (let id = 1; id <= 10; id += 1) {
    const response = await request.get(`${frontend}/products/product-${id}.png`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  }

  const thirdPartyRequests: string[] = [];
  page.on('request', (requestEvent) => {
    if (requestEvent.resourceType() === 'image' && !requestEvent.url().startsWith(frontend)) {
      thirdPartyRequests.push(requestEvent.url());
    }
  });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/products');
  await page.getByRole('button', { name: 'Show All', exact: true }).click();
  const results = page.getByRole('region', { name: 'Product results' });
  const firstProduct = results.getByRole('link', { name: /Mysz przewodowa/ });
  const catalogImage = firstProduct.getByRole('img', { name: 'Mysz przewodowa' });
  await expect.poll(() => catalogImage.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  const firstBox = await firstProduct.boundingBox();
  expect(firstBox?.width).toBeGreaterThan(0);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileBox = await firstProduct.boundingBox();
  expect(mobileBox?.x).toBeGreaterThanOrEqual(0);
  expect((mobileBox?.x || 0) + (mobileBox?.width || 0)).toBeLessThanOrEqual(391);
  expect(thirdPartyRequests).toEqual([]);
});
