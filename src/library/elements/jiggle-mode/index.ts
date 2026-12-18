import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { jiggleModeSpecs } from './specs';

export const jiggleMode: LibraryExample = {
  id: 'jiggle-mode',
  platform: 'elements',
  name: 'Jiggle mode',
  kind: 'Home Screen edit mode',
  category: 'iOS',
  size: 'tall',
  inspiredBy: ['iOS Home Screen'],
  description:
    'The Home Screen’s edit mode: after a long press every app icon jiggles, with a minus badge to remove it. Icons can be dragged to new places while the others make room, and a tap on Done stills them again.',
  Component: lazyDemo(() => import('./JiggleMode'), 'JiggleMode'),
  specs: jiggleModeSpecs,
};
