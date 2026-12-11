import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
// TODO(before launch): sign in another way once the dev account is gone (README → Before going live)
import { DEV_ACCOUNT } from '../src/auth/devAccount';
import { signIn } from './checks';

/** Signs in on the sign-in page with the dev account, as a visitor would. */
async function signInWithForm(page: Page) {
  await page.getByLabel('Email').fill(DEV_ACCOUNT.identifier);
  await page.getByLabel('Password', { exact: true }).fill(DEV_ACCOUNT.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

const heading = (page: Page) => page.getByRole('heading', { level: 1 });

// Reduced motion: the demos show their finished state at once
test.use({ reducedMotion: 'reduce' });

test.describe('a page asked for before signing in', () => {
  test('opens once the visitor has signed in, with focus on its heading', async ({ page }) => {
    await page.goto('/app/web/ledger');
    await expect(page).toHaveURL(/\/sign-in\?next=\/app\/web\/ledger$/);

    await signInWithForm(page);
    await expect(page).toHaveURL(/\/app\/web\/ledger$/);
    await expect(heading(page)).toContainText('Ledger');
    // The sign-in button went with the sign-in page, so focus starts over at the new page
    await expect(heading(page)).toBeFocused();
  });

  test("stays on the links between sign-in and sign-up, from the landing page's Explore all elements", async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Explore all elements' }).click();
    await expect(page).toHaveURL(/\/sign-in\?next=\/app\/elements$/);

    await page.getByRole('link', { name: 'Sign up', exact: true }).click();
    await expect(page).toHaveURL(/\/sign-up\?next=\/app\/elements$/);
    await page.getByRole('link', { name: 'Sign in', exact: true }).click();
    await expect(page).toHaveURL(/\/sign-in\?next=\/app\/elements$/);

    await signInWithForm(page);
    await expect(page).toHaveURL(/\/app\/elements$/);
    await expect(page.getByRole('link', { name: /^Elements/, exact: false })).toHaveAttribute('aria-current', 'page');
  });

  test('opens right away for a visitor who is signed in already', async ({ context, page }) => {
    await signIn(context);
    await page.goto('/sign-in?next=/app/watch');
    await expect(page).toHaveURL(/\/app\/watch$/);
    await expect(heading(page)).toContainText('Every element');
  });

  test('is left aside when it leads anywhere but the workspace', async ({ page }) => {
    await page.goto('/sign-in?next=//evil.example/app');
    await signInWithForm(page);
    await expect(page).toHaveURL(/\/app\/mobile$/);
  });
});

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

test.describe('focus, on moving to another page', () => {
  test.beforeEach(async ({ context }) => {
    await signIn(context);
  });

  test('is left to the browser on the first load', async ({ page }) => {
    await page.goto('/app/mobile');
    await expect(heading(page)).toBeVisible();
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  });

  test("goes to the example's heading after Enter on a library card", async ({ page }) => {
    await page.goto('/app/mobile');
    await page.getByRole('link', { name: 'Munch', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/app\/mobile\/munch$/);
    await expect(heading(page)).toContainText('Munch');
    await expect(heading(page)).toBeFocused();
  });

  test("goes to the next example's heading after Enter on the pager's Next link", async ({ page }) => {
    await page.goto('/app/mobile/munch');
    await page.getByRole('navigation', { name: 'More examples' }).getByRole('link', { name: /^Next/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page).not.toHaveURL(/\/munch$/);
    await expect(heading(page)).not.toContainText('Munch');
    await expect(heading(page)).toBeFocused();
  });

  test('stays on a link that stays, like the tab just opened', async ({ page }) => {
    await page.goto('/app/mobile');
    const web = page.getByRole('navigation', { name: 'Platform' }).getByRole('link', { name: /^Web/ });
    await web.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/app\/web$/);
    await expect(web).toHaveAttribute('aria-current', 'page');
    await expect(web).toBeFocused();
  });
});
