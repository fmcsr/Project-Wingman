import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { tiltCardSpecs } from './specs';

export const tiltCard: LibraryExample = {
  id: 'tilt-card',
  platform: 'elements',
  name: 'Tilt card',
  kind: '3D hover effect',
  category: 'Micro-interactions',
  size: 'big',
  inspiredBy: ['Apple TV', 'Atropos'],
  description:
    'A show’s card on a TV app’s shelf that comes forward under the pointer and turns toward it in 3D, its photo and title shifting like layers at different depths under a soft sheen, then settles flat when the pointer leaves.',
  Component: lazyDemo(() => import('./TiltCard'), 'TiltCard'),
  specs: tiltCardSpecs,
};
