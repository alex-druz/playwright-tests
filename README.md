# playwright-tests

Playwright tests in **TypeScript**:

- **API tests** for a seamless wallet used in iGaming:
  [igaming-wallet-mock](https://github.com/alex-druz/igaming-wallet-mock)
- **UI tests** with Page Objects for [SauceDemo](https://www.saucedemo.com), a public demo shop made for
  practising test automation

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
| **Page Objects** | Each page of the shop is a class in [`pages/`](pages): tests say *what* to do, the class knows *how* to find it |
| **Locators** | `getByRole` and `getByTestId`, and `filter({ hasText })` to click the right button among six alike |
| **Auto-waiting** | `expect(locator)` retries until the page is ready: no `sleep()` anywhere |
| **Evidence on failure** | A failed UI test keeps a screenshot, a video and a trace (every step with the DOM, network and console) |
| **Reports** | The HTML report is saved in CI on every run, also when tests fail |

## What is tested (21 tests)

### API (13 tests)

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

### UI (8 tests)

**Login** ([`login.spec.ts`](tests/ui/login.spec.ts))

| Test | Expected |
|---|---|
| A standard user logs in | the product list with 6 products |
| A wrong password | an error, the user stays on the login page |
| A locked out user | `this user has been locked out`, no access |

**Cart** ([`cart.spec.ts`](tests/ui/cart.spec.ts))

| Test | Expected |
|---|---|
| Two products added | the cart icon shows 2, both products are in the cart |
| One product removed | only the other product is left, the icon shows 1 |

**Checkout** ([`checkout.spec.ts`](tests/ui/checkout.spec.ts))

| Test | Expected |
|---|---|
| A full order | totals add up (39.98 + tax 3.20 = 43.18), then `Thank you for your order!` and an empty cart |
| No first name | `First Name is required` |
| No postal code | `Postal Code is required` |

The cart and checkout tests start already logged in: the `inventoryPage` fixture in
[`tests/ui/fixtures.ts`](tests/ui/fixtures.ts) logs in first.

## How to run

The UI tests need nothing but internet. The API tests need the wallet mock running:

1. Start the wallet mock (see its [Quick start](https://github.com/alex-druz/igaming-wallet-mock#quick-start)):

   ```bash
   python3 wallet_mock.py
   ```

2. Install the packages and the browser, then run the tests (needs Node.js):

   ```bash
   npm ci
   npx playwright install chromium
   npm test                       # all tests
   npm run test:api               # only the API tests
   npm run test:ui                # only the UI tests
   ```

3. Other useful commands:

   ```bash
   npm run typecheck              # check TypeScript types
   npx playwright show-report     # open the HTML report of the last run
   npx playwright test security   # run only the tests in files that match "security"
   npx playwright test --project=ui --headed   # watch the browser click through the shop
   ```

The wallet address can be changed with `WALLET_URL` (default `http://localhost:8080`).

## CI

On every push and pull request, and every Monday morning, [GitHub Actions](.github/workflows/playwright.yml)
gets this repo and the wallet mock, starts the wallet, checks types, installs Chromium and runs all the tests.
The wallet is always taken from its latest `main`, so every run also checks the current version of the wallet. The HTML report is saved under
**Artifacts** of the run for 14 days. For a failed UI test it holds the screenshot, the video and the
trace: download it and open it with `npx playwright show-report <folder>`.

## Project structure

```
helpers/wallet-client.ts    signs requests, options to break them on purpose
tests/fixtures.ts           the wallet fixture (reset before every test)
tests/api/*.spec.ts         the API tests
pages/*.ts                  Page Objects: login, products, cart, checkout
tests/ui/fixtures.ts        Page Objects as fixtures, inventoryPage logs in first
tests/ui/*.spec.ts          the UI tests
playwright.config.ts        projects "api" and "ui" (Chrome); screenshot, video, trace on failure
.github/workflows/          CI: start the wallet, typecheck, install Chromium, test, save the report
```

## Roadmap

- [x] API tests: bets, wins, refunds, security, timeouts
- [x] GitHub Actions with type check and HTML report
- [x] UI tests on a demo shop with Page Objects
- [x] Screenshots, video and trace for failed UI tests

## Note

The secret `test-secret` and all players are test data of the mock. The UI users and the password
`secret_sauce` are the public test accounts shown on the SauceDemo login page. This is a learning project and is not
based on any company's real API.
