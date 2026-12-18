import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { floatingReactionsSpecs } from './specs';

export const floatingReactions: LibraryExample = {
  id: 'floating-reactions',
  platform: 'elements',
  name: 'Floating reactions',
  kind: 'Live reactions',
  category: 'Social',
  size: 'tall',
  inspiredBy: ['Instagram Live', 'Facebook Live', 'Periscope'],
  description:
    'Watching a live video, a tap on the heart sends a heart floating up the side of the screen along a wavy path, among the hearts and emoji other viewers send, while comments come in at the bottom.',
  Component: lazyDemo(() => import('./FloatingReactions'), 'FloatingReactions'),
  specs: floatingReactionsSpecs,
};
