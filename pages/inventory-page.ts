import type { Locator, Page } from '@playwright/test';

/** Page Object for the product list that opens after login. */
export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;

  constructor(private page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
  }
}
