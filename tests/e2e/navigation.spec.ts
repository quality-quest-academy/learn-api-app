import { expect, test } from '@playwright/test';
import { navigationLocators, rolesLocators, usersLocators } from './locators';

test('header and home tiles navigate to their pages', async ({ page }) => {
  const navigation = navigationLocators(page);
  const users = usersLocators(page);
  const roles = rolesLocators(page);

  await page.goto('/');
  await expect(navigation.welcomeHeading).toBeVisible();

  await navigation.usersLink.click();
  await expect(page).toHaveURL(/\/users$/);
  await expect(users.heading).toBeVisible();

  await navigation.homeLink.click();
  await navigation.rolesLink.click();
  await expect(page).toHaveURL(/\/roles$/);
  await expect(roles.heading).toBeVisible();

  await navigation.homeLink.click();
  await navigation.productsLink.click();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.getByRole('heading', { name: 'Products', exact: true })).toBeVisible();

  await navigation.homeLink.click();
  await navigation.productsTile.click();
  await expect(page).toHaveURL(/\/products$/);
  await expect(page.getByRole('button', { name: 'Show All', exact: true })).toBeVisible();

  await navigation.homeLink.click();
  await navigation.usersTile.click();
  await expect(page).toHaveURL(/\/users$/);
  await expect(users.heading).toBeVisible();

  await navigation.homeLink.click();
  await navigation.rolesTile.click();
  await expect(page).toHaveURL(/\/roles$/);
  await expect(roles.heading).toBeVisible();

  await navigation.homeLink.click();
  const docsPopup = page.waitForEvent('popup');
  await navigation.apiTile.click();
  const docsPage = await docsPopup;
  await expect(docsPage).toHaveURL(/\/api-docs\/?$/);
  await expect(docsPage).toHaveTitle(/Swagger UI/);
});
