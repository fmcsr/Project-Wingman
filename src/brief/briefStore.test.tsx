// @vitest-environment happy-dom
// The store reads localStorage and is read through React hooks, so this test needs a DOM.
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

type Store = typeof import('./briefStore');

const KEY = 'pw-brief';
/** Elements that exist: Wave's progress ring, tab bar and floating action button (Wave is on the landing page). */
const RING = { platform: 'mobile', exampleId: 'wave', specId: 'progress-ring', note: '' } as const;
const TAB_BAR = { ...RING, specId: 'tab-bar' } as const;
const FAB = { ...RING, specId: 'fab' } as const;
/** An element whose example is still there but which isn't, as after a rename. */
const GONE = { ...RING, specId: 'retired-element' } as const;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

// The first load compiles the library's registry, where the store looks saved items up: every example's descriptions
// (not its demo, which loads when it's shown). Loading it once here, with time to spare for a slow CI runner, leaves
// the tests only the reloads, a fraction of a second each.
beforeAll(async () => {
  await import('./briefStore');
}, 30_000);

beforeEach(() => {
  localStorage.clear();
});

/** The store reads the saved brief once, when it loads, so each test loads it again after saving one. */
async function loadStore(saved?: string): Promise<Store> {
  if (saved !== undefined) localStorage.setItem(KEY, saved);
  vi.resetModules();
  return import('./briefStore');
}

/** The brief as saved in localStorage. */
function saved() {
  return JSON.parse(localStorage.getItem(KEY) ?? 'null');
}

/** What the store's hooks return, read from a component rendered once. */
function readStore(store: Store) {
  let result:
    | { brief: ReturnType<Store['useBrief']>; items: ReturnType<Store['useBriefItems']>; saved: boolean }
    | undefined;
  function Probe() {
    result = { brief: store.useBrief(), items: store.useBriefItems(), saved: store.useBriefSaved() };
    return null;
  }
  const root = createRoot(document.createElement('div'));
  act(() => root.render(<Probe />));
  act(() => root.unmount());
  if (!result) throw new Error('the probe did not render');
  return result;
}

describe('brief store', () => {
  it('starts empty without a saved brief, or with one it cannot read', async () => {
    expect(readStore(await loadStore()).brief).toEqual({ goal: '', items: [], motion: 'snappy' });
    expect(readStore(await loadStore('{not json')).brief).toEqual({ goal: '', items: [], motion: 'snappy' });
    expect(readStore(await loadStore(JSON.stringify({ goal: 'x', items: 'none' }))).brief).toEqual({
      goal: '',
      items: [],
      motion: 'snappy',
    });
  });

  it('drops saved items with an unknown platform or a missing field', async () => {
    const saved = {
      goal: 'A habit tracker',
      items: [
        RING,
        { ...RING, platform: 'tablet' },
        { platform: 'mobile', exampleId: 'wave', note: '' },
        { ...RING, note: 42 },
        'progress-ring',
        null,
      ],
    };
    const { brief } = readStore(await loadStore(JSON.stringify(saved)));

    expect(brief).toEqual({ goal: 'A habit tracker', items: [RING], motion: 'snappy' });
  });

  it('leaves out items whose example or element no longer exists', async () => {
    const goneExample = { ...RING, exampleId: 'retired-app' };
    const goneElement = { ...RING, specId: 'retired-element' };
    const { brief, items } = readStore(
      await loadStore(JSON.stringify({ goal: '', items: [goneExample, RING, goneElement] })),
    );

    expect(brief.items).toHaveLength(3);
    expect(items.map(({ key, example, spec }) => [key, example.name, spec.name])).toEqual([
      ['mobile/wave/progress-ring', 'Wave', 'Progress ring'],
    ]);
  });

  it('keeps the motion language it saved, and gives older briefs the default', async () => {
    const motionOf = async (brief: object) => readStore(await loadStore(JSON.stringify(brief))).brief.motion;
    expect(await motionOf({ goal: '', items: [], motion: 'calm' })).toBe('calm');
    expect(await motionOf({ goal: '', items: [] })).toBe('snappy');
    expect(await motionOf({ goal: '', items: [], motion: 'wild' })).toBe('snappy');

    const store = await loadStore();
    store.setBriefMotion('playful');
    expect(saved()).toEqual({ goal: '', items: [], motion: 'playful' });
  });

  it('saves what is added and taken out', async () => {
    const store = await loadStore();
    store.toggleInBrief(RING);
    expect(saved()).toEqual({ goal: '', items: [RING], motion: 'snappy' });

    store.toggleInBrief(RING);
    expect(saved()).toEqual({ goal: '', items: [], motion: 'snappy' });
  });

  it('moves an item past the ones left out, which keep their places', async () => {
    const store = await loadStore(JSON.stringify({ goal: '', items: [TAB_BAR, GONE, FAB] }));
    const fab = store.itemKey(FAB);

    store.moveInBrief(fab, -1);
    expect(saved().items).toEqual([FAB, GONE, TAB_BAR]);
    expect(readStore(store).items.map(({ spec }) => spec.name)).toEqual(['Floating action button', 'Tab bar']);

    // First of the items shown: only a left-out item is above it
    store.moveInBrief(fab, -1);
    expect(saved().items).toEqual([FAB, GONE, TAB_BAR]);

    store.moveInBrief(fab, 1);
    expect(saved().items).toEqual([TAB_BAR, GONE, FAB]);
  });

  it('says when a change could not be saved, until one can', async () => {
    const store = await loadStore(JSON.stringify({ goal: '', items: [RING] }));
    const ring = store.itemKey(RING);
    // Storage refuses a brief past a certain size, as a full one would
    const setItem = localStorage.setItem.bind(localStorage);
    const full = vi.spyOn(localStorage, 'setItem').mockImplementation((key, value) => {
      if (value.length > 1000) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
      setItem(key, value);
    });

    try {
      expect(readStore(store).saved).toBe(true);
      store.setBriefNote(ring, 'x'.repeat(2000));
      expect(readStore(store).saved).toBe(false);
      // The tab keeps the change; storage still has the brief from before it
      expect(readStore(store).brief.items[0].note).toHaveLength(2000);
      expect(saved().items[0].note).toBe('');

      store.setBriefNote(ring, 'Use our brand color');
      expect(readStore(store).saved).toBe(true);
      expect(saved().items[0].note).toBe('Use our brand color');
    } finally {
      full.mockRestore();
    }
  });

  it('removes the items left out and keeps the others in order', async () => {
    const goneExample = { ...RING, exampleId: 'retired-app' };
    const items = [goneExample, TAB_BAR, GONE, FAB];
    const store = await loadStore(JSON.stringify({ goal: 'A habit tracker', items }));

    store.removeMissingFromBrief();
    expect(saved()).toEqual({ goal: 'A habit tracker', items: [TAB_BAR, FAB], motion: 'snappy' });
    expect(readStore(store).brief.items).toEqual([TAB_BAR, FAB]);
  });
});
