import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { tooltipSpecs } from './specs';

export const tooltip: LibraryExample = {
  id: 'tooltip',
  platform: 'elements',
  name: 'Tooltip',
  kind: 'Name on hover',
  category: 'Overlays',
  size: 'small',
  inspiredBy: ['Figma', 'GitHub', 'macOS'],
  description:
    'A design tool’s floating toolbar: resting the pointer on a tool shows a small dark label above it after a short delay, with the tool’s name and its key, and the next tool’s label shows at once.',
  Component: lazyDemo(() => import('./Tooltip'), 'Tooltip'),
  specs: tooltipSpecs,
};
