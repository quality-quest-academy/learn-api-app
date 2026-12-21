import { expect, test } from '@playwright/test';

const frontend = process.env.BASE_URL || 'http://localhost:5173';
const api = process.env.API_BASE_URL || 'http://localhost:5000';

test('product API filters, details, errors, and recovery', async ({ request }) => {
  const allResponse = await request.get(`${api}/api/products`);
  expect(allResponse.status()).toBe(200);
  expect(allResponse.headers()['content-type']).toContain('application/json');
  const all = await allResponse.json();
  expect(all).toEqual([
    { id: 12, title: 'Mysz przewodowa', price: 59 },
    { id: 13, title: 'Mysz bezprzewodowa', price: 99 },
    { id: 14, title: 'Klawiatura', price: 79 },
  ]);

  for (const [query, ids] of [
    ['string=mysz&price_to=80', [12]],
    ['string=MYSZ', [12, 13]],
    ['string=przew', [12, 13]],
    ['price_to=80', [12, 14]],
    ['string=mysz&price_to=98', [12]],
    ['string=mysz&price_to=99', [12, 13]],
    ['string=mysz&price_to=120', [12, 13]],
  ] as const) {
    const response = await request.get(`${api}/api/products?${query}`);
    expect(response.status()).toBe(200);
    expect((await response.json()).map((item: { id: number }) => item.id)).toEqual(ids);
  }

  const badPrice = await request.get(`${api}/api/products?string=mysz&price_to=abc`);
  expect(badPrice.status()).toBe(400);
  expect(await badPrice.json()).toEqual({ message: 'price_to musi być liczbą' });

  for (const product of [
    { id: 12, title: 'Mysz przewodowa', price: 59, tags: ['mysz', 'USB'], brand: { name: 'Koral' } },
    { id: 13, title: 'Mysz bezprzewodowa', price: 99, tags: ['mysz', 'Bluetooth', 'biuro'], brand: { name: 'Fala' } },
    { id: 14, title: 'Klawiatura', price: 79, tags: ['klawiatura', 'USB'], brand: { name: 'Koral' } },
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
  expect((await request.get(`${api}/api/products/12`)).status()).toBe(200);
});

test('catalog puzzle changes only the outgoing filter and shows API results', async ({ page }) => {
  await page.goto('/products');
  await page.getByLabel('Szukana fraza').fill('mysz');
  await page.getByLabel('Cena do (zł)').fill('80');
  await page.getByLabel('Tryb').selectOption({ label: 'Zagadka' });

  const puzzleResponse = page.waitForResponse((response) =>
    response.url().includes('price_to=120') && response.status() === 200,
  );
  await page.getByRole('button', { name: 'Szukaj', exact: true }).click();
  const response = await puzzleResponse;
  expect(response.url()).toContain('string=mysz');
  const results = page.getByRole('region', { name: 'Wyniki produktów' });
  await expect(results.getByRole('link', { name: /Mysz przewodowa/ })).toBeVisible();
  await expect(results.getByRole('link', { name: /Mysz bezprzewodowa/ })).toBeVisible();
  await expect(page.getByLabel('Cena do (zł)')).toHaveValue('80');

  const repeatedSearch = page.waitForResponse((response) =>
    response.url().includes('price_to=120') && response.status() === 200,
  );
  await page.getByRole('button', { name: 'Szukaj', exact: true }).click();
  await repeatedSearch;

  await page.getByLabel('Tryb').selectOption({ label: 'Zwykły' });
  const regularResponse = page.waitForResponse((res) =>
    res.url().includes('price_to=80') && res.status() === 200,
  );
  await page.getByRole('button', { name: 'Szukaj', exact: true }).click();
  await regularResponse;
  await expect(results.getByRole('link', { name: /Mysz przewodowa/ })).toBeVisible();
  await expect(results.getByRole('link', { name: /Mysz bezprzewodowa/ })).toHaveCount(0);

  await page.getByLabel('Tryb').selectOption({ label: 'Zagadka' });
  await page.reload();
  await expect(page.getByLabel('Tryb')).toHaveValue('Zwykły');
  await page.getByLabel('Tryb').selectOption({ label: 'Zwykły' });
  await page.getByLabel('Szukana fraza').fill('');
  await page.getByLabel('Cena do (zł)').fill('');
  const allProductsResponse = page.waitForResponse((response) =>
    response.url().endsWith('/api/products') && response.status() === 200,
  );
  await page.getByRole('button', { name: 'Pokaż wszystkie' }).click();
  expect((await allProductsResponse).url()).toBe('http://localhost:5000/api/products');
  await expect(results.getByRole('link', { name: /Mysz przewodowa/ })).toBeVisible();
  await expect(results.getByRole('link', { name: /Mysz bezprzewodowa/ })).toBeVisible();
  await expect(results.getByRole('link', { name: /Klawiatura/ })).toBeVisible();
  await expect(results.getByRole('link', { name: /Mysz przewodowa/ })).toHaveAttribute('href', '/products/12');
  await expect(results.getByRole('link', { name: /Mysz bezprzewodowa/ })).toHaveAttribute('href', '/products/13');
  await expect(results.getByRole('link', { name: /Klawiatura/ })).toHaveAttribute('href', '/products/14');

  for (const scenario of [
    { mode: 'Zagadka', price: '98', ids: ['12'] },
    { mode: 'Zwykły', price: '99', ids: ['12', '13'] },
    { mode: 'Zwykły', price: '120', ids: ['12', '13'] },
  ]) {
    await page.getByLabel('Szukana fraza').fill('mysz');
    await page.getByLabel('Cena do (zł)').fill(scenario.price);
    await page.getByLabel('Tryb').selectOption({ label: scenario.mode });
    const sentPrice = scenario.mode === 'Zagadka' && scenario.price === '80' ? '120' : scenario.price;
    const matchingResponse = page.waitForResponse((res) =>
      res.url().includes(`price_to=${sentPrice}`) && res.status() === 200,
    );
    await page.getByRole('button', { name: 'Szukaj', exact: true }).click();
    await matchingResponse;
    await expect(results.getByRole('link')).toHaveCount(scenario.ids.length);
    for (const id of scenario.ids) {
      await expect(results.getByRole('link', { name: id === '12' ? /Mysz przewodowa/ : /Mysz bezprzewodowa/ })).toBeVisible();
    }
  }
});

test('product-of-the-day redirects to product 13 and fetches its API data', async ({ page, request }) => {
  const redirect = await request.get(`${frontend}/product-of-the-day`, { maxRedirects: 0 });
  expect(redirect.status()).toBe(302);
  expect(redirect.headers().location).toBe('/products/13');

  await page.goto('/products');
  const productApi = page.waitForResponse((response) =>
    response.url().endsWith('/api/products/13') && response.status() === 200,
  );
  const detailUrl = page.waitForURL('**/products/13');
  await page.getByRole('link', { name: /Produkt dnia/ }).click();
  await Promise.all([detailUrl, productApi]);
  await expect(page.getByRole('heading', { name: 'Mysz bezprzewodowa' })).toBeVisible();
});

test('product details, title counter, and OpenAPI are available locally', async ({ page, request }) => {
  const productDocument = await request.get(`${frontend}/products/13`);
  expect(productDocument.status()).toBe(200);
  expect(productDocument.headers()['content-type']).toContain('text/html');

  const specResponse = await request.get(`${api}/openapi.json`);
  expect(specResponse.status()).toBe(200);
  const spec = await specResponse.json();
  expect(spec.components.schemas.Product.required).toEqual(['id', 'title', 'price', 'tags', 'brand']);
  expect(spec.components.schemas.Product.properties.brand.required).toEqual(['name']);
  expect(spec.components.schemas.Product.properties.title.maxLength).toBe(60);
  expect(spec.paths['/api/products/{id}'].get.parameters[0].schema.minimum).toBe(1);
  expect(spec.paths['/api/products/{id}'].get.responses['200'].content['application/json'].schema.$ref)
    .toBe('#/components/schemas/Product');
  expect(spec.paths['/api/products/{id}'].get.responses['404'].description).toBe('Product not found');

  await page.goto('/products/13');
  await expect(page.getByRole('heading', { name: 'Mysz bezprzewodowa' })).toBeVisible();
  await expect(page.getByText('99 zł')).toBeVisible();
  await expect(page.getByText('Marka: Fala')).toBeVisible();
  await expect(page.getByRole('list', { name: 'Tagi' }).getByRole('listitem')).toHaveText([
    'mysz',
    'Bluetooth',
    'biuro',
  ]);
  for (const [id, title] of [[12, 'Mysz przewodowa'], [14, 'Klawiatura']] as const) {
    await page.goto(`/products/${id}`);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  }
  await page.goto('/products/13');
  const practice = page.getByLabel('Ćwiczenie: długość tytułu');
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
    ['12', '200', 'Mysz przewodowa'],
    ['13', '200', 'Mysz bezprzewodowa'],
    ['999999999', '404', 'Product not found'],
  ]) {
    await productId.fill(id);
    await page.getByRole('button', { name: 'Execute' }).click();
    const responsePanel = page.locator('.responses-wrapper');
    await expect(page.getByRole('cell', { name: status, exact: true }).first()).toBeVisible();
    await expect(responsePanel).toContainText(title);
  }
});
