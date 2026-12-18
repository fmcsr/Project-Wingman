import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { carouselSpecs } from './specs';

export const carousel: LibraryExample = {
  id: 'carousel',
  platform: 'elements',
  name: 'Carousel',
  kind: 'Swipe through cards',
  category: 'Navigation',
  size: 'wide',
  inspiredBy: ['App Store', 'Airbnb', 'Material 3 carousel'],
  description:
    'A row of story cards in an app store, the next one peeking in at the edge: a swipe pulls the row along, it snaps so the next card lines up with the margin, and the page dots follow.',
  Component: lazyDemo(() => import('./Carousel'), 'Carousel'),
  specs: carouselSpecs,
};
