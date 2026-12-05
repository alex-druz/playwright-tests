# playwright-tests

Playwright tests in **TypeScript** for a seamless wallet API used in iGaming:
[igaming-wallet-mock](https://github.com/alex-druz/igaming-wallet-mock).

Every request to the wallet has to be signed with HMAC-SHA256. A small client in
[`helpers/wallet-client.ts`](helpers/wallet-client.ts) signs each request the way a game provider does,
and can break the signature, the timestamp or the timeout on purpose for negative tests.

[![playwright](https://github.com/alex-druz/playwright-tests/actions/workflows/playwright.yml/badge.svg)](https://github.com/alex-druz/playwright-tests/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

## What it shows

| Topic | How |
|---|---|
| **Request signing** | `X-Timestamp` + `X-Signature` (HMAC-SHA256 of `timestamp.body`) built with `node:crypto` |
| **Fixtures** | A `wallet` fixture resets the wallet before every test, so each test starts from the same balances |
| **Idempotency** | A retried bet and a second refund do not move money again |
| **Timeouts** | The client gives up after 5 s like a provider; the test checks the money was taken anyway and a retry is safe |
| **Type checks** | `tsc` runs in CI before the tests: Playwright runs TypeScript without checking types |
| **Reports** | The HTML report is saved in CI on every run, also when tests fail |

## What is tested (13 tests)

**Bets** ([`bet.spec.ts`](tests/api/bet.spec.ts))

| Test | Expected |
|---|---|
| Authenticate with a valid token | the player and the balance 100 |
| A bet takes money | 100 → 98 |
| A retried bet (same `transactionId`) | still 98, not charged twice |
| A bet bigger than the balance | error 1 (Insufficient funds), balance stays 3 |

**Wins and refunds** ([`win-refund.spec.ts`](tests/api/win-refund.spec.ts))

| Test | Expected |
|---|---|
| A win after a bet | 100 - 2 + 5 = 103 |
| A win in a round without a bet | error 5, nothing is paid |
| The same refund sent twice | money returned once |
| A refund that arrives before the bet | OK, then the late bet gets error 6 (Transaction already cancelled) |

**Security** ([`security.spec.ts`](tests/api/security.spec.ts))

| Test | Expected |
|---|---|
| Wrong signature | HTTP 401, `invalid signature` |
| Correct signature, timestamp from 2001 | HTTP 401, `request expired` (replay protection) |
| Unknown launch token | error 3 (Invalid token) |
| Unknown player | error 2 (Player not found) |

**Timeouts** ([`timeout.spec.ts`](tests/api/timeout.spec.ts))

| Test | Expected |
|---|---|
| The wallet answers a bet after 6 s, the client waits 5 s | the call fails with a timeout, but the balance is already 98; a retry with the same `transactionId` keeps it at 98 |

## How to run

1. Start the wallet mock (see its [Quick start](https://github.com/alex-druz/igaming-wallet-mock#quick-start)):

   ```bash
   python3 wallet_mock.py
   ```

2. Install the packages and run the tests (needs Node.js):

   ```bash
   npm ci
   npm test
   ```

3. Other useful commands:

   ```bash
   npm run typecheck              # check TypeScript types
   npx playwright show-report     # open the HTML report of the last run
   npx playwright test security   # run only the tests in files that match "security"
   ```

The wallet address can be changed with `WALLET_URL` (default `http://localhost:8080`).

## CI

On every push and pull request, [GitHub Actions](.github/workflows/playwright.yml) gets this repo and the
wallet mock, starts the wallet, checks types and runs the tests. The wallet is always taken from its latest
`main`, so every run also checks the current version of the wallet. The HTML report is saved under
**Artifacts** of the run for 14 days.

## Project structure

```
helpers/wallet-client.ts    signs requests, options to break them on purpose
tests/fixtures.ts           the wallet fixture (reset before every test)
tests/api/*.spec.ts         the API tests
playwright.config.ts        one project "api", tests run one by one (they share one wallet)
.github/workflows/          CI: start the wallet, typecheck, test, save the report
```

## Roadmap

- [x] API tests: bets, wins, refunds, security, timeouts
- [x] GitHub Actions with type check and HTML report
- [ ] UI tests on a demo shop with Page Objects
- [ ] Screenshots, video and trace for failed UI tests

## Note

The secret `test-secret` and all players are test data of the mock. This is a learning project and is not
based on any company's real API.
