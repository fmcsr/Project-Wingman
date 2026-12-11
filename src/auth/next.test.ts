import { describe, expect, it } from 'vitest';
import { authHref, nextPath, safeNext } from './next';

const ORIGIN = 'https://wingman.example';

describe('safeNext', () => {
  it('takes a page of the workspace on this site, with its query and hash', () => {
    expect(safeNext('/app', ORIGIN)).toBe('/app');
    expect(safeNext('/app/', ORIGIN)).toBe('/app/');
    expect(safeNext('/app/elements', ORIGIN)).toBe('/app/elements');
    expect(safeNext('/app/web/ledger?view=board#pricing', ORIGIN)).toBe('/app/web/ledger?view=board#pricing');
    // As the browser would write it, so it matches the address once there
    expect(safeNext('/app/web/a b', ORIGIN)).toBe('/app/web/a%20b');
  });

  it('turns down other sites, however they are written', () => {
    for (const value of [
      'https://evil.example/app',
      'http://wingman.example/app',
      '//evil.example/app',
      '///evil.example/app',
      '/\\evil.example/app',
      '/\t/evil.example/app',
      '\t//evil.example/app',
      ' /app',
    ]) {
      expect(safeNext(value, ORIGIN), value).toBeNull();
    }
  });

  it('turns down schemes and anything that is not a path', () => {
    for (const value of ['javascript:alert(1)', 'JavaScript:alert(1)', 'data:text/html,hi', 'app/mobile', '', null]) {
      expect(safeNext(value, ORIGIN), String(value)).toBeNull();
    }
  });

  it('turns down pages outside the workspace, also when dots lead out of it', () => {
    for (const value of ['/', '/sign-in', '/sign-up?next=/app', '/application', '/app-old', '/app/../sign-in']) {
      expect(safeNext(value, ORIGIN), value).toBeNull();
    }
    expect(safeNext('/app/%2e%2e/sign-in', ORIGIN)).toBeNull();
  });
});

describe('nextPath', () => {
  it("reads the address's next parameter", () => {
    expect(nextPath('?next=/app/web/ledger', ORIGIN)).toBe('/app/web/ledger');
    expect(nextPath('?next=%2Fapp%2Fweb%2Fledger%3Fview%3Dboard', ORIGIN)).toBe('/app/web/ledger?view=board');
  });

  it('falls back to the workspace without one, or with one it turns down', () => {
    expect(nextPath('', ORIGIN)).toBe('/app');
    expect(nextPath('?next=', ORIGIN)).toBe('/app');
    expect(nextPath('?next=https://evil.example', ORIGIN)).toBe('/app');
    expect(nextPath('?next=//evil.example', ORIGIN)).toBe('/app');
    expect(nextPath('?next=/sign-up', ORIGIN)).toBe('/app');
  });
});

describe('authHref', () => {
  it('carries the page to come back to, with readable slashes', () => {
    expect(authHref('/sign-in', '/app/web/ledger')).toBe('/sign-in?next=/app/web/ledger');
    expect(authHref('/sign-up', '/app/elements')).toBe('/sign-up?next=/app/elements');
  });

  it("encodes the page's own query and hash, so they stay part of next", () => {
    const href = authHref('/sign-in', '/app/web/ledger?view=board&sort=new#pricing');
    expect(href).toBe('/sign-in?next=/app/web/ledger%3Fview%3Dboard%26sort%3Dnew%23pricing');
    expect(nextPath(new URL(href, ORIGIN).search, ORIGIN)).toBe('/app/web/ledger?view=board&sort=new#pricing');
  });

  it('leaves next out for the workspace itself, where everyone goes anyway', () => {
    expect(authHref('/sign-in', '/app')).toBe('/sign-in');
  });
});
