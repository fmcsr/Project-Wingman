import { Suspense } from 'react';
import type { LibraryExample } from './types';

/**
 * An example's demo. Its code loads the first time it's shown (`lazyDemo`); until then an empty box stands in for it.
 * A phone or watch screen, a tile and a site preview keep their size without the demo, so nothing moves when it comes
 * in. The end-to-end tests wait until no box marked `data-demo-loading` is left.
 */
export function ExampleDemo({ example }: { example: LibraryExample }) {
  const { Component } = example;
  return (
    <Suspense fallback={<div data-demo-loading="" />}>
      <Component />
    </Suspense>
  );
}
