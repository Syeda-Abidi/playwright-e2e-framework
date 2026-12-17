import { test, expect } from '../../src/fixtures/test-fixtures';
import { VALID_CUSTOMER } from '../../src/data/checkout';
import { KNOWN_DEFECTS, type CheckId } from '../../src/data/known-defects';
import { CATALOG, PRODUCT_NAMES } from '../../src/data/products';
import { PASSWORD, USERS, type UserKey } from '../../src/data/users';

/**
 * The same checks run for every Sauce Demo user type.
 *
 * standard_user is the CONTROL: every check must pass for it. If a check fails for standard_user,
 * the check itself is wrong. A failure for another user is a finding. Confirmed findings are
 * listed in src/data/known-defects.ts, which marks them as expected failures.
 */
const USERS_UNDER_TEST: UserKey[] = ['standard', 'problem', 'performanceGlitch', 'error', 'visual'];

const LOGIN_BUDGET_MS = 3_000; // a normal login should finish within this time
const LOGIN_TIMEOUT_MS = 20_000; // upper limit so slow users can still finish logging in
const SORT_BUDGET_MS = 2_000; // sorting is done in the browser, so it should be almost instant
const SORT_TIMEOUT_MS = 20_000; // upper limit so slow users can still finish sorting

function markKnownDefect(userKey: UserKey, check: CheckId): void {
  const reason = KNOWN_DEFECTS[userKey]?.[check];
  if (reason) test.fail(true, `Known defect: ${reason}`);
}

for (const userKey of USERS_UNDER_TEST) {
  const username = USERS[userKey];

  test.describe(`User type: ${username}`, () => {
    // Every test starts logged out and logs in as this user.
    test.use({ storageState: { cookies: [], origins: [] } });

    test('login finishes quickly', { tag: '@regression' }, async ({ loginPage, inventoryPage }) => {
      markKnownDefect(userKey, 'loginSpeed');

      await loginPage.goto();
      const start = Date.now();
      await loginPage.login(username, PASSWORD);
      // "Finished" means the user can actually see products, not only that the URL changed.
      await expect(inventoryPage.items.first()).toBeVisible({ timeout: LOGIN_TIMEOUT_MS });

      const elapsed = Date.now() - start;
      expect(elapsed, `login took ${elapsed} ms until products were visible`).toBeLessThan(LOGIN_BUDGET_MS);
    });

    test.describe('shopping', () => {
      test.beforeEach(async ({ loginPage, inventoryPage, page }) => {
        await loginPage.goto();
        await loginPage.login(username, PASSWORD);
        await page.waitForURL(/inventory\.html/, { timeout: LOGIN_TIMEOUT_MS });
        // Slow users need more than the default 5 s here. Their slowness is measured by the login check above.
        await expect(inventoryPage.items.first()).toBeVisible({ timeout: LOGIN_TIMEOUT_MS });
      });

      test('every product has its own image', { tag: '@regression' }, async ({ inventoryPage }) => {
        markKnownDefect(userKey, 'images');

        const sources = await inventoryPage.getImageSources();

        expect(sources).toHaveLength(PRODUCT_NAMES.length);
        expect(new Set(sources).size, `image sources: ${sources.join(', ')}`).toBe(PRODUCT_NAMES.length);
      });

      test('products show the correct names and prices', { tag: '@regression' }, async ({ inventoryPage }) => {
        markKnownDefect(userKey, 'catalog');

        expect(await inventoryPage.getCatalog()).toEqual(CATALOG);
      });

      test('sorting by price works without errors', { tag: '@regression' }, async ({ inventoryPage, page }) => {
        markKnownDefect(userKey, 'sorting');

        // Some user types get an alert pop-up instead of a sorted list. Record and close it.
        const dialogs: string[] = [];
        page.on('dialog', async (dialog) => {
          dialogs.push(dialog.message());
          await dialog.dismiss();
        });

        await inventoryPage.sortBy('lohi');
        const prices = await inventoryPage.getPrices();

        expect.soft(dialogs, 'unexpected pop-up dialogs').toEqual([]);
        expect(prices).toEqual([...prices].sort((a, b) => a - b));
      });

      // Only for users whose sorting works. Where sorting is broken, the check above already reports it,
      // and a speed check would just repeat that finding.
      if (!KNOWN_DEFECTS[userKey]?.sorting) {
        test('sorting finishes quickly', { tag: '@regression' }, async ({ inventoryPage }) => {
          markKnownDefect(userKey, 'sortingSpeed');

          const start = Date.now();
          await inventoryPage.sortBy('lohi');
          // "Finished" means the list is really sorted, not only that the dropdown was clicked.
          await expect
            .poll(async () => {
              const prices = await inventoryPage.getPrices();
              return prices.every((price, i) => i === 0 || prices[i - 1] <= price);
            }, { timeout: SORT_TIMEOUT_MS })
            .toBe(true);

          const elapsed = Date.now() - start;
          expect(elapsed, `sorting took ${elapsed} ms until the list was sorted`).toBeLessThan(SORT_BUDGET_MS);
        });
      }

      test('all products can be added to the cart', { tag: '@regression' }, async ({ inventoryPage }) => {
        markKnownDefect(userKey, 'addToCart');

        await inventoryPage.addToCart(...PRODUCT_NAMES);

        await expect(inventoryPage.cartBadge).toHaveText(String(PRODUCT_NAMES.length));
      });

      test('products in the cart can be removed again', { tag: '@regression' }, async ({ inventoryPage }) => {
        markKnownDefect(userKey, 'removeFromCart');

        await inventoryPage.addToCart(...PRODUCT_NAMES);
        await expect(inventoryPage.cartBadge).toBeVisible();

        // Remove whatever ended up in the cart, so this check does not depend on "add" working for every product.
        const removeCount = await inventoryPage.removeButtons.count();
        for (let i = 0; i < removeCount; i++) {
          await inventoryPage.removeButtons.first().click();
        }

        await expect(inventoryPage.cartBadge).toHaveCount(0);
      });

      test('checkout accepts the customer data and completes', { tag: '@regression' }, async ({
        inventoryPage,
        cartPage,
        checkoutPage,
      }) => {
        markKnownDefect(userKey, 'checkout');

        await inventoryPage.addToCart(PRODUCT_NAMES[0]);
        await inventoryPage.openCart();
        await cartPage.checkout();

        await checkoutPage.firstNameInput.fill(VALID_CUSTOMER.firstName);
        await checkoutPage.lastNameInput.fill(VALID_CUSTOMER.lastName);
        await checkoutPage.postalCodeInput.fill(VALID_CUSTOMER.postalCode);

        // Every field must keep what was typed into it.
        await expect.soft(checkoutPage.firstNameInput).toHaveValue(VALID_CUSTOMER.firstName);
        await expect.soft(checkoutPage.lastNameInput).toHaveValue(VALID_CUSTOMER.lastName);
        await expect.soft(checkoutPage.postalCodeInput).toHaveValue(VALID_CUSTOMER.postalCode);

        await checkoutPage.continueButton.click();
        await expect(checkoutPage.finishButton).toBeVisible();
        await checkoutPage.finish();

        await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      });
    });
  });
}
