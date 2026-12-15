import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { drawerSpecs } from './specs';

export const drawer: LibraryExample = {
  id: 'drawer',
  platform: 'elements',
  name: 'Drawer',
  kind: 'Side panel',
  category: 'Overlays',
  size: 'big',
  inspiredBy: ['Stripe', 'Linear'],
  description:
    'A payments dashboard whose rows open a drawer from the right over a scrim: the amount and status beside a close button, the customer and details in the body, and the actions in a footer.',
  Component: lazyDemo(() => import('./Drawer'), 'Drawer'),
  specs: drawerSpecs,
};
