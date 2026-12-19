import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { frostedGlassSpecs } from './specs';

export const frostedGlass: LibraryExample = {
  id: 'frosted-glass',
  platform: 'elements',
  name: 'Frosted glass',
  kind: 'Classic blur material',
  category: 'Glass',
  size: 'wide',
  inspiredBy: ['iOS Control Center', 'macOS', 'Windows 11'],
  description:
    'The same photo album on three phone screens, its navigation bar and tab bar frosted in the thin, regular and thick materials: the photos scroll under the bars in a few flicks, light and dark ones passing through an even blur.',
  Component: lazyDemo(() => import('./FrostedGlass'), 'FrostedGlass'),
  specs: frostedGlassSpecs,
};
