import { randomUUID } from 'node:crypto';
import { expect, test } from '../fixtures';

test('Users API: 200 → 201 → 204 persists then removes exactly the created user', async ({ request, writes }) => {
  const list = await request.get('/api/users');
  expect(list.status()).toBe(200);
  const before = await list.json();
  const data = { name: `L9A ${randomUUID()}`, role: 'QA Analyst' };
  const created = await request.post('/api/users', { data });
  const id = await writes.track('users', created);
  expect(await created.json()).toEqual({ id, ...data });
  const stored = await request.get(`/api/user/${id}`);
  expect(stored.status()).toBe(200);
  expect(await stored.json()).toEqual({ id, ...data });
  const deleted = await request.delete(`/api/users/${id}`);
  expect(deleted.status()).toBe(204);
  expect(await deleted.body()).toHaveLength(0);
  expect((await request.get(`/api/user/${id}`)).status()).toBe(404);
  const after = await request.get('/api/users');
  expect(after.status()).toBe(200);
  expect(await after.json()).toEqual(before);
  writes.removed('users', id);
});
