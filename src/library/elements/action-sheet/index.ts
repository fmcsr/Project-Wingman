import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { actionSheetSpecs } from './specs';

export const actionSheet: LibraryExample = {
  id: 'action-sheet',
  platform: 'elements',
  name: 'Action sheet',
  kind: 'Choices from the bottom',
  category: 'iOS',
  size: 'tall',
  inspiredBy: ['iOS Photos', 'iOS Mail'],
  description:
    'A tap on the trash in a photo viewer dims the screen and raises a set of choices from the bottom: a gray message, Remove from Album, Delete Photo in red, and Cancel on a button of its own.',
  Component: lazyDemo(() => import('./ActionSheet'), 'ActionSheet'),
  specs: actionSheetSpecs,
};
