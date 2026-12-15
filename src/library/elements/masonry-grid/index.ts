import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { masonryGridSpecs } from './specs';

export const masonryGrid: LibraryExample = {
  id: 'masonry-grid',
  platform: 'elements',
  name: 'Masonry grid',
  kind: 'Photo feed',
  category: 'Media',
  size: 'big',
  inspiredBy: ['Pinterest', 'Unsplash'],
  description:
    'A photo feed in columns of cards as tall as their photos, each new card going to the shortest column: the cards fade in column by column, the pointer saves one, and more fill in at the bottom as the feed moves up.',
  Component: lazyDemo(() => import('./MasonryGrid'), 'MasonryGrid'),
  specs: masonryGridSpecs,
};
