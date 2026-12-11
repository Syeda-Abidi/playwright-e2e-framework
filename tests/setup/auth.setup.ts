import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../../src/pages/LoginPage';
import { PASSWORD, USERS } from '../../src/data/users';
import { STORAGE_STATE } from '../../src/data/auth';

/**
 * Logs in once through the UI and saves the session to a file.
 * All browser projects load this file, so the other tests start already logged in.
 */
setup('authenticate as standard user', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(USERS.standard, PASSWORD);
  await expect(page).toHaveURL(/inventory\.html/);

  await page.context().storageState({ path: STORAGE_STATE });
});
