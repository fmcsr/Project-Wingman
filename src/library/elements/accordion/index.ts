import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { accordionSpecs } from './specs';

export const accordion: LibraryExample = {
  id: 'accordion',
  platform: 'elements',
  name: 'Accordion',
  kind: 'FAQ',
  category: 'Navigation',
  size: 'tall',
  inspiredBy: ['Apple Support', 'Stripe'],
  description:
    'A store’s shipping and returns questions, each a row with a chevron: a click opens its answer as the panel grows and the chevron turns over, and the open one closes, so one is open at a time.',
  Component: lazyDemo(() => import('./Accordion'), 'Accordion'),
  specs: accordionSpecs,
};
