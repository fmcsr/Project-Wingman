import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { easingSpecs } from './specs';

export const easing: LibraryExample = {
  id: 'easing',
  platform: 'elements',
  name: 'Easing',
  kind: 'Speed over time',
  category: 'Motion',
  size: 'wide',
  inspiredBy: ['Material 3', 'Apple Human Interface Guidelines'],
  description:
    'The same move, a share sheet rising over a photo, run in the same 500ms with four curves side by side: linear, ease in, ease out and Material’s emphasized, each plotted with a playhead running along it. The sheets arrive and ease out is marked as the curve for arriving; they leave and ease in is marked as the curve for leaving.',
  Component: lazyDemo(() => import('./Easing'), 'Easing'),
  specs: easingSpecs,
};
