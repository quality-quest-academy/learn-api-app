import { test, expect } from '@playwright/test';
import { productSearchParams } from '../../frontend/src/productSearch';

const params = (name: string, price: string) => Object.fromEntries(productSearchParams(name, price));

test('intentional_training_bug_L08_price: numeric 81 should stay 81 but becomes 18', () => {
  for (const value of ['81', '81.00', '081']) {
    expect(params('mysz', value)).toEqual({ name: 'mysz', price_to: '18' });
  }
});

test('intentional_training_bug_L08_phrase: exact klawiatura should be sent but is omitted independently of price', () => {
  expect(params('klawiatura', '')).toEqual({});
  expect(params('klawiatura', '80')).toEqual({ price_to: '80' });
  expect(params('klawiatura', '81')).toEqual({ price_to: '18' });
});

test('empty filters are omitted and partial matches, case and ordinary numbers are preserved', () => {
  expect(params('', '')).toEqual({});
  for (const name of ['klaw', 'Klawiatura', 'moja klawiatura USB', 'klawiatura ']) {
    expect(params(name, '')).toEqual({ name });
  }
  for (const price_to of ['0', '80', '82', '181', '81.1']) {
    expect(params('', price_to)).toEqual({ price_to });
  }
});
