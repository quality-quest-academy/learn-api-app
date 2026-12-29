import { randomUUID } from 'node:crypto';
import { expect, test, waitForApi } from '../fixtures';
import { usersLocators } from './locators';

test('Users UI: GET 200, POST 201, DELETE 204 with no body and persisted changes', async ({ page, request, writes }) => {
  const name = `Smoke user ${randomUUID()}`;
  const users = usersLocators(page);

  const list = waitForApi(page, 'GET', '/api/users');
  await page.goto('/users');
  const initial = await list;
  expect(initial.status()).toBe(200);
  expect(await initial.json()).not.toContainEqual(expect.objectContaining({ name }));
  await expect(users.roleSelect).toBeEnabled();
  await expect(users.deleteButton(1)).toHaveCount(0);

  // Exercise an explicit selection rather than the default when multiple roles exist.
  const availableRole = users.availableRoles.last();
  await expect(availableRole).toBeAttached();
  const roleTitle = await availableRole.getAttribute('value');
  expect(roleTitle).toBeTruthy();
  await users.roleSelect.selectOption(roleTitle!);

  await users.nameInput.fill(name);
  const created = waitForApi(page, 'POST', '/api/users');
  await users.createButton.click();
  const response = await created;
  const id = await writes.track('users', response);
  expect(response.request().postDataJSON()).toEqual({ name, role: roleTitle });
  expect(await response.json()).toEqual({ id, name, role: roleTitle });

  await expect(users.status).toContainText(`User "${name}" created successfully.`);
  await expect(users.row(name)).toBeVisible();
  await expect(users.roleCell(name, roleTitle!)).toBeVisible();
  const stored = await request.get(`/api/user/${id}`);
  expect(stored.status()).toBe(200);
  expect(await stored.json()).toEqual({ id, name, role: roleTitle });

  const deleted = waitForApi(page, 'DELETE', `/api/users/${id}`);
  await users.deleteButton(id).click();
  const deletion = await deleted;
  expect(deletion.status()).toBe(204);
  await deletion.finished();
  expect((await deletion.request().sizes()).responseBodySize).toBe(0);
  await expect(users.row(name)).toHaveCount(0);
  expect((await request.get(`/api/user/${id}`)).status()).toBe(404);
  writes.removed('users', id);
});
