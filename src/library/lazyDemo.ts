import { lazy } from 'react';
import type { ComponentType, LazyExoticComponent } from 'react';

/** A demo whose code loads the first time it's shown. Render it with `ExampleDemo`, which shows a placeholder meanwhile. */
export type LazyDemo = LazyExoticComponent<ComponentType>;

/**
 * Makes an example's demo load the first time it's shown, so the library's metadata (names, specs) stays small and a
 * page loads only the demos it shows: pass the import of the demo's file and the name it's exported under, e.g.
 * `lazyDemo(() => import('./TempoApp'), 'TempoApp')`.
 */
export function lazyDemo<Name extends string>(
  load: () => Promise<Record<NoInfer<Name>, ComponentType>>,
  name: Name,
): LazyDemo {
  return lazy(() => load().then((module) => ({ default: module[name] })));
}
