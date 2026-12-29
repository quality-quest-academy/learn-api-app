import { randomUUID } from 'node:crypto';
import { expect, test } from '../fixtures';

test('intentional_training_bug_L09A_role API: a non-blank title is required, but three spaces persist on each attempt', async ({ request, writes }) => {
  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await request.post('/api/roles', {
      headers: { 'Content-Type': 'application/json' },
      data: '{"title":"   "}',
    });
    const id = await writes.track('roles', response);
    const expected = { id, title: '\u0020\u0020\u0020' };
    expect(await response.json()).toEqual(expected);
    const list = await request.get('/api/roles');
    expect(list.status()).toBe(200);
    expect(await list.json()).toContainEqual(expected);

    const assignment = await request.post('/api/users', {
      data: { name: `L9A ${randomUUID()}`, role: expected.title },
    });
    await writes.expectRejected('users', assignment);

    const deleted = await request.delete(`/api/roles/${id}`);
    expect(deleted.status()).toBe(200);
    expect((await deleted.json()).role).toEqual(expected);
    const after = await request.get('/api/roles');
    expect(after.status()).toBe(200);
    expect(await after.json()).not.toContainEqual(expect.objectContaining({ id }));
    writes.removed('roles', id);
  }
});

test('Roles API: required string title, whitespace boundaries and a regular role without privileges', async ({ request, writes }) => {
  const before = await request.get('/api/roles');
  expect(before.status()).toBe(200);
  for (const data of [{}, ...['', ' ', '  ', '    ', '\t  ', '\u00a0  ', null, 123, ['   ']].map(title => ({ title }))]) {
    const response = await request.post('/api/roles', { data });
    await writes.expectRejected('roles', response);
    expect(await response.json()).toEqual({ error: 'Missing required fields: title is required' });
  }
  const title = `Tester ${randomUUID()}`;
  const response = await request.post('/api/roles', { data: { title, permissions: ['admin'] } });
  const id = await writes.track('roles', response);
  expect(await response.json()).toEqual({ id, title });
  const list = await request.get('/api/roles');
  expect(list.status()).toBe(200);
  expect(await list.json()).toEqual([...await before.json(), { id, title }]);
});
