import { test as base } from '@playwright/test';
import { WalletClient } from '../helpers/wallet-client';

/**
 * Adds a `wallet` fixture to every test, like the `wallet` fixture in pytest's conftest.py.
 * Before each test the wallet is reset, so every test starts with the same balances.
 */
export const test = base.extend<{ wallet: WalletClient }>({
  wallet: async ({ request }, use) => {
    const wallet = new WalletClient(request);
    await wallet.reset();
    await use(wallet);
  },
});

export { expect } from '@playwright/test';
