import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { rubberBandingSpecs } from './specs';

export const rubberBanding: LibraryExample = {
  id: 'rubber-banding',
  platform: 'elements',
  name: 'Rubber-banding',
  kind: 'Past the end of a list',
  category: 'Motion',
  size: 'tall',
  inspiredBy: ['iOS', 'Apple Maps'],
  description:
    'Recent places in a maps app on an iPhone: a finger drags the list past its top and the content follows less and less, then springs back; a flick sends it into the bottom, past it and back. Where there’s room, an Android phone beside it stretches instead.',
  Component: lazyDemo(() => import('./RubberBanding'), 'RubberBanding'),
  specs: rubberBandingSpecs,
};
