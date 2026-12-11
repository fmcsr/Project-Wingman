import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from './checks';

/** The pages with the ways to explore the examples: the landing page and the library's tabs. */
const WITH_GUIDE = ['/', '/app/mobile', '/app/web', '/app/watch', '/app/elements'];

/** The ways to explore the examples, as listed on the page: one item per input (hidden ones don't count). */
function guide(page: Page) {
  return page.getByRole('list', { name: 'Ways to explore' }).getByRole('listitem');
}

// Reduced motion: the balloon shows without unrolling first
test.use({ reducedMotion: 'reduce' });

test.beforeEach(async ({ context }) => {
  await signIn(context);
});

test('lists the ways to explore for mouse, touch and keyboard on a computer', async ({ page }) => {
  for (const path of WITH_GUIDE) {
    await page.goto(path);
    await expect(guide(page), path).toHaveText([/^Mouse/, /^Touch/, /^Keyboard/]);
  }
});

test.describe('on a touch-only phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('lists only the touch way to explore', async ({ page }) => {
    for (const path of WITH_GUIDE) {
      await page.goto(path);
      await expect(guide(page), path).toHaveText([/^Touch/]);
    }
  });

  // An example's page has no guide; the pinned explanation says how to close it, for the device in hand
  test('tells how to close an explanation by touch on an example page', async ({ page }) => {
    await page.goto('/app/mobile/wave');
    await page
      .getByLabel('Wave habit tracker, interactive example', { exact: true })
      .locator('[data-inspect="progress-ring"]')
      .tap();
    const balloon = page.locator('section[data-mode="pinned"]');

    await expect(balloon.getByText('Pinned · Tap outside to close')).toBeVisible();
    await expect(balloon.getByText(/Click outside/)).toBeHidden();
  });
});
