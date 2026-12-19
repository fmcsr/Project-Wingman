import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { flyToCartSpecs } from './specs';

export const flyToCart: LibraryExample = {
  id: 'fly-to-cart',
  platform: 'elements',
  name: 'Fly to cart',
  kind: 'Adding to the bag',
  category: 'Commerce',
  size: 'tall',
  // About motion, outside the motion families: a brief with it asks how things should move
  motion: true,
  inspiredBy: ['Fashion shopping apps', 'Shopify stores'],
  description:
    'A fashion shop’s product page where Add to bag lifts a small copy of the product photo, which flies on a curve to the bag in the top bar; the bag bounces and its count rolls from 2 to 3.',
  Component: lazyDemo(() => import('./FlyToCart'), 'FlyToCart'),
  specs: flyToCartSpecs,
};
