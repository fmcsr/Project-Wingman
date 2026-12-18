import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { paginationSpecs } from './specs';

export const pagination: LibraryExample = {
  id: 'pagination',
  platform: 'elements',
  name: 'Pagination',
  kind: 'Numbered pages',
  category: 'Navigation',
  size: 'wide',
  inspiredBy: ['GitHub', 'Google Search', 'Online shops'],
  description:
    'The foot of a long list of issues, ten to a page: how many it shows of how many, then Previous, the page numbers with ellipses for the pages left out, and Next.',
  Component: lazyDemo(() => import('./Pagination'), 'Pagination'),
  specs: paginationSpecs,
};
