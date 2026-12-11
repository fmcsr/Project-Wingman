import { expect, test } from '@playwright/test';
import type { BrowserContext } from '@playwright/test';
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
});
