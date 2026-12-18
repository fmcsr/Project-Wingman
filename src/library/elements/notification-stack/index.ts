import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { notificationStackSpecs } from './specs';

export const notificationStack: LibraryExample = {
  id: 'notification-stack',
  platform: 'elements',
  name: 'Notification stack',
  kind: 'Lock Screen notifications',
  category: 'iOS',
  size: 'tall',
  inspiredBy: ['iOS Lock Screen'],
  description:
    'Notifications at the bottom of the Lock Screen, grouped by app: each group shows its newest with the older ones tucked behind it. A tap opens a group into a list, and a swipe to the left uncovers Options and Clear, or clears it outright.',
  Component: lazyDemo(() => import('./NotificationStack'), 'NotificationStack'),
  specs: notificationStackSpecs,
};
