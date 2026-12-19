import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { orderTrackerSpecs } from './specs';

export const orderTracker: LibraryExample = {
  id: 'order-tracker',
  platform: 'elements',
  name: 'Order tracker',
  kind: 'Delivery status',
  category: 'Commerce',
  size: 'tall',
  // About motion, outside the motion families: a brief with it asks how things should move
  motion: true,
  inspiredBy: ['Uber Eats', 'DoorDash', 'Domino’s Tracker'],
  description:
    'A food order that moves on by itself: the line fills down to each new step and its dot pulses once, the estimate rolls 4 minutes sooner as the courier’s dot rides the map to the door, and the last step turns into a check.',
  Component: lazyDemo(() => import('./OrderTracker'), 'OrderTracker'),
  specs: orderTrackerSpecs,
};
