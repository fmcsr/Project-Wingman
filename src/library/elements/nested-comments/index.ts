import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { nestedCommentsSpecs } from './specs';

export const nestedComments: LibraryExample = {
  id: 'nested-comments',
  platform: 'elements',
  name: 'Nested comments',
  kind: 'Threaded discussion',
  category: 'Social',
  size: 'tall',
  inspiredBy: ['Reddit', 'Hacker News'],
  description:
    'A discussion where every reply sits indented under the comment it answers, joined to it by a thread line: a click on the line folds that branch into “3 more replies”, and votes and Reply sit under every comment.',
  Component: lazyDemo(() => import('./NestedComments'), 'NestedComments'),
  specs: nestedCommentsSpecs,
};
