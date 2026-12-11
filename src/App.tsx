import { lazy, Suspense } from 'react';
import { authHref, nextPath } from './auth/next';
import { SignInPage } from './auth/SignInPage';
import { SignUpPage } from './auth/SignUpPage';
import { useUser } from './auth/session';
import { ErrorBoundary } from './errors/ErrorBoundary';
import { NotFoundPage } from './errors/NotFoundPage';
import { ErrorPage } from './errors/PageError';
import { LandingPage } from './landing/LandingPage';
import { Redirect, useFocusOnNavigate, usePath, useScrollOnNavigate } from './router';
import { WorkspaceLoading } from './workspace/WorkspaceLoading';

// The signed-in area carries the whole library, so it loads separately and the landing page stays light
const Workspace = lazy(() => import('./workspace/Workspace').then((module) => ({ default: module.Workspace })));

/**
 * Pages: the landing page, sign-in and sign-up, the signed-in library and brief under /app, and a not-found page for
 * any other address; a trailing slash makes no difference. A page that fails to load or render shows the error page in
 * its place, until the visitor moves to another one.
 */
export function App() {
  const path = usePath();
  useScrollOnNavigate(path);
  useFocusOnNavigate(path);
  const segments = path.split('/').filter(Boolean);

  return (
    <ErrorBoundary
      resetKey={path}
      fallback={(error) => <ErrorPage error={error} />}
      // When the workspace's file is gone after a deploy, its loading state stays up while the page reloads
      reloading={segments[0] === 'app' ? <WorkspaceLoading /> : null}
    >
      <Page segments={segments} />
    </ErrorBoundary>
  );
}

/** The page for the path's segments (`['app', 'web', 'ledger']`). */
function Page({ segments }: { segments: string[] }) {
  const user = useUser();
  const [section, ...rest] = segments;

  if (section === 'app') {
    if (!user) {
      // Signing in leads back here, so a shared link or the landing page's "Explore all elements" isn't lost
      const { pathname, search, hash } = window.location;
      return <Redirect to={authHref('/sign-in', pathname + search + hash)} />;
    }
    return (
      <Suspense fallback={<WorkspaceLoading />}>
        <Workspace user={user} segments={rest} />
      </Suspense>
    );
  }

  switch (segments.join('/')) {
    case '':
      return <LandingPage />;
    case 'sign-in':
      return user ? <Redirect to={nextPath()} /> : <SignInPage />;
    case 'sign-up':
      return user ? <Redirect to={nextPath()} /> : <SignUpPage />;
    default:
      return <NotFoundPage />;
  }
}
