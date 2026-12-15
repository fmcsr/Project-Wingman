import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { infiniteScrollSpecs } from './specs';

export const infiniteScroll: LibraryExample = {
  id: 'infinite-scroll',
  platform: 'elements',
  name: 'Infinite scroll',
  kind: 'Feed',
  category: 'Navigation',
  size: 'tall',
  inspiredBy: ['Threads', 'Instagram'],
  description:
    'A social feed that loads its next page as you reach the end: it scrolls down and loads twice by itself, then says you’re all caught up and offers Load more, which the pointer clicks.',
  Component: lazyDemo(() => import('./InfiniteScroll'), 'InfiniteScroll'),
  specs: infiniteScrollSpecs,
};
