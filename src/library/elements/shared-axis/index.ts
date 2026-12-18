import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { sharedAxisSpecs } from './specs';

export const sharedAxis: LibraryExample = {
  id: 'shared-axis',
  platform: 'elements',
  name: 'Shared axis',
  kind: 'Steps in a sequence',
  category: 'Motion',
  size: 'tall',
  inspiredBy: ['Material 3', 'Android setup'],
  description:
    'A finger taps Next through a three-step checkout on Android and then Back to the start: each step slides out to the left as the next comes in from the right, both fading, and Back slides them the other way.',
  Component: lazyDemo(() => import('./SharedAxis'), 'SharedAxis'),
  specs: sharedAxisSpecs,
};
