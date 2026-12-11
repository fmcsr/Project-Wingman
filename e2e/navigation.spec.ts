import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from './checks';

const heading = (page: Page) => page.getByRole('heading', { level: 1 });

// Reduced motion: the demos show their finished state at once
test.use({ reducedMotion: 'reduce' });

test.describe('an address with nothing behind it', () => {
  test('shows the not-found page, which asks search engines to leave it out', async ({ page }) => {
    await page.goto('/signin');
    await expect(heading(page)).toHaveText("This page doesn't exist.");
    await expect(page).toHaveTitle('Page not found · Project Wingman');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.getByRole('link', { name: 'Open the library' })).toHaveAttribute('href', '/app');

    await page.getByRole('link', { name: 'Go to the home page' }).click();
    await expect(page.locator('#hero-title')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });

  test('takes a trailing slash as none', async ({ page }) => {
    await page.goto('/sign-in/');
    await expect(heading(page)).toHaveText('Welcome back.');
  });

  test.describe('in the workspace', () => {
    test.beforeEach(async ({ context }) => {
      await signIn(context);
    });

    test("says an example isn't in the library, and leads to its tab", async ({ page }) => {
      await page.goto('/app/mobile/retired-app');
      await expect(heading(page)).toHaveText("This example isn't in the library.");
      await expect(page).toHaveURL(/\/app\/mobile\/retired-app$/);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');

      await page.getByRole('link', { name: 'See all mobile examples' }).click();
      await expect(page).toHaveURL(/\/app\/mobile$/);
      await expect(heading(page)).toContainText('Every element');
    });

    test("says a page isn't in the library", async ({ page }) => {
      for (const path of ['/app/tablet', '/app/brief/old', '/app/mobile/wave/more']) {
        await page.goto(path);
        await expect(heading(page), path).toHaveText("This page isn't in the library.");
        await expect(page.getByRole('link', { name: 'Go to the library' })).toHaveAttribute('href', '/app/mobile');
      }
    });

    test('opens the first tab at /app', async ({ page }) => {
      await page.goto('/app');
      await expect(page).toHaveURL(/\/app\/mobile$/);
    });
  });
});
