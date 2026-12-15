import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { shareSheetSpecs } from './specs';

export const shareSheet: LibraryExample = {
  id: 'share-sheet',
  platform: 'elements',
  name: 'Share sheet',
  kind: 'Send to people and apps',
  category: 'iOS',
  size: 'tall',
  inspiredBy: ['iOS Safari', 'iOS Photos'],
  description:
    'The share button in a browser raises a sheet with the page’s preview, a row of people, a row of apps that scrolls sideways and a list of actions; Copy closes it and Copied shows.',
  Component: lazyDemo(() => import('./ShareSheet'), 'ShareSheet'),
  specs: shareSheetSpecs,
};
