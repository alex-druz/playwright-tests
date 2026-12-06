import { test, expect } from './fixtures';

test.describe('Checkout', () => {
  test('an order goes through and the totals add up', async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.addToCart('Sauce Labs Backpack'); // $29.99
    await inventoryPage.addToCart('Sauce Labs Bike Light'); // $9.99
    await inventoryPage.openCart();
    await cartPage.checkout();

    await checkoutPage.fillInfo('Test', 'Buyer', '45-001');

    // 29.99 + 9.99 = 39.98, tax 8% = 3.20, total 43.18
    await expect(checkoutPage.subtotal).toHaveText('Item total: $39.98');
    await expect(checkoutPage.tax).toHaveText('Tax: $3.20');
    await expect(checkoutPage.total).toHaveText('Total: $43.18');

    await checkoutPage.finish();

    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    await expect(inventoryPage.cartBadge).toBeHidden();
  });

  test('checkout without a first name shows an error', async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await cartPage.checkout();

    await checkoutPage.fillInfo('', 'Buyer', '45-001');

    await expect(checkoutPage.error).toHaveText('Error: First Name is required');
  });

  test('checkout without a postal code shows an error', async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await cartPage.checkout();

    await checkoutPage.fillInfo('Test', 'Buyer', '');

    await expect(checkoutPage.error).toHaveText('Error: Postal Code is required');
  });
});
