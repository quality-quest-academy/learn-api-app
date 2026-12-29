import type { Page } from '@playwright/test';

const rowWithCell = (page: Page, name: string) =>
  page.getByRole('row').filter({ has: page.getByRole('cell', { name, exact: true }) });

export function navigationLocators(page: Page) {
  const header = page.getByRole('navigation');

  return {
    homeLink: header.getByRole('link', { name: 'Home', exact: true }),
    usersLink: header.getByRole('link', { name: 'Users', exact: true }),
    rolesLink: header.getByRole('link', { name: 'Roles', exact: true }),
    productsLink: header.getByRole('link', { name: 'Products', exact: true }),
    welcomeHeading: page.getByRole('heading', { name: 'Welcome to Learn API App!' }),
    usersTile: page.getByRole('link', { name: /Users Manage and view user information/ }),
    rolesTile: page.getByRole('link', { name: /Roles Configure role assignments/ }),
    productsTile: page.getByRole('link', { name: /Products Browse and search products/ }),
    apiTile: page.getByRole('link', { name: /API REST API documentation/ }),
  };
}

export function rolesLocators(page: Page) {
  return {
    heading: page.getByRole('heading', { name: 'Roles Management' }),
    table: page.getByRole('table'),
    titleInput: page.getByLabel('Title', { exact: true }),
    createButton: page.getByRole('button', { name: 'Create Role', exact: true }),
    status: page.getByRole('status'),
    row: (id: number) => rowWithCell(page, String(id)),
    deleteButton: (id: number) =>
      rowWithCell(page, String(id)).getByRole('button', { name: 'Delete', exact: true }),
  };
}

export function usersLocators(page: Page) {
  const roleSelect = page.getByLabel('Role', { exact: true });

  return {
    heading: page.getByRole('heading', { name: 'Users Management' }),
    nameInput: page.getByLabel('Name', { exact: true }),
    roleSelect,
    availableRoles: roleSelect.locator('option:not([disabled])'),
    createButton: page.getByRole('button', { name: 'Create User', exact: true }),
    status: page.getByRole('status'),
    row: (name: string) => rowWithCell(page, name),
    deleteButton: (id: number) =>
      rowWithCell(page, String(id)).getByRole('button', { name: 'Delete', exact: true }),
    roleCell: (name: string, title: string) =>
      rowWithCell(page, name).getByRole('cell', { name: title, exact: true }),
  };
}
