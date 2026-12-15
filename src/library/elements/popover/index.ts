import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { popoverSpecs } from './specs';

export const popover: LibraryExample = {
  id: 'popover',
  platform: 'elements',
  name: 'Popover',
  kind: 'Anchored panel',
  category: 'Overlays',
  size: 'wide',
  inspiredBy: ['Linear', 'Notion'],
  description:
    'An issue list’s Display popover: a small panel anchored under its button by an arrow, with a List or Board choice, the ordering and a switch that shows completed issues behind it at once.',
  Component: lazyDemo(() => import('./Popover'), 'Popover'),
  specs: popoverSpecs,
};
