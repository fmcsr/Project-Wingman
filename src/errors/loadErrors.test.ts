// @vitest-environment happy-dom
// The reload listens for a window event and keeps its time in sessionStorage, so this test needs a DOM.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type LoadErrors = typeof import('./loadErrors');

/** A fresh copy of the module, as a new page would load it: it remembers it's reloading for as long as the page lasts. */
async function loadModule(): Promise<LoadErrors> {
  vi.resetModules();
  return import('./loadErrors');
}

/** What Vite's preload helper does when a file doesn't download: a cancelable `vite:preloadError` on the window. */
function failDownload() {
  const event = new Event('vite:preloadError', { cancelable: true });
  window.dispatchEvent(event);
  return event;
}

const START = Date.UTC(2026, 11, 11, 12);
let stopListening = () => {};

/** A page that listens with a stand-in for the reload, at the given time. */
async function openPage(now: number, reload = vi.fn()) {
  const errors = await loadModule();
  stopListening();
  stopListening = errors.reloadOnPreloadError({ reload, now: () => now });
  return { errors, reload };
}

beforeEach(() => {
  sessionStorage.clear();
});

afterEach(() => {
  stopListening();
  stopListening = () => {};
  vi.restoreAllMocks();
});

describe('isLoadError', () => {
  it("recognizes a file that didn't download, in each browser's words and Vite's", async () => {
    const { isLoadError } = await loadModule();
    const messages = [
      'Failed to fetch dynamically imported module: https://wingman.example/assets/Workspace-B0_RGTsG.js',
      'error loading dynamically imported module: https://wingman.example/assets/WaveApp-4uYQ7goa.js',
      'Importing a module script failed.',
      'Unable to preload CSS for https://wingman.example/assets/Workspace-CzKjlmhr.css',
    ];
    for (const message of messages) expect(isLoadError(new TypeError(message)), message).toBe(true);
  });

  it('takes anything else for a bug', async () => {
    const { isLoadError } = await loadModule();
    expect(isLoadError(new TypeError("Cannot read properties of undefined (reading 'charAt')"))).toBe(false);
    expect(isLoadError(new Error('Something else'))).toBe(false);
    // Only an Error counts: a thrown string or nothing at all says nothing about a download
    expect(isLoadError('Failed to fetch dynamically imported module')).toBe(false);
    expect(isLoadError(undefined)).toBe(false);
  });
});

describe('reloadOnPreloadError', () => {
  it('reloads the page once when a file fails, and lets the error through', async () => {
    const { errors, reload } = await openPage(START);
    expect(errors.isReloading()).toBe(false);

    const event = failDownload();
    expect(reload).toHaveBeenCalledTimes(1);
    expect(errors.isReloading()).toBe(true);
    expect(event.defaultPrevented).toBe(false);

    // More files failing before the page goes don't reload it again
    failDownload();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("doesn't reload again moments after reloading: the error shows instead", async () => {
    await openPage(START);
    failDownload();

    const { errors, reload } = await openPage(START + 5_000);
    failDownload();
    expect(reload).not.toHaveBeenCalled();
    expect(errors.isReloading()).toBe(false);
  });

  it('reloads again once the last reload is half a minute back', async () => {
    await openPage(START);
    failDownload();

    const { reload } = await openPage(START + 30_000);
    failDownload();
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("doesn't reload while offline, where the reload itself would fail", async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const { errors, reload } = await openPage(START);
    failDownload();
    expect(reload).not.toHaveBeenCalled();
    expect(errors.isReloading()).toBe(false);
  });

  it("doesn't reload when it can't note the time, which could make it reload over and over", async () => {
    vi.spyOn(sessionStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
    });
    const { reload } = await openPage(START);
    failDownload();
    expect(reload).not.toHaveBeenCalled();
  });

  it('stops listening when asked', async () => {
    const { reload } = await openPage(START);
    stopListening();
    failDownload();
    expect(reload).not.toHaveBeenCalled();
  });
});
