import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { radialMenuSpecs } from './specs';

export const radialMenu: LibraryExample = {
  id: 'radial-menu',
  platform: 'elements',
  name: 'Radial menu',
  kind: 'Pie menu',
  category: 'Navigation',
  size: 'tall',
  inspiredBy: ['Pinterest', 'Blender', 'Path'],
  description:
    'A press and hold on a photo opens round actions in an arc around the finger; dragging toward one lights it with its name, since the direction picks it, not the distance, and letting go saves the photo.',
  Component: lazyDemo(() => import('./RadialMenu'), 'RadialMenu'),
  specs: radialMenuSpecs,
};
