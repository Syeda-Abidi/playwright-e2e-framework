import { test, expect } from '../../src/fixtures/test-fixtures';
import { INVALID_CUSTOMERS, VALID_CUSTOMER } from '../../src/data/checkout';

const PRODUCTS = ['Sauce Labs Backpack', 'Sauce Labs Bolt T-Shirt'];

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(...PRODUCTS);
    await inventoryPage.openCart();
  });

  test('user can complete a purchase', { tag: '@smoke' }, async ({ cartPage, checkoutPage }) => {
    await expect(cartPage.itemNames).toHaveText(PRODUCTS);

    await cartPage.checkout();
    await checkoutPage.fillCustomerInfo(VALID_CUSTOMER);
    await checkoutPage.finish();

    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  test('order total equals subtotal plus tax', { tag: '@regression' }, async ({ cartPage, checkoutPage }) => {
    await cartPage.checkout();
    await checkoutPage.fillCustomerInfo(VALID_CUSTOMER);

    const { subtotal, tax, total } = await checkoutPage.getTotals();
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  for (const { name, data, error } of INVALID_CUSTOMERS) {
    test(`shows an error for ${name}`, { tag: '@regression' }, async ({ cartPage, checkoutPage }) => {
      await cartPage.checkout();
      await checkoutPage.fillCustomerInfo(data);

      await expect(checkoutPage.errorMessage).toHaveText(error);
    });
  }
});
