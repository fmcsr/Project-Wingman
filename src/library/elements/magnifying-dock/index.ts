import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { magnifyingDockSpecs } from './specs';

export const magnifyingDock: LibraryExample = {
  id: 'magnifying-dock',
  platform: 'elements',
  name: 'Magnifying dock',
  kind: 'App launcher',
  category: 'Micro-interactions',
  size: 'wide',
  inspiredBy: ['macOS Dock'],
  description:
    'A desktop dock whose icons swell as the pointer glides along it, the nearest most and its neighbors less, with the app’s name above it; a click bounces the icon while the app launches and gives it a running dot.',
  Component: lazyDemo(() => import('./MagnifyingDock'), 'MagnifyingDock'),
  specs: magnifyingDockSpecs,
};
