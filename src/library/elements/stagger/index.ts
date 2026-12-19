import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { staggerSpecs } from './specs';

export const stagger: LibraryExample = {
  id: 'stagger',
  platform: 'elements',
  name: 'Staggered animation',
  kind: 'A list arriving in order',
  category: 'Motion',
  size: 'tall',
  inspiredBy: ['Linear', 'iOS App Library'],
  description:
    'An issue tracker’s phone app. A finger taps the Backlog tab and its issues all arrive at once; then it taps Active and the rows arrive one by one, each fading in and rising a few pixels 30ms after the one above, so the eye runs down the list. Only the rows on screen wait their turn, and the whole list is in within 300ms.',
  Component: lazyDemo(() => import('./Stagger'), 'Stagger'),
  specs: staggerSpecs,
};
