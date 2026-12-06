import type { Locator, Page } from '@playwright/test';

/** Page Object for the product list that opens after login. */
export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(private page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.cartLink = page.getByTestId('shopping-cart-link');
    // The red number on the cart icon; it is not on the page while the cart is empty
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  /** One product card, found by the product name shown on it. */
  item(name: string): Locator {
    return this.items.filter({ hasText: name });
  }

  async addToCart(name: string): Promise<void> {
    // Look for the button only inside this product's card, not on the whole page
    await this.item(name).getByRole('button', { name: 'Add to cart' }).click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
