import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { circleToSearchSpecs } from './specs';

export const circleToSearch: LibraryExample = {
  id: 'circle-to-search',
  platform: 'elements',
  name: 'Circle to Search',
  kind: 'Search what’s on screen',
  category: 'Navigation',
  size: 'tall',
  inspiredBy: ['Android (Google, Samsung)'],
  description:
    'A finger holds an Android phone’s navigation handle over a post of a pair of sneakers: the screen dims, a circle drawn around the sneakers leaves a white line that turns into four corners around them, and a sheet of the same sneakers from different stores slides up.',
  Component: lazyDemo(() => import('./CircleToSearch'), 'CircleToSearch'),
  specs: circleToSearchSpecs,
};
