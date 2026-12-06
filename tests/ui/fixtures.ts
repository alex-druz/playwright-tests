import { test as base } from '@playwright/test';
import { LoginPage } from '../../pages/login-page';
import { InventoryPage } from '../../pages/inventory-page';
import { CartPage } from '../../pages/cart-page';
import { CheckoutPage } from '../../pages/checkout-page';

// All users of the demo shop share this password (it is shown on the login page)
export const PASSWORD = 'secret_sauce';

type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

/**
 * Page Objects as fixtures: a test asks for what it needs, e.g. async ({ inventoryPage }) => ...
 * `inventoryPage` logs in as standard_user first, so cart and checkout tests start on the
 * product list and don't repeat the login steps.
 */
export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page, loginPage }, use) => {
    await loginPage.open();
    await loginPage.login('standard_user', PASSWORD);
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
});

export { expect } from '@playwright/test';
