import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { usersLocators } from './locators';

test('creates a user with an existing role', async ({ page }) => {
  const name = `Smoke user ${randomUUID()}`;
  const users = usersLocators(page);

  await page.goto('/users');
  await expect(users.roleSelect).toBeEnabled();

  // Exercise an explicit selection rather than the default when multiple roles exist.
  const availableRole = users.availableRoles.last();
  await expect(availableRole).toBeAttached();
  const roleTitle = await availableRole.getAttribute('value');
  expect(roleTitle).toBeTruthy();
  await users.roleSelect.selectOption(roleTitle!);

  await users.nameInput.fill(name);
  await users.createButton.click();

  await expect(users.status).toContainText(`User "${name}" created successfully.`);
  await expect(users.row(name)).toBeVisible();
  await expect(users.roleCell(name, roleTitle!)).toBeVisible();
});
