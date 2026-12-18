import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { searchBarSpecs } from './specs';

export const searchBar: LibraryExample = {
  id: 'search-bar',
  platform: 'elements',
  name: 'Search bar',
  kind: 'Search with suggestions',
  category: 'Navigation',
  size: 'tall',
  inspiredBy: ['Amazon', 'Google Search'],
  description:
    'A store’s search bar: a click opens recent searches under it, and typing “hea” turns them into suggestions with the typed letters plain and the rest in bold, one of them scoped to a department. The arrow keys move down to it and Enter searches.',
  Component: lazyDemo(() => import('./SearchBar'), 'SearchBar'),
  specs: searchBarSpecs,
};
