import { test, expect } from '../fixtures';

test.describe('Security', () => {
    test('a request with a wrong signature is rejected', async ({ wallet }) => {
        const result = await wallet.call('/wallet/balance', { playerId: 'player-1001' }, { signature: 'wrong' });

        expect(result.status).toBe(401);
        expect(result.body.error).toBe('unauthorized');
        expect(result.body.description).toBe('invalid signature');
    });

    test('a correctly signed request with an old timestamp is rejected', async ({ wallet }) => {
        // Signed right, but with a timestamp from 2001: replay protection must refuse it
        const result = await wallet.call('/wallet/balance', { playerId: 'player-1001' }, { timestamp: '1000000000' });

        expect(result.status).toBe(401);
        expect(result.body.error).toBe('unauthorized');
        expect(result.body.description).toContain('request expired');
    });

    test('authenticate with an unknown token is rejected', async ({ wallet }) => {
        // The signature is fine, so the wallet answers HTTP 200 with a business error
        const result = await wallet.call('/wallet/authenticate', { token: 'token-wrong' });

        expect(result.status).toBe(200);
        expect(result.body.error).toBe(3); // Invalid token
    });

    test('a request for an unknown player is rejected', async ({ wallet }) => {
        const result = await wallet.call('/wallet/balance', { playerId: 'player-9999' });

        expect(result.status).toBe(200);
        expect(result.body.error).toBe(2); // Player not found
    });
});
