import { randomUUID } from 'node:crypto';
import { expect, test, waitForApi } from '../fixtures';
import { rolesLocators, usersLocators } from './locators';

for (const scenario of [
  { name: 'Roles UI: creates and deletes a named role', attempts: 1, title: `Smoke role ${randomUUID()}` },
  { name: 'intentional_training_bug_L09A_role UI: blank titles should fail, but three spaces are saved', attempts: 2, title: '   ' },
]) {
  test(scenario.name, async ({ page, writes }) => {
    const { title } = scenario;
    const roles = rolesLocators(page);
    await page.goto('/roles');
    await expect(roles.table).toBeVisible();
    for (let attempt = 0; attempt < scenario.attempts; attempt++) {
      await roles.titleInput.fill(title);
      const created = waitForApi(page, 'POST', '/api/roles');
      await roles.createButton.click();
      const response = await created;
      const id = await writes.track('roles', response);
      expect(response.request().postDataJSON()).toEqual({ title });
      expect(await response.json()).toEqual({ id, title });
      await expect(roles.status).toHaveText(`Role "${title}" created successfully. ID: ${id}`);
      await expect(roles.row(id)).toBeVisible();

      const read = waitForApi(page, 'GET', '/api/roles');
      await page.reload();
      const list = await read;
      expect(list.status()).toBe(200);
      expect(await list.json()).toContainEqual({ id, title });
      const row = roles.row(id);
      await expect(row).toBeVisible();
      expect(await row.getByRole('cell').nth(1).textContent()).toBe(title);

      if (!title.trim()) {
        await page.goto('/users');
        const users = usersLocators(page);
        await expect(users.roleSelect).toBeEnabled();
        await expect(users.roleSelect).not.toHaveValue(title);
        await expect(users.availableRoles).not.toHaveCount(0);
        expect(await users.availableRoles.allTextContents()).not.toContain(title);
        await page.goto('/roles');
      }

      const deleted = waitForApi(page, 'DELETE', `/api/roles/${id}`);
      await roles.deleteButton(id).click();
      const deletion = await deleted;
      expect(deletion.status()).toBe(200);
      expect((await deletion.json()).role).toEqual({ id, title });
      await expect(row).toHaveCount(0);
      const after = waitForApi(page, 'GET', '/api/roles');
      await page.reload();
      const updated = await after;
      expect(updated.status()).toBe(200);
      expect(await updated.json()).not.toContainEqual(expect.objectContaining({ id }));
      writes.removed('roles', id);
    }
  });
}

test('Roles UI: empty and single-space titles reach validation and show 400 errors', async ({ page, writes }) => {
  const roles = rolesLocators(page);
  await page.goto('/roles');
  await expect(roles.table).toBeVisible();
  for (const title of ['', ' ']) {
    await roles.titleInput.fill(title);
    const pending = waitForApi(page, 'POST', '/api/roles');
    await roles.createButton.click();
    const response = await pending;
    await writes.expectRejected('roles', response);
    expect(response.request().postDataJSON()).toEqual({ title });
    await expect(page.getByRole('alert')).toHaveText('Missing required fields: title is required');
  }
});
