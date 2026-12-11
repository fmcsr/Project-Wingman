import { expect, test } from '@playwright/test';
import type { BrowserContext, Page } from '@playwright/test';
import { signIn, trackErrors } from './checks';

/** Elements of Wave, one of the landing page's examples, as the brief saves them. */
const TAB_BAR = { platform: 'mobile', exampleId: 'wave', specId: 'tab-bar', note: '' };
const FAB = { platform: 'mobile', exampleId: 'wave', specId: 'fab', note: '' };
const RING = { platform: 'mobile', exampleId: 'wave', specId: 'progress-ring', note: '' };

/** Saves a brief before the first page load: only once, so a reload shows what the test changed since. */
async function saveBrief(context: BrowserContext, brief: { goal: string; items: object[] }) {
  await context.addInitScript((value) => {
    if (sessionStorage.getItem('brief-saved')) return;
    sessionStorage.setItem('brief-saved', 'yes');
    localStorage.setItem('pw-brief', value);
  }, JSON.stringify(brief));
}

/** Makes the browser's storage refuse every write, as when it's full, or take them again. */
async function refuseWrites(page: Page, refuse: boolean) {
  await page.evaluate((on) => {
    const storage = Storage.prototype as Storage & { takeItem?: Storage['setItem'] };
    storage.takeItem ??= storage.setItem;
    storage.setItem = on
      ? () => {
          throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
        }
      : storage.takeItem;
  }, refuse);
}

test.beforeEach(async ({ context }) => {
  await signIn(context);
});

test.describe('brief page', () => {
  test('moves focus to a neighbour when an element is removed, and to the empty state after the last', async ({
    page,
    context,
  }) => {
    const errors = trackErrors(page);
    await saveBrief(context, { goal: '', items: [TAB_BAR, FAB, RING] });
    await page.goto('/app/brief');
    const removeFab = page.getByRole('button', { name: 'Remove Floating action button' });

    // The first element's neighbour is the next one; the last element's, the one before it
    await page.getByRole('button', { name: 'Remove Tab bar' }).click();
    await expect(removeFab).toBeFocused();
    await page.getByRole('button', { name: 'Remove Progress ring' }).focus();
    await page.keyboard.press('Enter');
    await expect(removeFab).toBeFocused();

    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Your brief is empty' })).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('moves focus to the empty state when the brief is cleared', async ({ page, context }) => {
    await saveBrief(context, { goal: 'A habit tracker', items: [TAB_BAR, FAB] });
    await page.goto('/app/brief');

    await page.getByRole('button', { name: 'Clear brief' }).click();
    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Your brief is empty' })).toBeFocused();
  });

  test("leads from the empty brief to each of the library's tabs", async ({ page }) => {
    await page.goto('/app/brief');
    const tabs = {
      'Browse apps': 'mobile',
      'Browse websites': 'web',
      'Browse watch apps': 'watch',
      'Browse elements': 'elements',
    };

    for (const [name, platform] of Object.entries(tabs)) {
      await expect(page.getByRole('link', { name, exact: true })).toHaveAttribute('href', `/app/${platform}`);
    }
  });

  test('names each note after its element', async ({ page, context }) => {
    await saveBrief(context, { goal: '', items: [TAB_BAR, FAB, RING] });
    await page.goto('/app/brief');

    for (const name of ['Tab bar', 'Floating action button', 'Progress ring']) {
      await expect(page.getByRole('textbox', { name: `Note for ${name} (optional)`, exact: true })).toBeVisible();
    }
  });

  test('says when a saved element is no longer in the library, moves past it and removes it', async ({
    page,
    context,
  }) => {
    // Between the tab bar and the floating action button, an element renamed since it was added
    await saveBrief(context, { goal: '', items: [TAB_BAR, { ...TAB_BAR, specId: 'renamed-element' }, FAB] });
    await page.goto('/app/brief');
    const names = page.getByRole('listitem').getByRole('heading', { level: 3 });
    const notice = page.getByText('An element you added is no longer in the library');
    await expect(names).toHaveText([/^Tab bar/, /^Floating action button/]);
    await expect(notice).toBeVisible();

    await page.getByRole('button', { name: 'Move Floating action button up' }).click();
    await expect(names).toHaveText([/^Floating action button/, /^Tab bar/]);

    await page.getByRole('button', { name: 'Remove it' }).click();
    await expect(notice).toBeHidden();
    await expect(page.getByRole('heading', { name: /^Elements/ })).toBeFocused();
    await page.reload();
    await expect(names).toHaveText([/^Floating action button/, /^Tab bar/]);
    await expect(notice).toBeHidden();
  });

  test("caps the goal and the notes, and says when the brief can't be saved until it can again", async ({
    page,
    context,
  }) => {
    await saveBrief(context, { goal: '', items: [TAB_BAR] });
    await page.goto('/app/brief');
    const goal = page.getByRole('textbox', { name: 'What are you building?' });
    const note = page.getByRole('textbox', { name: /^Note/ });

    // A pasted wall of text stops at the field's limit
    for (const field of [goal, note]) {
      const limit = Number(await field.getAttribute('maxlength'));
      expect(limit).toBeGreaterThan(0);
      await field.fill('x'.repeat(limit + 100));
      expect((await field.inputValue()).length).toBe(limit);
    }

    await refuseWrites(page, true);
    await goal.fill('A habit tracker');
    const unsaved = page.getByRole('alert');
    await expect(unsaved).toContainText("Your brief couldn't be saved in this browser.");

    await refuseWrites(page, false);
    await goal.fill('A habit tracker for teams');
    await expect(unsaved).toBeHidden();
    await page.reload();
    await expect(goal).toHaveValue('A habit tracker for teams');
  });
});
