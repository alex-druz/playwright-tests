import { test, expect } from '../fixtures';

const PLAYER = 'player-1001'; // starts with 100 EUR
const bet = { playerId: PLAYER, roundId: 'round-1', transactionId: 'round-1-bet', amount: 2 };
const win = { playerId: PLAYER, roundId: 'round-1', transactionId: 'round-1-win', amount: 5 };
const refund = { playerId: PLAYER, transactionId: 'round-1-bet' }; // a refund points to the bet's id

test.describe('Wins', () => {
  test('a win after a bet adds money to the balance', async ({ wallet }) => {
    await wallet.call('/wallet/bet', bet);

    const result = await wallet.call('/wallet/win', win);

    expect(result.body.error).toBe(0);
    expect(result.body.balance).toBe(103); // 100 - 2 + 5
  });

  test('a win in a round without a bet is rejected', async ({ wallet }) => {
    const result = await wallet.call('/wallet/win', win);

    expect(result.body.error).toBe(5); // Transaction not found
    const balance = await wallet.call('/wallet/balance', { playerId: PLAYER });
    expect(balance.body.balance).toBe(100); // nothing was paid
  });
});

test.describe('Refunds', () => {
  test('refunding the same bet twice returns the money once', async ({ wallet }) => {
    await wallet.call('/wallet/bet', bet);

    const first = await wallet.call('/wallet/refund', refund);
    const second = await wallet.call('/wallet/refund', refund);

    expect(first.body.error).toBe(0);
    expect(first.body.balance).toBe(100);
    expect(second.body.error).toBe(0);
    expect(second.body.balance).toBe(100); // not 102
  });

  test('a refund before the bet blocks the late bet', async ({ wallet }) => {
    // The refund arrives first, for a bet the wallet has not seen yet
    const early = await wallet.call('/wallet/refund', refund);
    expect(early.body.error).toBe(0);
    expect(early.body.balance).toBe(100);

    // Then the late bet with the same transactionId arrives
    const lateBet = await wallet.call('/wallet/bet', bet);

    expect(lateBet.body.error).toBe(6); // Transaction already cancelled
    const balance = await wallet.call('/wallet/balance', { playerId: PLAYER });
    expect(balance.body.balance).toBe(100); // no money was taken
  });
});
