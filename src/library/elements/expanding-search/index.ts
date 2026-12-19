import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { expandingSearchSpecs } from './specs';

export const expandingSearch: LibraryExample = {
  id: 'expanding-search',
  platform: 'elements',
  name: 'Expanding search',
  kind: 'Search that opens up',
  category: 'Navigation',
  size: 'wide',
  // About motion, outside the motion families: a brief with it asks how things should move
  motion: true,
  inspiredBy: ['Apple’s website', 'Material 3 search', 'Airbnb'],
  description:
    'A search icon in a header that grows into a field across it as the other items make room; suggestions drop in one by one as you type, and Cancel shrinks it back into the icon.',
  Component: lazyDemo(() => import('./ExpandingSearch'), 'ExpandingSearch'),
  specs: expandingSearchSpecs,
};
