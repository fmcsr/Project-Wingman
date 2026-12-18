import { useLayoutEffect, useRef, useState } from 'react';
import type { User } from '../auth/session';
import { signOut } from '../auth/session';
import { BrandMark } from '../brand/BrandMark';
import { BriefPage } from '../brief/BriefPage';
import { useBriefItems } from '../brief/briefStore';
import { untilLanding } from '../brief/flyToBrief';
import { ErrorBoundary } from '../errors/ErrorBoundary';
import { PageError } from '../errors/PageError';
import { ThemeToggle } from '../landing/ThemeToggle';
import { findExample, isPlatform } from '../library';
import { Link, navigate, Redirect, useFocusOnNavigate } from '../router';
import { ExamplePage } from './ExamplePage';
import { Library } from './Library';
import { NotInLibrary } from './NotInLibrary';
import styles from './Workspace.module.css';

type WorkspaceProps = {
  user: User;
  /** The path's segments after /app: the library tab (or `brief`) and, optionally, an example id. */
  segments: string[];
};

/**
 * The brief's count on the header's Brief link. A new count rolls in, up as it grows and down as it shrinks, and the
 * badge lands with a small spring when an element is added; after Add to brief it waits for the check flying in. It
 * stays mounted at 0, so the first element rolls in too.
 */
function BriefCount({ count }: { count: number }) {
  const [counts, setCounts] = useState({ now: count, was: count });
  if (counts.now !== count) setCounts({ now: count, was: counts.now });
  const badge = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    badge.current?.style.setProperty('--wait', `${Math.round(untilLanding())}ms`);
  }, [counts.now]);

  if (counts.now === 0) return null;
  const roll = counts.now === counts.was ? undefined : counts.now > counts.was ? 'up' : 'down';
  return (
    // A new key for each count starts the animations over
    <span key={counts.now} ref={badge} className={styles.briefCount} data-roll={roll}>
      <span className={styles.countNow}>{counts.now}</span>
      {roll && counts.was > 0 && (
        <span className={styles.countWas} aria-hidden="true">
          {counts.was}
        </span>
      )}
      <span className="sr-only"> {counts.now === 1 ? 'element' : 'elements'}</span>
    </span>
  );
}

/**
 * The signed-in area: the library at /app/mobile, /app/web, /app/watch and /app/elements, each example at
 * /app/<platform>/<id>, and the brief at /app/brief; /app opens the first tab. Any other address says it isn't in the
 * library, and a page that fails says so in its place, under the header.
 */
export function Workspace({ user, segments }: WorkspaceProps) {
  const briefCount = useBriefItems().length;
  const page = segments.join('/');
  // App does this too, but when the workspace's code is still loading as the address changes, the page isn't there yet
  useFocusOnNavigate(page);
  if (segments.length === 0) return <Redirect to="/app/mobile" />;

  const leave = () => {
    signOut();
    navigate('/');
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={`container ${styles.headerInner}`}>
          <Link className={styles.brand} href="/" aria-label="Project Wingman, home">
            <BrandMark />
            <span className={styles.brandName}>Project Wingman</span>
          </Link>
          <div className={styles.actions}>
            <Link
              href="/app/brief"
              className={styles.briefLink}
              aria-current={page === 'brief' ? 'page' : undefined}
              data-brief-target
            >
              Brief
              <BriefCount count={briefCount} />
            </Link>
            <ThemeToggle />
            <span className={styles.user}>
              <span className={styles.avatar} aria-hidden="true">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className={styles.userName}>{user.name}</span>
            </span>
            <button type="button" className={styles.signOut} onClick={leave}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main>
        {import.meta.env.DEV && user.provider === 'dev' && (
          // TODO(before launch): remove with the dev account
          <div className="container">
            <p className={styles.devBanner}>
              <span>Dev only</span>
              Signed in with the dev account. Remove it before launch.
            </p>
          </div>
        )}
        <ErrorBoundary
          resetKey={page}
          fallback={(error) => (
            <div className="container">
              <PageError error={error} />
            </div>
          )}
        >
          <WorkspacePage segments={segments} />
        </ErrorBoundary>
      </main>
    </div>
  );
}

/** The page an address in the workspace leads to. */
function WorkspacePage({ segments: [tab, exampleId, ...rest] }: { segments: string[] }) {
  if (rest.length > 0) return <NotInLibrary />;
  if (tab === 'brief' && exampleId === undefined) return <BriefPage />;
  if (!isPlatform(tab)) return <NotInLibrary />;
  if (exampleId === undefined) return <Library platform={tab} />;
  const example = findExample(tab, exampleId);
  return example ? <ExamplePage key={example.id} example={example} /> : <NotInLibrary platform={tab} />;
}
