import { test, expect } from '@playwright/test';

const MOCK_ADDRESS = 'GBHExampleAddressForTestingPurposesOnly1234567890ABCDE';

function mockFreighter(page: import('@playwright/test').Page) {
  return page.addInitScript((mockAddress: string) => {
    let connected = false;
    (window as unknown as Record<string, unknown>).freighter = {
      isConnected: () => Promise.resolve({ isConnected: connected }),
      requestAccess: () => {
        connected = true;
        return Promise.resolve({ address: mockAddress, error: null });
      },
      getAddress: () =>
        Promise.resolve({ address: connected ? mockAddress : '', error: null }),
      getNetwork: () => Promise.resolve({ network: 'TESTNET', error: null }),
      signMessage: (message: string) =>
        Promise.resolve({ signedMessage: `mocked_signature_${message}`, error: null }),
    };
  }, MOCK_ADDRESS);
}

test.describe('Smoke Tests - Critical Routes', () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', (msg) => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', (err) => console.log('PAGE ERROR:', err.message, err.stack));

    await page.addInitScript(() => {
      window.localStorage.setItem('xelma_onboarding_dismissed', 'true');
      let connected = false;
      (window as unknown as Record<string, unknown>).freighter = {
        isConnected: () => Promise.resolve({ isConnected: connected }),
        requestAccess: () => {
          connected = true;
          return Promise.resolve({ address: 'GBHExampleAddressForTestingPurposesOnly1234567890ABCDE', error: null });
        },
        getAddress: () =>
          Promise.resolve({ address: 'GBHExampleAddressForTestingPurposesOnly1234567890ABCDE', error: null }),
        getNetwork: () => Promise.resolve({ network: 'TESTNET', error: null }),
        signMessage: (message: string) =>
          Promise.resolve({ signedMessage: `mocked_signature_${message}`, error: null }),
      };
    });

    await page.route('**/horizon-testnet.stellar.org/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          balances: [{ asset_type: 'native', balance: '100.00' }],
        }),
      }),
    );

    await page.route('**/api/auth/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ challenge: 'mock_challenge', token: 'mock_jwt_token' }),
      }),
    );
    await page.route('**/api/rounds/active', (route) =>
      route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'No active round' }),
      }),
    );
  });
  test('Landing page loads and renders correctly', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Verify page title
    await expect(page).toHaveTitle(/Xelma/i);

    // Verify main heading is present
    const mainHeading = page.locator('h1');
    await expect(mainHeading).toBeVisible();
    await expect(mainHeading).toContainText('Read the market');
    
    // Verify subheading is present
    const subheading = page.locator('p').filter({ hasText: 'Xelma is a trustless, dual-mode prediction market' });
    await expect(subheading).toBeVisible();

    // Verify CTA button is present
    const ctaButton = page.locator('a', { hasText: 'Enter Prediction Terminal' });
    await expect(ctaButton).toBeVisible();
  });

  test('Dashboard page loads and renders correctly', async ({ page }) => {
    await mockFreighter(page);
    await page.goto('/dashboard');
    await page.waitForLoadState('networkidle');

    // Close any modal overlay that might be present (e.g., onboarding checklist)
    const modalOverlay = page.locator('.fixed.inset-0');
    if (await modalOverlay.first().isVisible().catch(() => false)) {
      await page.keyboard.press('Escape');
    }

    // Verify page title
    await expect(page).toHaveTitle(/Xelma/i);

    // Verify dashboard content is present
    // The dashboard shows wallet connection prompt when not connected
    const walletPrompt = page.locator('[data-testid="dashboard-wallet-prompt"]');
    await expect(walletPrompt).toBeVisible({ timeout: 15000 });
    await expect(walletPrompt).toContainText('Connect your wallet');

    // Verify connect button is present
    const connectButton = page.locator('[data-testid="dashboard-connect-now"]');
    await expect(connectButton).toBeVisible();
  });

  test('Leaderboard page loads and renders correctly', async ({ page }) => {
    // #1148: assert no uncaught page error alongside the usual
    // smoke-test assertions, so a lazy-chunk regression that throws at
    // runtime (rather than failing a render assertion) still fails the test.
    const pageErrors: Error[] = [];
    page.on('pageerror', (err) => pageErrors.push(err));

    await page.route('**/api/leaderboard**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: '1', username: 'alice', xlm: 300 },
          { id: '2', username: 'bob', xlm: 200 },
          { id: '3', username: 'carol', xlm: 100 },
        ]),
      }),
    );

    await page.goto('/leaderboard');
    await page.waitForLoadState('networkidle');

    // Verify page title
    await expect(page).toHaveTitle(/Xelma/i);

    // Verify main landmark/heading is present
    const main = page.locator('#main-content');
    await expect(main).toBeVisible();
    const mainHeading = page.locator('h1');
    await expect(mainHeading).toBeVisible();
    await expect(mainHeading).toContainText('Leaderboard');

    // Verify the mocked entries actually rendered, not just the chrome
    await expect(page.getByText('alice')).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test('Unknown route renders 404 NotFound page correctly', async ({ page }) => {
    await page.goto('/definitely-not-a-valid-route-404');
    await page.waitForLoadState('networkidle');

    // Verify 404 illustration and heading
    const notFoundHeading = page.locator('h1');
    await expect(notFoundHeading).toBeVisible();
    await expect(notFoundHeading).toContainText("This path doesn't exist");

    // Verify 404 badge and text
    await expect(page.locator('text=404').first()).toBeVisible();
    await expect(page.locator('text=Unknown route')).toBeVisible();

    // Verify recovery link to home
    const backHomeLink = page.locator('a', { hasText: 'Back to Home' });
    await expect(backHomeLink).toBeVisible();
    await expect(backHomeLink).toHaveAttribute('href', '/');
  });
});
