import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { emptyStateSpecs } from './specs';

export const emptyState: LibraryExample = {
  id: 'empty-state',
  platform: 'elements',
  name: 'Empty state',
  kind: 'Nothing left',
  category: 'Feedback',
  size: 'wide',
  inspiredBy: ['Linear', 'Gmail'],
  description:
    'A task list with the last task checked off: in place of the rows, a small line drawing, a headline, one line on what goes here, a New task button and a quieter link.',
  Component: lazyDemo(() => import('./EmptyState'), 'EmptyState'),
  specs: emptyStateSpecs,
};
