import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { invisibleInkSpecs } from './specs';

export const invisibleInk: LibraryExample = {
  id: 'invisible-ink',
  platform: 'elements',
  name: 'Invisible ink',
  kind: 'Hidden message',
  category: 'iOS',
  size: 'wide',
  inspiredBy: ['iMessage', 'Telegram'],
  description:
    'A message hidden under a cloud of moving specks. Swiping over it shows the text where the finger passes, and the specks drift back over it a moment later, so a spoiler or a surprise isn’t read by accident.',
  Component: lazyDemo(() => import('./InvisibleInk'), 'InvisibleInk'),
  specs: invisibleInkSpecs,
};
