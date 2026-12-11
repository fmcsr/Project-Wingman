// @vitest-environment happy-dom
// The boundary is a React component, rendered into a DOM here.
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

type Modules = { boundary: typeof import('./ErrorBoundary'); errors: typeof import('./loadErrors') };

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

let container: HTMLElement;
let root: Root;
let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  sessionStorage.clear();
  container = document.createElement('div');
  root = createRoot(container);
  // React reports every error a boundary catches to the console; here they're expected
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  act(() => root.unmount());
  vi.restoreAllMocks();
});

/** Fresh copies of the boundary and of the module that knows whether the page is reloading. */
async function loadModules(): Promise<Modules> {
  vi.resetModules();
  const errors = await import('./loadErrors');
  const boundary = await import('./ErrorBoundary');
  return { boundary, errors };
}

/** Renders its text, or throws `error` instead. */
function Page({ error, text = 'The page' }: { error?: Error; text?: string }) {
  if (error) throw error;
  return <p>{text}</p>;
}

const fallback = (error: unknown) => <p role="alert">Failed: {error instanceof Error ? error.message : 'unknown'}</p>;

describe('ErrorBoundary', () => {
  it('shows its children while nothing fails', async () => {
    const { ErrorBoundary } = (await loadModules()).boundary;
    act(() =>
      root.render(
        <ErrorBoundary fallback={fallback}>
          <Page />
        </ErrorBoundary>,
      ),
    );
    expect(container.textContent).toBe('The page');
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('shows the fallback, with the error, in place of children that throw, and keeps the rest of the page', async () => {
    const { ErrorBoundary } = (await loadModules()).boundary;
    act(() =>
      root.render(
        <>
          <h1>Header</h1>
          <ErrorBoundary fallback={fallback}>
            <Page error={new Error('Boom')} />
          </ErrorBoundary>
        </>,
      ),
    );
    expect(container.querySelector('h1')?.textContent).toBe('Header');
    expect(container.querySelector('[role="alert"]')?.textContent).toBe('Failed: Boom');
  });

  it('tries its children again when the reset key changes, as when the visitor moves to another page', async () => {
    const { ErrorBoundary } = (await loadModules()).boundary;
    const render = (path: string, error?: Error) =>
      act(() =>
        root.render(
          <ErrorBoundary resetKey={path} fallback={fallback}>
            <Page error={error} text={path} />
          </ErrorBoundary>,
        ),
      );

    render('/app/web/ledger', new Error('Boom'));
    expect(container.textContent).toBe('Failed: Boom');

    // Same page, nothing new to try: the fallback stays
    render('/app/web/ledger');
    expect(container.textContent).toBe('Failed: Boom');

    render('/');
    expect(container.textContent).toBe('/');
  });

  it('shows its loading state instead of the fallback while the page reloads for a new deploy', async () => {
    const { boundary, errors } = await loadModules();
    const { ErrorBoundary } = boundary;
    const stop = errors.reloadOnPreloadError({ reload: () => {} });
    window.dispatchEvent(new Event('vite:preloadError', { cancelable: true }));
    expect(errors.isReloading()).toBe(true);

    act(() =>
      root.render(
        <ErrorBoundary fallback={fallback} reloading={<p>Loading</p>}>
          <Page error={new TypeError('Failed to fetch dynamically imported module: /assets/WaveApp-4uYQ7goa.js')} />
        </ErrorBoundary>,
      ),
    );
    expect(container.textContent).toBe('Loading');
    stop();
  });
});
