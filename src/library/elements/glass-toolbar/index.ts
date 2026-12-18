import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { glassToolbarSpecs } from './specs';

export const glassToolbar: LibraryExample = {
  id: 'glass-toolbar',
  platform: 'elements',
  name: 'Glass toolbar',
  kind: 'Readable over any photo',
  category: 'Glass',
  size: 'tall',
  inspiredBy: ['iOS 26', 'iOS Photos'],
  description:
    'A photo viewer with floating glass controls: a swipe brings a night photo in after a misty morning one, and each piece of glass turns from light with dark symbols to dark with white ones as the new photo passes under it.',
  Component: lazyDemo(() => import('./GlassToolbar'), 'GlassToolbar'),
  specs: glassToolbarSpecs,
};
