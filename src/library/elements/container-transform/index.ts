import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { containerTransformSpecs } from './specs';

export const containerTransform: LibraryExample = {
  id: 'container-transform',
  platform: 'elements',
  name: 'Container transform',
  kind: 'Card to screen',
  category: 'Motion',
  size: 'tall',
  inspiredBy: ['Material 3 (Reply)', 'Google Keep'],
  description:
    'A finger taps an email’s card in an Android inbox: the card grows into the email’s own screen, its corners straightening and its tint turning into the screen’s color while the email fades in over it; the back arrow shrinks it into its place in the list.',
  Component: lazyDemo(() => import('./ContainerTransform'), 'ContainerTransform'),
  specs: containerTransformSpecs,
};
