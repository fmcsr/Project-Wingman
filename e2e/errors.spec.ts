import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { signIn } from './checks';

/** Counts the page's loads: the first and each reload (moving within the app isn't one). */
function countLoads(page: Page) {
  let loads = 0;
  page.on('request', (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) loads += 1;
  });
  return () => loads;
}

/** The card or page part that holds an example's name, e.g. Wave's card in the library's grid. */
const cardOf = (page: Page, name: string) =>
  page.locator('li').filter({ has: page.getByRole('link', { name, exact: true }) });

// Reduced motion: the demos show their finished state at once
test.use({ reducedMotion: 'reduce' });

test.describe('a file that fails to download', () => {
  test.beforeEach(async ({ context }) => {
    await signIn(context);
  });

  test("shows in the demo's own box, with Reload, and the page carries on", async ({ page }) => {
    const wave = /\/assets\/WaveApp-[\w-]+\.js$/;
    await page.route(wave, (route) => route.abort());
    const loads = countLoads(page);
    // The page reloads itself on the failure, so the first load isn't waited for
    await page.goto('/app/mobile', { waitUntil: 'commit' });

    const card = cardOf(page, 'Wave');
    const note = card.getByText("This example didn't load.");
    await expect(note).toBeVisible();
    // It reloaded once, in case a deploy had replaced the file, and then let the failure show
    expect(loads()).toBe(2);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Every element');
    await expect(cardOf(page, 'Muse').locator('[data-inspect]').first()).toBeVisible();

    // Once the file comes through again, Reload brings the demo in
    await page.unroute(wave);
    await card.getByText('Reload', { exact: true }).click();
    await expect(card.locator('[data-inspect]').first()).toBeVisible();
    await expect(note).toBeHidden();
  });

  test("shows in place of a site's page, under the workspace's header", async ({ page }) => {
    // A site's page waits for the site as a whole (ExamplePage), so its failure takes the page's place
    const ledger = /\/assets\/LedgerSite-[\w-]+\.js$/;
    await page.route(ledger, (route) => route.abort());
    await page.goto('/app/web/ledger', { waitUntil: 'commit' });

    await expect(page.getByRole('heading', { level: 1 })).toHaveText("This page didn't load.");
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();

    await page.unroute(ledger);
    await page.getByRole('button', { name: 'Reload' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Ledger');
  });

  test('shows a page with Reload when the workspace fails, and the rest of the site still works', async ({ page }) => {
    const workspace = /\/assets\/Workspace-[\w-]+\.(js|css)$/;
    await page.goto('/');
    await page.route(workspace, (route) => route.abort());
    const loads = countLoads(page);
    await page.getByRole('banner').getByRole('link', { name: 'Workspace' }).click();

    const heading = page.getByRole('heading', { level: 1, name: "This page didn't load." });
    await expect(heading).toBeVisible();
    await expect(page.getByText('Project Wingman was updated, or the connection dropped')).toBeVisible();
    await expect(page).toHaveTitle("This page didn't load · Project Wingman");
    // Going to /app happens within the page; the one load is the page reloading itself
    expect(loads()).toBe(1);

    // The logo leads home, which doesn't need the workspace's files, and Back shows the message again
    await page.getByRole('link', { name: 'Project Wingman, home' }).click();
    await expect(page.locator('#hero-title')).toBeVisible();
    await page.goBack();
    await expect(heading).toBeVisible();

    await page.unroute(workspace);
    await page.getByRole('button', { name: 'Reload' }).click();
    await expect(page).toHaveURL(/\/app\/mobile$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Every element');
  });
});

test("a saved session in a shape the app can't read counts as signed out", async ({ context, page }) => {
  // As a later version of sign-in might save it: valid JSON, no name
  await context.addInitScript(() => localStorage.setItem('pw-session', JSON.stringify({ email: 'ada@example.com' })));
  await page.goto('/app/web');

  await expect(page).toHaveURL(/\/sign-in\?next=\/app\/web$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome back.');
  expect(await page.evaluate(() => localStorage.getItem('pw-session'))).toBeNull();
});

test("the landing page's comparisons show a note with Reload in their panel, and the page carries on", async ({
  page,
}) => {
  const comparisons = /\/assets\/Comparisons-[\w-]+\.(js|css)$/;
  await page.goto('/');
  await page.route(comparisons, (route) => route.abort());
  const loads = countLoads(page);
  const without = page.getByRole('tab', { name: 'Without Wingman' });

  // The first failure reloads the page once, in case a deploy had replaced the file; the second shows
  const reloaded = page.waitForEvent('load');
  await without.click();
  await reloaded;
  await without.click();

  const panel = page.locator('#examples-panel');
  await expect(panel.getByText("These examples didn't load.")).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Reload' })).toBeVisible();
  await expect(page.locator('#hero-title')).toBeVisible();
  expect(loads()).toBe(1);

  // The gallery, in the landing page's own file, still shows
  await page.getByRole('tab', { name: 'With Wingman' }).click();
  await expect(panel.locator('[data-inspect]').first()).toBeVisible();
});
