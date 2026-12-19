import { describe, expect, it } from 'vitest';
import { LIBRARY } from '../library';
import { partHref, searchLibrary } from './library';

/** The best match as "platform/example", plus "#part" for a part that isn't an element's own. */
function answer(query: string) {
  const { answer: hit } = searchLibrary(query);
  if (!hit) return undefined;
  const { example, spec, main } = hit.item;
  return `${example.platform}/${example.id}${main ? '' : `#${spec.id}`}`;
}

/** The examples that match, best first, as "platform/example". */
function matches(query: string) {
  return searchLibrary(query).examples.map(({ example }) => `${example.platform}/${example.id}`);
}

const elements = LIBRARY.filter((example) => example.platform === 'elements');

describe('searchLibrary', () => {
  it('answers with the element named exactly what was searched', () => {
    expect(answer('bottom sheet')).toBe('elements/bottom-sheet');
    expect(answer('Modal')).toBe('elements/modal');
  });

  it('answers a search for another name with the element it names', () => {
    expect(answer('popup')).toBe('elements/modal');
    expect(answer('pop up')).toBe('elements/modal');
  });

  it('answers a plain word with the element most people mean by it', () => {
    // One value along a track, what every platform calls a slider; the range slider is its two-handle variant
    expect(answer('slider')).toBe('elements/glass-slider');
    expect(answer('spinner')).toBe('elements/progress-indicator');
    expect(answer('search')).toBe('elements/search-bar');
  });

  it('answers with what a platform calls an element, the platform the search names first', () => {
    expect(answer('ios sheet')).toBe('elements/bottom-sheet');
    expect(answer('Skeleton')).toBe('elements/skeleton-screen');
  });

  it('answers a code name with the element whose name the search also says', () => {
    expect(answer('ModalBottomSheet')).toBe('elements/bottom-sheet');
  });

  it('answers with an element ahead of a part of the same name inside an app', () => {
    expect(answer('tooltip')).toBe('elements/tooltip');
    expect(answer('carousel')).toBe('elements/carousel');
  });

  it('forgives typos, and says what it searched for', () => {
    expect(searchLibrary('botom shet').correction).toBe('bottom sheet');
    expect(answer('botom shet')).toBe('elements/bottom-sheet');
  });

  it('answers with the one element whose name holds the search, and with none when several do', () => {
    expect(answer('segmented')).toBe('elements/segmented-control');
    expect(answer('button')).toBeUndefined();
    expect(answer('progress')).toBeUndefined();
  });

  it('finds parts inside apps through the products they were inspired by', () => {
    expect(matches('instagram story')).toContain('mobile/loop');
    expect(matches('tinder')).toContain('mobile/kindred');
  });

  it("doesn't take a word the library has for a typo of another", () => {
    // "chat" is a word of its own, so the health app's charts don't match it
    expect(searchLibrary('chat').correction).toBeUndefined();
    expect(matches('chat')).not.toContain('mobile/remedy');
  });

  it('lists each element first for a search of its own name', () => {
    const missed = elements.filter((element) => matches(element.name)[0] !== `elements/${element.id}`);
    expect(missed.map((element) => element.name)).toEqual([]);
  });

  it('suggests the closest parts when nothing matches every word', () => {
    const result = searchLibrary('bottom sheet zzzz');
    expect(result.examples).toEqual([]);
    expect(result.closest.map((hit) => hit.item.spec.name)).toContain('Bottom sheet');
  });

  it('shows where else the best match appears, in apps and sites', () => {
    const { answer: hit, seenIn } = searchLibrary('bottom sheet');
    expect(hit).toBeDefined();
    expect(seenIn.length).toBeGreaterThan(0);
    for (const seen of seenIn) expect(seen.item.example.platform).not.toBe('elements');
  });

  it("finds nothing for an empty search, and doesn't build anything for it", () => {
    expect(searchLibrary('   ')).toEqual({ examples: [], seenIn: [], closest: [] });
  });
});

describe('partHref', () => {
  it("opens an element's own part on its page, and any other part at its entry in the example's list", () => {
    const sheet = elements.find((element) => element.id === 'bottom-sheet')!;
    const main = sheet.specs.find((spec) => spec.id === sheet.id)!;
    const other = sheet.specs.find((spec) => spec.id !== sheet.id)!;
    expect(partHref({ type: 'part', example: sheet, spec: main, main: true })).toBe('/app/elements/bottom-sheet');
    expect(partHref({ type: 'part', example: sheet, spec: other, main: false })).toBe(
      `/app/elements/bottom-sheet#part-${other.id}`,
    );
  });
});
