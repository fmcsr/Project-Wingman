// @vitest-environment happy-dom
import { act, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { UiElementSpec } from '../catalog';
import type { LibraryExample } from '../library';
import { ElementGlossary } from './ElementGlossary';

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

let root: Root | null = null;

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.replaceChildren();
});

const modal: UiElementSpec = {
  id: 'modal',
  name: 'Modal',
  summary: 'A window over the page that has to be answered first.',
  aliases: ['popup'],
  concepts: [],
  // In another order than the page's, as a spec may write them
  platforms: {
    web: { name: 'Modal dialog', api: 'HTML <dialog> with showModal()' },
    ios: { name: 'Sheet', api: 'SwiftUI .sheet(isPresented:)' },
  },
  useInstead: [
    { element: 'bottom-sheet', when: 'On a phone, for a short list of choices.' },
    { element: 'no-longer-here', when: 'Never shown: it left the library.' },
  ],
};

const scrim: UiElementSpec = {
  id: 'scrim',
  name: 'Scrim',
  summary: 'The dimmed page behind the modal.',
  aliases: [],
  concepts: [],
};

const example: LibraryExample = {
  id: 'modal',
  platform: 'elements',
  name: 'Modal',
  kind: 'Dialog',
  category: 'Overlays',
  size: 'wide',
  inspiredBy: ['Linear'],
  description: 'A dialog over an app.',
  Component: lazy(async () => ({ default: () => null })),
  specs: [modal, scrim],
};

/** The glossary's entry for one part, by its name. */
function entry(name: string) {
  const heading = [...document.querySelectorAll('h3')].find((h3) => h3.textContent === name);
  const item = heading?.closest('li');
  if (!item) throw new Error(`no entry for ${name}`);
  return item;
}

describe('ElementGlossary', () => {
  it("lists the main part's names by platform, iOS first, and the elements to use instead with links", () => {
    const container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    act(() => root?.render(<ElementGlossary example={example} />));

    const main = entry('Modal');
    const sections = [...main.querySelectorAll('h4')].map((h4) => h4.textContent);
    expect(sections).toEqual(['By platform', 'Use instead']);

    const byPlatform = [...main.querySelectorAll('h4')].find((h4) => h4.textContent === 'By platform');
    const platforms = [...(byPlatform?.nextElementSibling?.children ?? [])].map((row) => [
      row.querySelector('dt')?.textContent,
      row.querySelector('dd')?.firstChild?.textContent,
      row.querySelector('code')?.textContent,
    ]);
    expect(platforms).toEqual([
      ['iOS', 'Sheet', 'SwiftUI .sheet(isPresented:)'],
      ['Web', 'Modal dialog', 'HTML <dialog> with showModal()'],
    ]);

    // An element that left the library is left out instead of linking nowhere
    const links = [...main.querySelectorAll('ul a')];
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Bottom sheet', '/app/elements/bottom-sheet'],
    ]);
    expect(main.querySelector('ul li')?.textContent).toContain('On a phone, for a short list of choices.');

    expect(entry('Scrim').querySelector('h4')).toBeNull();
  });
});
