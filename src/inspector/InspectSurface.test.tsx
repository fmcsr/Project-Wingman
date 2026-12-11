// @vitest-environment happy-dom
// Focus order and the accessibility tree's inputs are DOM behavior, so this test needs a DOM.
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { UiElementSpec } from '../catalog';
import { InspectorLayerHost } from './InspectorLayer';
import { InspectSurface } from './InspectSurface';
import { nextTabbable, tabbablesIn } from './useInspectSurface';

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

let root: Root | null = null;

afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.replaceChildren();
});

/** Puts plain HTML on the page and returns a lookup by id. */
function html(markup: string) {
  document.body.innerHTML = markup;
  return (id: string) => {
    const element = document.getElementById(id);
    if (!element) throw new Error(`no #${id}`);
    return element;
  };
}

/** Presses a key on the focused element, as far as the page's handlers go (no browser default here). */
function press(key: string, { shift = false } = {}) {
  const event = new KeyboardEvent('keydown', { key, shiftKey: shift, bubbles: true, cancelable: true });
  act(() => {
    (document.activeElement ?? document.body).dispatchEvent(event);
  });
  return event;
}

describe('tab order helpers', () => {
  it('lists the elements Tab stops at, in page order', () => {
    const byId = html(`
      <div id="root">
        <button id="one">One</button>
        <a>No href</a>
        <a id="two" href="#two">Two</a>
        <button disabled>Disabled</button>
        <span id="three" tabindex="0">Three</span>
        <span tabindex="-1">Out of the order</span>
        <button style="display: none">Not laid out</button>
        <button style="visibility: hidden">Invisible</button>
        <div inert><button>Inert</button></div>
      </div>
    `);

    expect(tabbablesIn(byId('root')).map((element) => element.id)).toEqual(['one', 'two', 'three']);
  });

  it('finds the next stop after an element, outside it and what it skips', () => {
    const byId = html(`
      <a id="before" href="#">Before</a>
      <div id="start" tabindex="0"><button>Inside</button></div>
      <section id="balloon"><button>Close</button></section>
      <button style="display: none">Not laid out</button>
      <a id="after" href="#">After</a>
    `);

    expect(nextTabbable(byId('start'), byId('balloon'))?.id).toBe('after');
    expect(nextTabbable(byId('after'), byId('balloon'))).toBeNull();
  });
});

describe('InspectSurface', () => {
  const specs: UiElementSpec[] = [
    { id: 'alpha', name: 'Alpha', summary: 'The first part.', aliases: [], concepts: [] },
    { id: 'beta', name: 'Beta', summary: 'The second part.', aliases: [], concepts: [] },
  ];

  /**
   * One example between two links, its balloon on a layer after all three (as in a grid, where the layer comes after
   * every card): the order Tab would take without help is before, example, after, balloon.
   */
  function renderExample() {
    const container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    act(() =>
      root?.render(
        <InspectorLayerHost>
          <a href="#before">Before</a>
          <InspectSurface
            label="Demo"
            specs={specs}
            renderAction={(spec) => <button type="button">Add {spec.name} to brief</button>}
          >
            <span data-inspect="alpha">A</span>
            <span data-inspect="beta">B</span>
          </InspectSurface>
          <a href="#after">After</a>
        </InspectorLayerHost>,
      ),
    );
    const surface = container.querySelector<HTMLElement>('[aria-label="Demo, interactive example"]');
    if (!surface) throw new Error('no example');
    const balloon = () => container.querySelector<HTMLElement>('section[data-mode]');
    const button = (name: string) =>
      [...container.querySelectorAll('button')].find(
        (candidate) => (candidate.getAttribute('aria-label') ?? candidate.textContent) === name,
      );
    return { container, surface, balloon, button };
  }

  /** Focuses the example and pins the first element's details, as Tab and then Enter would. */
  function pinFirst(surface: HTMLElement) {
    act(() => surface.focus());
    press('Enter');
  }

  it('is an application named after the example and described by its keys', () => {
    const { surface } = renderExample();

    expect(surface.getAttribute('role')).toBe('application');
    expect(surface.tabIndex).toBe(0);
    const hint = document.getElementById(surface.getAttribute('aria-describedby') ?? '');
    expect(hint?.textContent).toMatch(/arrow keys.*Enter.*Tab.*Escape/);
  });

  it('takes Tab from the example into its pinned balloon, and Shift+Tab back', () => {
    const { surface, balloon, button } = renderExample();
    pinFirst(surface);
    expect(balloon()?.getAttribute('data-mode')).toBe('pinned');
    expect(balloon()?.textContent).toContain('Alpha');

    expect(press('Tab').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(button('Close details'));

    expect(press('Tab', { shift: true }).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(surface);
    // Back on the example, the details stay pinned, so Tab can go into them again
    expect(balloon()?.getAttribute('data-mode')).toBe('pinned');
    press('Tab');
    expect(document.activeElement).toBe(button('Close details'));
  });

  it('goes on from the balloon to what follows the example, closing the balloon', () => {
    const { surface, balloon, button } = renderExample();
    pinFirst(surface);
    press('Tab');

    // Between its own buttons the browser moves focus as usual
    expect(press('Tab').defaultPrevented).toBe(false);
    act(() => button('Add Alpha to brief')?.focus());

    expect(press('Tab').defaultPrevented).toBe(true);
    expect(document.activeElement?.getAttribute('href')).toBe('#after');
    expect(balloon()?.hidden).toBe(true);
  });

  it('closes the balloon with Escape and returns focus to the example', () => {
    const { surface, balloon, button } = renderExample();
    pinFirst(surface);
    press('Tab');
    act(() => button('Add Alpha to brief')?.focus());

    press('Escape');

    expect(balloon()?.hidden).toBe(true);
    expect(document.activeElement).toBe(surface);
  });

  it('leaves Tab alone while the details are only previewed', () => {
    const { surface, balloon } = renderExample();
    act(() => surface.focus());
    expect(balloon()?.getAttribute('data-mode')).toBe('preview');

    expect(press('Tab').defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(surface);
  });
});
