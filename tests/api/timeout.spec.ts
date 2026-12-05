import { test, expect } from '../fixtures';

const bet = { playerId: 'player-1001', roundId: 'round-1', transactionId: 'round-1-bet', amount: 2 };

test.describe('Timeouts', () => {
  test('a bet that times out is still taken, and the retry is not charged again', async ({ wallet }) => {
    // The wallet takes the money but answers only after 6 s.
    // Like a game provider, we wait 5 s and give up: the call must fail with a timeout error.
    await expect(
      wallet.call('/wallet/bet', bet, { headers: { 'X-Simulate': 'timeout' }, timeout: 5000 }),
    ).rejects.toThrow(/Timeout/);

    // The provider does not know if the bet went through, but the money is already gone
    const balance = await wallet.call('/wallet/balance', { playerId: 'player-1001' });
    expect(balance.body.balance).toBe(98);

    // The right reaction is a retry with the same transactionId: it must not charge again
    const retry = await wallet.call('/wallet/bet', bet);
    expect(retry.body.error).toBe(0);
    expect(retry.body.balance).toBe(98); // still 98, not 96
  });
});
