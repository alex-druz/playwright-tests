import type { Locator, Page } from '@playwright/test';

/** Page Object for the cart. */
export class CartPage {
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;

  constructor(private page: Page) {
    this.itemNames = page.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async remove(name: string): Promise<void> {
    await this.page
      .getByTestId('inventory-item')
      .filter({ hasText: name })
      .getByRole('button', { name: 'Remove' })
      .click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
