// @vitest-environment happy-dom
// The session is kept in localStorage and read through a React hook, so this test needs a DOM.
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { User } from './session';

const KEY = 'pw-session';
const USER: User = { name: 'Ada', email: 'ada@example.com', provider: 'password' };

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

beforeEach(() => {
  localStorage.clear();
});

/**
 * Loads the session as a page would, with `saved` under its key, and keeps a component that reads the signed-in user
 * through `useUser` on the page. The session reads the saved value once, when it loads.
 */
async function openPage(saved?: string) {
  if (saved !== undefined) localStorage.setItem(KEY, saved);
  vi.resetModules();
  const { useUser } = await import('./session');
  const seen: { user: User | null } = { user: null };
  function Probe() {
    seen.user = useUser();
    return null;
  }
  const root = createRoot(document.createElement('div'));
  act(() => root.render(<Probe />));
  return { seen, close: () => act(() => root.unmount()) };
}

/** The user a page loaded with `saved` signs in, if any. */
async function userFrom(saved?: string) {
  const { seen, close } = await openPage(saved);
  close();
  return seen.user;
}

describe('session', () => {
  it('signs in the saved user', async () => {
    expect(await userFrom(JSON.stringify(USER))).toEqual(USER);
    expect(localStorage.getItem(KEY)).toBe(JSON.stringify(USER));
  });

  it('keeps only the fields it knows from a user saved with more', async () => {
    expect(await userFrom(JSON.stringify({ ...USER, avatar: 'ada.webp' }))).toEqual(USER);
  });

  it('is signed out with nothing saved', async () => {
    expect(await userFrom()).toBeNull();
  });

  // A malformed session used to crash the workspace (user.name.charAt) and keep the sign-in page out of reach
  it.each([
    ['without a name', { email: USER.email, provider: USER.provider }],
    ['without an email', { name: USER.name, provider: USER.provider }],
    ['without a provider', { name: USER.name, email: USER.email }],
    ['with a name that is a number', { ...USER, name: 42 }],
    ['with an email that is null', { ...USER, email: null }],
    ['with a name that is an object', { ...USER, name: { first: 'Ada' } }],
    ['with an unknown provider', { ...USER, provider: 'github' }],
    ['that is an array', [USER]],
    ['that is null', null],
    ['that is a number', 42],
    ['that is a string', 'Ada'],
    ['that is true', true],
  ])('treats a saved value %s as signed out and removes it', async (_, value) => {
    expect(await userFrom(JSON.stringify(value))).toBeNull();
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('treats a saved value that is not JSON as signed out and removes it', async () => {
    for (const saved of ['{"name": "Ada"', 'undefined', '']) {
      expect(await userFrom(saved), saved).toBeNull();
      expect(localStorage.getItem(KEY), saved).toBeNull();
    }
  });

  it("signs this tab out on another tab's value it can't read, but leaves that value to the other tab", async () => {
    const page = await openPage(JSON.stringify(USER));
    expect(page.seen.user).toEqual(USER);

    // Another tab, maybe on another version of the app, saves a session in a shape this one doesn't know
    const other = JSON.stringify({ email: USER.email });
    localStorage.setItem(KEY, other);
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: other }));
    });
    expect(page.seen.user).toBeNull();
    expect(localStorage.getItem(KEY)).toBe(other);
    page.close();
  });
});
