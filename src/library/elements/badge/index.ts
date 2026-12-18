import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { badgeSpecs } from './specs';

export const badge: LibraryExample = {
  id: 'badge',
  platform: 'elements',
  name: 'Badge',
  kind: 'Count or dot',
  category: 'Feedback',
  size: 'small',
  inspiredBy: ['iOS tab bars', 'Material 3', 'WhatsApp'],
  description:
    'A messaging app’s tab bar: a red count on the Chats tab ticks up with a little bounce at each new message, up to 99+, a red dot appears on Activity, and a tinted “New” label marks a new feature in Settings.',
  Component: lazyDemo(() => import('./Badge'), 'Badge'),
  specs: badgeSpecs,
};
