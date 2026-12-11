import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

/** The browser toolbar's color in each theme (THEME_COLOR in src/theme.ts). */
const TOOLBAR = { light: '#fcfcfc', dark: '#141414' } as const;

/** Each `<meta name="theme-color">`'s color, in order: the one for a light system first, then the one for a dark. */
const toolbarColors = (page: Page) =>
  page.locator('meta[name="theme-color"]').evaluateAll((metas) => metas.map((meta) => meta.getAttribute('content')));

test.describe("the browser toolbar's color on load", () => {
  for (const [system, saved] of [
    ['light', 'dark'],
    ['dark', 'light'],
  ] as const) {
    test(`follows a saved ${saved} theme on a ${system} system`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: system });
      await page.addInitScript((theme) => localStorage.setItem('pw-theme', theme), saved);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', saved);
      expect(await toolbarColors(page)).toEqual([TOOLBAR[saved], TOOLBAR[saved]]);
    });
  }

  test('follows the system without a saved theme', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveAttribute('data-theme');
    expect(await toolbarColors(page)).toEqual([TOOLBAR.light, TOOLBAR.dark]);
  });
});
