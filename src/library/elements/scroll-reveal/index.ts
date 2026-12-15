import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { scrollRevealSpecs } from './specs';

export const scrollReveal: LibraryExample = {
  id: 'scroll-reveal',
  platform: 'elements',
  name: 'Scroll reveal',
  kind: 'Scroll-linked text',
  category: 'Micro-interactions',
  size: 'big',
  inspiredBy: ['Apple'],
  description:
    'A product page’s statement paragraph whose words light up one after another, from gray to full ink, as the page scrolls, and go gray again when it scrolls back; below it, the next block slides up into view.',
  Component: lazyDemo(() => import('./ScrollReveal'), 'ScrollReveal'),
  specs: scrollRevealSpecs,
};
