import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { lightboxSpecs } from './specs';

export const lightbox: LibraryExample = {
  id: 'lightbox',
  platform: 'elements',
  name: 'Lightbox',
  kind: 'Photo viewer',
  category: 'Media',
  size: 'big',
  inspiredBy: ['Airbnb', 'Fancybox'],
  description:
    'A click on a photo in a stay’s grid grows it into a full-window viewer over a dark backdrop, with a counter, arrows, a caption and a strip of thumbnails; closing shrinks the photo back into its place.',
  Component: lazyDemo(() => import('./Lightbox'), 'Lightbox'),
  specs: lightboxSpecs,
};
