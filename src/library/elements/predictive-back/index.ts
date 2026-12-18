import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { predictiveBackSpecs } from './specs';

export const predictiveBack: LibraryExample = {
  id: 'predictive-back',
  platform: 'elements',
  name: 'Predictive back',
  kind: 'Back gesture',
  category: 'Motion',
  size: 'tall',
  inspiredBy: ['Android Settings', 'Material 3'],
  description:
    'A finger swipes in from the left edge of Android’s Display settings: the screen shrinks and moves with it, Settings waiting behind; dragged back and let go, it springs into place. A longer swipe lets go, and Display slides away as Settings fills the screen.',
  Component: lazyDemo(() => import('./PredictiveBack'), 'PredictiveBack'),
  specs: predictiveBackSpecs,
};
