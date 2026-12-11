import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { settle, signIn, SURFACE } from './checks';

/** The explainer balloons that show: at most one per example, in preview or pinned. */
const shownBalloons = (page: Page) => page.locator('section[data-mode]:not([hidden])');

// Balloons are drawn on one layer after everything their host holds (a whole grid of examples), yet Tab reaches a
// pinned balloon's buttons right after its example. Reduced motion: the demos hold their finished state
test.use({ reducedMotion: 'reduce' });

test.describe('a pinned balloon in the tab order', () => {
  test('comes right after its example in the library grid', async ({ page, context }) => {
    await signIn(context);
    await page.goto('/app/mobile');
    await settle(page);
    const wave = page.getByLabel('Wave habit tracker, interactive example', { exact: true });
    const balloon = shownBalloons(page);

    // Screen readers in browse mode pass the keys on to an application, named after the example and described by
    // its keys
    await expect(wave).toHaveRole('application');
    await expect(wave).toHaveAccessibleName('Wave habit tracker, interactive example');
    await expect(wave).toHaveAccessibleDescription(/arrow keys.*Enter.*Tab.*Escape/);

    await page.getByRole('link', { name: 'Wave', exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(wave).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(balloon).toHaveAttribute('data-mode', 'pinned');

    await page.keyboard.press('Tab');
    await expect(balloon.getByRole('button', { name: 'Close details' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(balloon.getByRole('button', { name: 'Add to brief' })).toBeFocused();

    // Back to the example, the details still pinned
    await page.keyboard.press('Shift+Tab');
    await expect(balloon.getByRole('button', { name: 'Close details' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(wave).toBeFocused();
    await expect(balloon).toHaveAttribute('data-mode', 'pinned');

    // In again, add the element to the brief, then on to the next card; the balloon closes behind
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(balloon.getByRole('button', { name: 'Added to brief' })).toBeFocused();
    await expect(page.getByRole('link', { name: /^Brief/ })).toContainText('1');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Muse', exact: true })).toBeFocused();
    await expect(balloon).toHaveCount(0);

    // Shift+Tab from there is back on Wave, which only previews
    await page.keyboard.press('Shift+Tab');
    await expect(wave).toBeFocused();
    await expect(balloon).toHaveAttribute('data-mode', 'preview');
  });

  test('closes with Escape, focus back on its example, in the library grid', async ({ page, context }) => {
    await signIn(context);
    await page.goto('/app/elements');
    await settle(page);
    const example = page.locator(SURFACE).first();
    const balloon = shownBalloons(page);

    await example.focus();
    await page.keyboard.press('Enter');
    await expect(balloon).toHaveAttribute('data-mode', 'pinned');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(balloon.getByRole('button', { name: 'Add to brief' })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(balloon).toHaveCount(0);
    await expect(example).toBeFocused();
  });

  test('comes right after its tile in the landing page gallery', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    const tiles = page.locator(`#examples ${SURFACE}`);
    const pinned = page.locator('section[data-mode="pinned"]:not([hidden])');

    await tiles.nth(0).focus();
    await page.keyboard.press('Enter');
    await expect(pinned).toHaveCount(1);

    // The landing page's balloons have no Add to brief, only the close button
    await page.keyboard.press('Tab');
    await expect(pinned.getByRole('button', { name: 'Close details' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(tiles.nth(0)).toBeFocused();
    await expect(pinned).toHaveCount(1);

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(tiles.nth(1)).toBeFocused();
    await expect(pinned).toHaveCount(0);
  });

  test("comes between the example and its glossary on an example's page", async ({ page, context }) => {
    await signIn(context);
    await page.goto('/app/mobile/wave');
    await settle(page);
    const wave = page.getByLabel('Wave habit tracker, interactive example', { exact: true });
    const glossary = page.locator('section[aria-labelledby="glossary-title"]');
    const balloon = shownBalloons(page);

    // Pinned with a click, as before; Tab then goes into the balloon too
    await wave.locator('[data-inspect="progress-ring"]').click();
    await expect(balloon).toHaveAttribute('data-mode', 'pinned');
    await page.keyboard.press('Tab');
    await expect(balloon.getByRole('button', { name: 'Close details' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(balloon.getByRole('button', { name: 'Add to brief' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(glossary.getByRole('button', { name: 'Add to brief' }).first()).toBeFocused();
    await expect(balloon).toHaveCount(0);

    // Escape from inside the balloon closes it and puts focus back on the example
    await page.keyboard.press('Shift+Tab');
    await expect(wave).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(balloon.getByRole('button', { name: 'Close details' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(balloon).toHaveCount(0);
    await expect(wave).toBeFocused();
  });
});
