import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { scrollEdgeEffectSpecs } from './specs';

export const scrollEdgeEffect: LibraryExample = {
  id: 'scroll-edge-effect',
  platform: 'elements',
  name: 'Scroll edge effect',
  kind: 'No hard line under the bar',
  category: 'Glass',
  size: 'tall',
  inspiredBy: ['iOS 26', 'Apple Maps'],
  description:
    'A list of saved places scrolls up under a navigation bar of glass buttons: instead of meeting a hard line, the rows blur and fade softly into the top edge, and the small title comes into the bar.',
  Component: lazyDemo(() => import('./ScrollEdgeEffect'), 'ScrollEdgeEffect'),
  specs: scrollEdgeEffectSpecs,
};
