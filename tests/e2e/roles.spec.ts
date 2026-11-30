import { randomUUID } from 'node:crypto';
import type { APIRequestContext } from '@playwright/test';
import { expect, test as base } from './fixtures';
import { rolesLocators } from './locators';

type Role = { id: number; title: string };

async function getRoles(api: APIRequestContext): Promise<Role[]> {
  const response = await api.get('/api/roles');
  await expect(response).toBeOK();
  return response.json();
}

const test = base.extend<{ createdRoleTitle: string }>({
  createdRoleTitle: async ({ api }, use) => {
    const title = `Smoke role ${randomUUID()}`;
    await use(title);

    // Remove the test role even if a UI assertion fails before the delete step.
    const roles = await getRoles(api);
    const createdRole = roles.find((role) => role.title === title);
    if (createdRole) {
      const deleteResponse = await api.delete(`/api/roles/${createdRole.id}`);
      await expect(deleteResponse).toBeOK();
    }
  },
});

test('creates and deletes a role', async ({ page, api, createdRoleTitle }) => {
  const roles = rolesLocators(page);

  await page.goto('/roles');
  await expect(roles.table).toBeVisible();
  await roles.titleInput.fill(createdRoleTitle);
  await roles.createButton.click();

  await expect(roles.status).toContainText(
    `Role "${createdRoleTitle}" created successfully.`,
  );
  const roleRow = roles.row(createdRoleTitle);
  await expect(roleRow).toBeVisible();
  expect(await getRoles(api)).toContainEqual(
    expect.objectContaining({ title: createdRoleTitle }),
  );

  await roles.deleteButton(createdRoleTitle).click();
  await expect(roleRow).toHaveCount(0);
  expect(await getRoles(api)).not.toContainEqual(
    expect.objectContaining({ title: createdRoleTitle }),
  );
});
