import type { Locator, Page } from '@playwright/test';

/**
 * Page Object for the login page.
 * Tests call login() and read `error`; they don't need to know how the page is built.
 * If the page changes, only this file changes, not every test.
 */
export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly error: Locator;

  constructor(private page: Page) {
    // A locator is a description of how to find an element, not the element itself.
    // Playwright looks it up only when an action runs, and waits until it is ready.
    this.username = page.getByTestId('username');
    this.password = page.getByTestId('password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.error = page.getByTestId('error');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async login(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }
}
