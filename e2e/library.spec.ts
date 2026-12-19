import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { demoProblems, horizontalOverflow, inspectIds, settle, signIn, trackErrors } from './checks';

const WIDTHS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

/** React's useId prefix on the glossary's heading ids, e.g. "_r_1_" in "_r_1_status-bar". */
const USE_ID_PREFIX = /^(?:_r_[0-9a-z]+_|«r[0-9a-z]+»|:r[0-9a-z]+:)/;

/** The spec ids the example page's glossary describes, in order. */
async function glossaryIds(page: Page) {
  const ids = await page
    .locator('section[aria-labelledby="glossary-title"] h3[id]')
    .evaluateAll((headings) => headings.map((heading) => heading.id));
  return ids.map((id) => {
    if (!USE_ID_PREFIX.test(id)) throw new Error(`Glossary heading id "${id}" doesn't start with React's useId prefix`);
    return id.replace(USE_ID_PREFIX, '');
  });
}

// Reduced motion: the demos show their finished state, so the elements on screen don't depend on timing
test.use({ reducedMotion: 'reduce' });
// Each test walks through a whole tab, two page loads per example: 284 for the elements. At 112 they took 1.5 minutes
// on CI's macOS runner on a good day, so expect about 4 now and more on a slow day
test.describe.configure({ timeout: 12 * 60_000 });

test.beforeEach(async ({ context }) => {
  await signIn(context);
});

for (const platform of ['mobile', 'web', 'watch', 'elements']) {
  test(`the ${platform} tab and each of its examples' pages`, async ({ page }) => {
    const errors = trackErrors(page);

    /** Opens a page at each width, runs `inspect`, then checks what every page must get right. */
    async function visit(path: string, ready: Locator, inspect: (where: string) => Promise<void>) {
      for (const viewport of WIDTHS) {
        const where = `${path} at ${viewport.width} px`;
        await page.setViewportSize(viewport);
        errors.length = 0;
        await page.goto(path);
        await expect(ready).toBeVisible();
        await settle(page);
        await inspect(where);
        expect.soft(await demoProblems(page), where).toEqual([]);
        expect.soft(await horizontalOverflow(page), `${where}: sideways scroll`).toBe(0);
        expect.soft(errors, where).toEqual([]);
      }
    }

    const tab = `/app/${platform}`;
    const heading = page.getByRole('heading', { level: 1 });
    await page.goto(tab);
    await expect(heading).toBeVisible();
    const links = await page
      .locator(`a[href^="${tab}/"]`)
      .evaluateAll((anchors) => [...new Set(anchors.map((anchor) => anchor.getAttribute('href') ?? ''))]);
    expect(links.length).toBeGreaterThan(0);

    await test.step(tab, () => visit(tab, heading, async () => {}));

    for (const href of links) {
      await test.step(href, async () => {
        const shown = new Set<string>();
        let described: string[] = [];

        await visit(href, page.locator('section[aria-labelledby="glossary-title"]'), async (where) => {
          described = await glossaryIds(page);
          const examples = await inspectIds(page);
          expect.soft(examples, `${where}: one example`).toHaveLength(1);
          const undescribed = examples.flatMap((example) => example.all).filter((id) => !described.includes(id));
          expect.soft(undescribed, `${where}: elements without a description`).toEqual([]);
          for (const id of examples.flatMap((example) => example.shown)) shown.add(id);
        });

        const neverShown = described.filter((id) => !shown.has(id));
        expect.soft(neverShown, `${href}: descriptions never shown at either width`).toEqual([]);
      });
    }
  });
}

test('names the category when nothing in it matches, and searches every category in one click', async ({ page }) => {
  await page.goto('/app/mobile');
  const search = page.getByRole('searchbox', { name: 'Search the library' });
  const all = page.getByRole('button', { name: 'All', exact: true });
  const searchAll = page.getByRole('button', { name: 'Search all categories' });

  await page.getByRole('button', { name: 'Health', exact: true }).click();
  await search.fill('chat');
  await expect(page.getByText('No mobile examples in Health match “chat”.')).toBeVisible();

  // The search stays; the category goes back to All, where focus moves as the button goes
  await searchAll.click();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(all).toBeFocused();
  await expect(search).toHaveValue('chat');
  for (const name of ['Muse', 'Chatter', 'Lexi']) {
    await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
  }

  // Nothing matches in any category: no category to name, and Clear search starts over
  await search.fill('no such element');
  await expect(page.getByText('No mobile examples match “no such element”.')).toBeVisible();
  await expect(searchAll).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
});

test('answers a search with its best match: the name for another word, and what a typo meant', async ({ page }) => {
  await page.goto('/app/elements');
  const search = page.getByRole('searchbox', { name: 'Search the library' });

  await search.fill('popup');
  const modal = page.getByRole('region', { name: 'Modal' });
  await expect(modal).toContainText('You searched for “popup”: its name is Modal.');
  await expect(modal.getByRole('heading', { name: 'Not quite it?' })).toBeVisible();
  // The search stays in the address and in the other tabs' links, which count their matches
  await expect(page).toHaveURL(/\/app\/elements\?q=popup$/);
  await expect(page.getByRole('link', { name: /^Mobile/ })).toHaveAttribute('href', '/app/mobile?q=popup');

  await search.fill('botom shet');
  await expect(page.getByText('Showing results for')).toHaveText('Showing results for bottom sheet');
  await expect(page.getByRole('region', { name: 'Bottom sheet' })).toBeVisible();

  // A part inside an app opens at its entry in the app's list
  await search.fill('story ring');
  await page.getByRole('link', { name: 'Open in Loop' }).click();
  await expect(page).toHaveURL(/\/app\/mobile\/loop#part-story-ring$/);
  await expect(page.locator('#part-story-ring')).toBeInViewport();
});
