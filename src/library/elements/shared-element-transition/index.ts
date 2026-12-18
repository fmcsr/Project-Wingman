import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { sharedElementTransitionSpecs } from './specs';

export const sharedElementTransition: LibraryExample = {
  id: 'shared-element-transition',
  platform: 'elements',
  name: 'Shared element transition',
  kind: 'Photo to page',
  category: 'Motion',
  size: 'tall',
  inspiredBy: ['iOS Photos', 'Airbnb'],
  description:
    'A finger taps a saved place in an iPhone app’s grid: its photo flies out of the cell into the header of the place’s page while the grid fades into the page around it; the back button flies the photo down into its cell.',
  Component: lazyDemo(() => import('./SharedElementTransition'), 'SharedElementTransition'),
  specs: sharedElementTransitionSpecs,
};
