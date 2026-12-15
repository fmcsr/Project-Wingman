import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { speedDialSpecs } from './specs';

export const speedDial: LibraryExample = {
  id: 'speed-dial',
  platform: 'elements',
  name: 'Speed dial',
  kind: 'Floating action button menu',
  category: 'Navigation',
  size: 'tall',
  inspiredBy: ['Google Drive', 'Gmail', 'Material Design'],
  description:
    'A floating + button that opens a short menu of ways to add something: the + turns into an ×, the screen dims and labeled actions come up above it one after another, and tapping Upload runs it and closes the menu.',
  Component: lazyDemo(() => import('./SpeedDial'), 'SpeedDial'),
  specs: speedDialSpecs,
};
