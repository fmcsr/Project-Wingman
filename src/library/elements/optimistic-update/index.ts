import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { optimisticUpdateSpecs } from './specs';

export const optimisticUpdate: LibraryExample = {
  id: 'optimistic-update',
  platform: 'elements',
  name: 'Optimistic update',
  kind: 'Sending without waiting',
  category: 'Feedback',
  size: 'wide',
  // About motion, outside the motion families: a brief with it asks how things should move
  motion: true,
  inspiredBy: ['iMessage', 'Slack', 'Linear'],
  description:
    'A sent message is in the thread at once, dimmed until the server has it; when one fails it stays where it was, marked “Not sent · Retry”, and a click on Retry sends it.',
  Component: lazyDemo(() => import('./OptimisticUpdate'), 'OptimisticUpdate'),
  specs: optimisticUpdateSpecs,
};
