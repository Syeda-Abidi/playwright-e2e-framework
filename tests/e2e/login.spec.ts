import { test, expect } from '../../src/fixtures/test-fixtures';
import { PASSWORD, USERS } from '../../src/data/users';

// Login tests must start logged out, so they ignore the saved session.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in', { tag: '@smoke' }, async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(USERS.standard, PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('locked-out user sees an error', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login(USERS.lockedOut, PASSWORD);

    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Sorry, this user has been locked out.',
    );
  });

  const invalidLogins = [
    { name: 'wrong password', user: USERS.standard, pass: 'wrong', error: /Username and password do not match/ },
    { name: 'empty username', user: '', pass: PASSWORD, error: /Username is required/ },
    { name: 'empty password', user: USERS.standard, pass: '', error: /Password is required/ },
  ];

  for (const { name, user, pass, error } of invalidLogins) {
    test(`shows validation error for ${name}`, { tag: '@regression' }, async ({ loginPage }) => {
      await loginPage.login(user, pass);
      await expect(loginPage.errorMessage).toHaveText(error);
    });
  }

  test('user can log out', { tag: '@regression' }, async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(USERS.standard, PASSWORD);
    await inventoryPage.logout();

    await expect(page).toHaveURL(/saucedemo\.com\/?$/);
    await expect(loginPage.loginButton).toBeVisible();
  });
});
