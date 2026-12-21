import { test, expect } from '@playwright/test';
import { mockFreighter } from './helpers/mock-freighter';

test.describe('NotificationsBell dialog semantics', () => {
  test('opens panel, asserts aria-expanded, and restores focus on Escape', async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(String(err));
    });

    await page.route('**/api/notifications**', async (route) => {
      const url = route.request().url();
      if (url.includes('unread')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ unread: 1 }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          notifications: [
            {
              id: 'notif-1',
              title: 'Round settled',
              message: 'Your prediction round has finalized.',
              read: false,
              createdAt: new Date().toISOString(),
            },
          ],
        }),
      });
    });

    await mockFreighter(page);
    await page.goto('/');

    const bell = page.locator('button[aria-haspopup="dialog"][aria-controls]');
    await expect(bell).toBeVisible();

    const isDisabled = await bell.isDisabled();
    test.skip(isDisabled, 'NotificationsBell is disabled while offline/disconnected');

    await expect(bell).toHaveAttribute('aria-expanded', 'false');

    await bell.focus();
    await page.keyboard.press('Enter');

    await expect(bell).toHaveAttribute('aria-expanded', 'true');
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(dialog).toBeHidden();
    await expect(bell).toHaveAttribute('aria-expanded', 'false');
    await expect(bell).toBeFocused();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
