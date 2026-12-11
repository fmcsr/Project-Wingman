import { lazy, Suspense } from 'react';
import { SignInPage } from './auth/SignInPage';
import { SignUpPage } from './auth/SignUpPage';
import { useUser } from './auth/session';
import { NotFoundPage } from './errors/NotFoundPage';
import { LandingPage } from './landing/LandingPage';
import { Redirect, usePath, useScrollOnNavigate } from './router';

// The signed-in area carries the whole library, so it loads separately and the landing page stays light
const Workspace = lazy(() => import('./workspace/Workspace').then((module) => ({ default: module.Workspace })));

/**
 * Pages: the landing page, sign-in and sign-up, the signed-in library and brief under /app, and a not-found page for
 * any other address; a trailing slash makes no difference.
 */
export function App() {
  const path = usePath();
  const user = useUser();
  useScrollOnNavigate(path);
  const segments = path.split('/').filter(Boolean);
  const [section, ...rest] = segments;

  if (section === 'app') {
    if (!user) return <Redirect to="/sign-in" />;
    return (
      <Suspense fallback={null}>
        <Workspace user={user} segments={rest} />
      </Suspense>
    );
  }

  switch (segments.join('/')) {
    case '':
      return <LandingPage />;
    case 'sign-in':
      return user ? <Redirect to="/app" /> : <SignInPage />;
    case 'sign-up':
      return user ? <Redirect to="/app" /> : <SignUpPage />;
    default:
      return <NotFoundPage />;
  }
}
