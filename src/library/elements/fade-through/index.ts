import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { fadeThroughSpecs } from './specs';

export const fadeThrough: LibraryExample = {
  id: 'fade-through',
  platform: 'elements',
  name: 'Fade through',
  kind: 'Unrelated screens',
  category: 'Motion',
  size: 'tall',
  inspiredBy: ['Google Clock', 'Material 3'],
  description:
    'A finger taps through the three destinations of an Android clock app’s navigation bar: each time, the page that’s there fades out almost at once and the next one fades in while it grows from 92% to its full size.',
  Component: lazyDemo(() => import('./FadeThrough'), 'FadeThrough'),
  specs: fadeThroughSpecs,
};
