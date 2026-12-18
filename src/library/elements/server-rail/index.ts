import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { serverRailSpecs } from './specs';

export const serverRail: LibraryExample = {
  id: 'server-rail',
  platform: 'elements',
  name: 'Server rail',
  kind: 'Community switcher',
  category: 'Navigation',
  size: 'tall',
  inspiredBy: ['Discord', 'Slack'],
  description:
    'A narrow strip of round community icons down the left edge of a chat app: under the pointer an icon squares off and names itself, a pill on the edge marks unread and the open community, and a red count shows mentions.',
  Component: lazyDemo(() => import('./ServerRail'), 'ServerRail'),
  specs: serverRailSpecs,
};
