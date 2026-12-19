import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { taskCompletionSpecs } from './specs';

export const taskCompletion: LibraryExample = {
  id: 'task-completion',
  platform: 'elements',
  name: 'Task completion',
  kind: 'Checking off a to-do',
  category: 'Productivity',
  size: 'tall',
  // About motion, outside the motion families: a brief with it asks how things should move
  motion: true,
  inspiredBy: ['Things 3', 'Todoist'],
  description:
    'Today’s list in a to-do app: a tap fills a task’s circle and draws a check, the title strikes through and dims, and a beat later the row slides away as the list closes the gap, with Undo in a toast for a while after.',
  Component: lazyDemo(() => import('./TaskCompletion'), 'TaskCompletion'),
  specs: taskCompletionSpecs,
};
