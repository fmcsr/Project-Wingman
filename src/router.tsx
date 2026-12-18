import { useEffect, useRef, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import type { AnchorHTMLAttributes, MouseEvent } from 'react';

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

/** The page change running as a view transition, if any: only the latest one tidies up after itself. */
let running: ViewTransition | undefined;

/**
 * Changes the page as a view transition where the browser has them and motion is welcome: the old page fades out as
 * the new one rises into place while the header stays, and `picture` (an example's card) grows into the example's
 * page (global.css and ExamplePage.module.css). Otherwise the page just changes.
 */
function changePage(update: () => void, picture?: Element | null) {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update();
    return;
  }
  const root = document.documentElement;
  const named = picture instanceof HTMLElement ? picture : undefined;
  root.dataset.transition = 'page';
  named?.style.setProperty('view-transition-name', 'example-picture');
  const transition = document.startViewTransition(() => flushSync(update));
  running = transition;
  void transition.finished.finally(() => {
    named?.style.removeProperty('view-transition-name');
    if (running !== transition) return;
    running = undefined;
    delete root.dataset.transition;
  });
}

// The browser's back and forward buttons change the page the same way
if (typeof window !== 'undefined') window.addEventListener('popstate', () => changePage(notify));

/** The current path; updates on in-app navigation and on the browser's back and forward buttons. */
export function usePath() {
  return useSyncExternalStore(subscribe, () => window.location.pathname, () => '/');
}

type NavigateOptions = {
  /** Swaps the history entry instead of adding one (redirects, a search in the address). */
  replace?: boolean;
  /** Moves to the page with a transition, as a link does; a redirect or a sign-out just changes the page. */
  transition?: boolean;
  /** With `transition`: the picture that grows into the new page, such as an example's card. */
  picture?: Element | null;
};

/** Moves to another page of the app without reloading. */
export function navigate(to: string, { replace = false, transition = false, picture }: NavigateOptions = {}) {
  const { pathname, search, hash } = window.location;
  if (to === pathname + search + hash) return;
  const update = () => {
    window.history[replace ? 'replaceState' : 'pushState'](null, '', to);
    notify();
  };
  if (transition) changePage(update, picture);
  else update();
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  /** The picture that grows into the page the link opens, found from the link: an example's card, say. */
  picture?: (link: HTMLAnchorElement) => Element | null | undefined;
};

/**
 * A link that navigates inside the app for paths like `/sign-in`, changing the page with a transition. In-page anchors
 * (`#support`), external links and modified clicks (new tab, download) keep the browser's default behavior.
 */
export function Link({ href, onClick, picture, ...props }: LinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || !href.startsWith('/') || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || props.target) return;
    event.preventDefault();
    navigate(href, { transition: true, picture: picture?.(event.currentTarget) });
  };
  return <a href={href} onClick={handleClick} {...props} />;
}

/** Sends the visitor elsewhere right away, replacing the current history entry (e.g. a signed-out visit to /app). */
export function Redirect({ to }: { to: string }) {
  useEffect(() => navigate(to, { replace: true }), [to]);
  return null;
}

/** Sets the tab title while a page is shown. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

/** Asks search engines to leave the page out while it's shown (a not-found page, say). */
export function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.append(meta);
    return () => meta.remove();
  }, []);
}

/** After moving to another page, starts at the top, or at the `#section` in the link. The first load is left to the browser. */
export function useScrollOnNavigate(path: string) {
  const lastPath = useRef(path);

  useEffect(() => {
    if (lastPath.current === path) return;
    lastPath.current = path;
    const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [path]);
}

// The first load lasts until the visitor presses a key or a pointer. (`navigator.userActivation` can't tell: Chromium
// may count the page as activated before anything is pressed.)
let interacted = false;
if (typeof window !== 'undefined') {
  for (const type of ['keydown', 'pointerdown']) {
    window.addEventListener(type, () => (interacted = true), { capture: true, once: true });
  }
}

/**
 * When `page` changes, moves focus to the page's heading (`<h1 tabIndex={-1}>` in `<main>`) if the focused element left
 * with the old page, so the next Tab starts at the top of the new one and screen readers announce it. An element that
 * stays, like the library's tabs or the header's links, keeps focus. The first load is left to the browser: focus only
 * moves once the visitor has pressed a key or a pointer.
 *
 * App runs it for every path. The workspace and the page-sized messages run it too, as they can show up after the
 * address changes: once the workspace's code is in, or when something fails.
 */
export function useFocusOnNavigate(page: string) {
  useEffect(() => {
    if (!interacted) return;
    const focused = document.activeElement;
    if (focused && focused !== document.body) return;
    // preventScroll leaves the scroll position to useScrollOnNavigate
    document.querySelector<HTMLElement>('main h1[tabindex="-1"]')?.focus({ preventScroll: true });
  }, [page]);
}
