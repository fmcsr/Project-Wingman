/** Where a visitor goes after signing in or up when the address doesn't say: the workspace, which opens its first tab. */
const WORKSPACE = '/app';

/**
 * The page a `next` parameter asks for, if it's one to send a visitor to after signing in: a path in the workspace
 * (`/app` or below it) on this site, with its query and hash. Anything else gives null: another site (`https://…`,
 * `//host`), a script (`javascript:…`), or a page outside the workspace.
 */
export function safeNext(value: string | null, origin: string): string | null {
  // A path starts with a single slash; `//host` and `/\host` lead to another site
  if (!value?.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return null;
  let url: URL;
  try {
    url = new URL(value, origin);
  } catch {
    return null;
  }
  // Resolving also settles what the browser would make of the rest (`/app/../sign-in`, a tab inside `/\t/host`)
  if (url.origin !== origin) return null;
  if (url.pathname !== WORKSPACE && !url.pathname.startsWith(`${WORKSPACE}/`)) return null;
  return url.pathname + url.search + url.hash;
}

/** The page to open after signing in or up: the address's `next` if it's safe (see `safeNext`), else the workspace. */
export function nextPath(search = window.location.search, origin = window.location.origin) {
  return safeNext(new URLSearchParams(search).get('next'), origin) ?? WORKSPACE;
}

/**
 * The sign-in or sign-up page's address, with `next`: the page in the workspace to open afterwards. The slashes stay as
 * they are (`/sign-in?next=/app/web/ledger`), and the workspace itself, where everyone goes anyway, is left out.
 */
export function authHref(page: '/sign-in' | '/sign-up', next: string) {
  if (next === WORKSPACE) return page;
  return `${page}?next=${encodeURIComponent(next).replaceAll('%2F', '/')}`;
}
