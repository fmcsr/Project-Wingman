/*
 * The app loads in pieces: the workspace and every demo have files of their own, fetched the first time they're
 * needed. A deploy replaces those files (their names carry a hash of their content), so a page opened before it asks
 * for files that are gone. A dropped connection fails the same way.
 */

// Chrome and Edge: "Failed to fetch dynamically imported module: <url>"; Firefox: "error loading dynamically imported
// module: <url>"; Safari: "Importing a module script failed."; Vite, for a stylesheet: "Unable to preload CSS for <url>"
const LOAD_ERROR = /dynamically imported module|Importing a module script failed|Unable to preload CSS/i;

/** Whether `error` is a file of the app's code or styles that didn't download, rather than a bug. */
export function isLoadError(error: unknown) {
  return error instanceof Error && LOAD_ERROR.test(error.message);
}

/** When the page last reloaded itself, in this tab's sessionStorage, so a reload that didn't help isn't repeated. */
const RELOADED_AT_KEY = 'pw-reloaded-at';
/** Another failure this soon after a reload isn't a deploy, and the page reloading again wouldn't fix it. */
const RELOAD_WINDOW_MS = 30_000;

let reloading = false;

/** Whether the page is reloading itself to pick up a deploy's new files (see `reloadOnPreloadError`). */
export function isReloading() {
  return reloading;
}

/** Notes the reload's time, unless the page already reloaded moments ago or can't keep the time. */
function claimReload(now: number) {
  try {
    const elapsed = now - Number(sessionStorage.getItem(RELOADED_AT_KEY));
    if (elapsed >= 0 && elapsed < RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(RELOADED_AT_KEY, String(now));
    return true;
  } catch {
    // Without storage a reload couldn't tell it had just happened, and could repeat forever
    return false;
  }
}

type ReloadOptions = {
  /** Reloads the page (tests pass a stand-in). */
  reload?: () => void;
  now?: () => number;
};

/**
 * Reloads the page once when Vite reports a file it couldn't download (`vite:preloadError`), which picks up the new
 * files after a deploy. Offline, or when the page already reloaded itself moments ago, it doesn't: the error boundary
 * then says what happened and offers Reload. Returns a function that stops listening.
 *
 * The error goes on to the boundary either way, which shows its loading state while the page reloads (`isReloading`).
 * Stopping it with `preventDefault()` would make the import resolve to nothing, which fails all the same.
 */
export function reloadOnPreloadError({ reload = () => window.location.reload(), now = Date.now }: ReloadOptions = {}) {
  const onPreloadError = () => {
    if (reloading || !navigator.onLine || !claimReload(now())) return;
    reloading = true;
    reload();
  };
  window.addEventListener('vite:preloadError', onPreloadError);
  return () => window.removeEventListener('vite:preloadError', onPreloadError);
}
