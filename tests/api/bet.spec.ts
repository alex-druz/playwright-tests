import { test, expect } from '../fixtures';

test.describe('Bets', () => {
  test('authenticate returns the player for a valid token', async ({ wallet }) => {
    const result = await wallet.call('/wallet/authenticate', { token: 'token-1001' });

    expect(result.status).toBe(200);
    expect(result.body.error).toBe(0);
    expect(result.body.playerId).toBe('player-1001');
    expect(result.body.balance).toBe(100);
  });

  test('a bet takes money from the balance', async ({ wallet }) => {
    const bet = { playerId: 'player-1001', roundId: 'round-1', transactionId: 'round-1-bet', amount: 2 };

    const result = await wallet.call('/wallet/bet', bet);

    expect(result.status).toBe(200);
    expect(result.body.error).toBe(0);
    expect(result.body.balance).toBe(98);
  });

  test('a retried bet is not charged twice', async ({ wallet }) => {
    const bet = { playerId: 'player-1001', roundId: 'round-1', transactionId: 'round-1-bet', amount: 2 };

    const first = await wallet.call('/wallet/bet', bet);
    const retry = await wallet.call('/wallet/bet', bet);

    expect(first.body.balance).toBe(98);
    expect(retry.body.error).toBe(0);
    expect(retry.body.balance).toBe(98); // still 98, not 96
  });

  test('a bet bigger than the balance is rejected', async ({ wallet }) => {
    // player-1002 has only 3 EUR
    const bet = { playerId: 'player-1002', roundId: 'round-1', transactionId: 'round-1-bet', amount: 50 };

    const result = await wallet.call('/wallet/bet', bet);

    expect(result.status).toBe(200);
    expect(result.body.error).toBe(1); // Insufficient funds
    expect(result.body.balance).toBe(3);
  });
});
