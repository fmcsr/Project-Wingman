import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { reduceMotionSpecs } from './specs';

export const reduceMotion: LibraryExample = {
  id: 'reduce-motion',
  platform: 'elements',
  name: 'Reduce Motion',
  kind: 'Accessibility setting',
  category: 'Motion',
  size: 'wide',
  inspiredBy: ['iOS Settings › Accessibility › Motion', 'Android Remove animations'],
  description:
    'The same screen change with the system setting off and on: on the left phone a story card zooms open and its text slides up; a finger flips Reduce Motion on in Settings, between the phones, and on the right phone the same tap only cross-fades the story in. The phone the setting applies to is the bright one.',
  Component: lazyDemo(() => import('./ReduceMotion'), 'ReduceMotion'),
  specs: reduceMotionSpecs,
};
