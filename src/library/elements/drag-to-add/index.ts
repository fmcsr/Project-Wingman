import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { dragToAddSpecs } from './specs';

export const dragToAdd: LibraryExample = {
  id: 'drag-to-add',
  platform: 'elements',
  name: 'Drag-to-add button',
  kind: 'Add button you place',
  category: 'Micro-interactions',
  size: 'tall',
  inspiredBy: ['Things 3'],
  description:
    'A round + in the corner of a list that can be dragged into it: the rows part where it hovers, and letting go puts a new item right there, open for typing.',
  Component: lazyDemo(() => import('./DragToAdd'), 'DragToAdd'),
  specs: dragToAddSpecs,
};
