import { Suspense } from 'react';
import { ErrorBoundary } from '../errors/ErrorBoundary';
import type { LibraryExample } from './types';
import styles from './ExampleDemo.module.css';

/**
 * An example's demo. Its code loads the first time it's shown (`lazyDemo`); until then an empty box stands in for it.
 * A phone or watch screen, a tile and a site preview keep their size without the demo, so nothing moves when it comes
 * in. The end-to-end tests wait until no box marked `data-demo-loading` is left.
 *
 * A demo that fails (its file didn't download, or it threw) shows a short note with Reload in its box instead, and the
 * rest of the page carries on.
 */
export function ExampleDemo({ example }: { example: LibraryExample }) {
  const { Component } = example;
  const loading = <div data-demo-loading="" />;
  return (
    <ErrorBoundary resetKey={Component} fallback={() => <DemoError />} reloading={loading}>
      <Suspense fallback={loading}>
        <Component />
      </Suspense>
    </ErrorBoundary>
  );
}

/** In place of a demo that failed: a note and a Reload button, filling the demo's box. */
function DemoError() {
  return (
    <div className={styles.failed} data-demo-failed="">
      <p>This example didn't load.</p>
      <button type="button" className={styles.reload} onClick={() => window.location.reload()}>
        Reload
      </button>
    </div>
  );
}
