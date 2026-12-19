import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { successAnimationSpecs } from './specs';

export const successAnimation: LibraryExample = {
  id: 'success-animation',
  platform: 'elements',
  name: 'Success animation',
  kind: 'Payment',
  category: 'Feedback',
  size: 'small',
  // About motion, outside the motion families: a brief with it asks how things should move
  motion: true,
  inspiredBy: ['Stripe Checkout', 'Apple Pay'],
  description:
    'A payment sheet whose Pay $24.00 button answers a tap from start to finish: a bar fills it while the payment goes through, it turns green as a check draws itself, and a beat later the sheet settles into a receipt row.',
  Component: lazyDemo(() => import('./SuccessAnimation'), 'SuccessAnimation'),
  specs: successAnimationSpecs,
};
