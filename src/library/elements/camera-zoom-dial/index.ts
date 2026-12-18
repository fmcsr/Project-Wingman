import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { cameraZoomDialSpecs } from './specs';

export const cameraZoomDial: LibraryExample = {
  id: 'camera-zoom-dial',
  platform: 'elements',
  name: 'Camera zoom dial',
  kind: 'Lenses and zoom',
  category: 'Media',
  size: 'tall',
  inspiredBy: ['iPhone Camera', 'Pixel Camera'],
  description:
    'A camera’s lens buttons at the foot of the viewfinder: a tap jumps to a lens, and a touch and hold opens a curved dial that zooms smoothly in between, then folds back into the buttons.',
  Component: lazyDemo(() => import('./CameraZoomDial'), 'CameraZoomDial'),
  specs: cameraZoomDialSpecs,
};
