import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright settings. See https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',

  // All API tests share one wallet server and reset it before every test,
  // so they must run one after another, not in parallel.
  fullyParallel: false,
  workers: 1,

  // Fail on CI if a test.only was left in the code by mistake
  forbidOnly: !!process.env.CI,

  // No retries: the wallet mock is deterministic, a retry would only hide a real bug
  retries: 0,

  // 'list' prints every test in the terminal, 'html' builds a report (npx playwright show-report)
  reporter: [['list'], ['html', { open: 'never' }]],

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        // The wallet address; CI or another machine can change it with WALLET_URL
        baseURL: process.env.WALLET_URL ?? 'http://localhost:8080',
      },
    },
    {
      name: 'ui',
      testDir: './tests/ui',
      use: {
        // A desktop Chrome window: screen size, user agent and so on
        ...devices['Desktop Chrome'],
        // A public demo shop made for practising UI automation
        baseURL: 'https://www.saucedemo.com',
        // The shop marks its elements with data-test="...", so page.getByTestId('username')
        // finds <input data-test="username">
        testIdAttribute: 'data-test',
        // Evidence for failed tests only (passed tests leave nothing behind).
        // All three are attached to the test in the HTML report.
        screenshot: 'only-on-failure', // the page at the moment the test failed
        video: 'retain-on-failure', // a recording of the whole test
        trace: 'retain-on-failure', // every step with DOM snapshots, network and console: open in the Trace Viewer
      },
    },
  ],
});
