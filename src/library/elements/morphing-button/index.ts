import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { morphingButtonSpecs } from './specs';

export const morphingButton: LibraryExample = {
  id: 'morphing-button',
  platform: 'elements',
  name: 'Morphing button',
  kind: 'Button to panel',
  category: 'Micro-interactions',
  size: 'tall',
  inspiredBy: ['iOS 26', 'Family wallet'],
  description:
    'A round + button that stretches and rounds into a small New Reminder card along the bottom of the screen, its contents fading in once it settles; Add shrinks the card back into the button with a check.',
  Component: lazyDemo(() => import('./MorphingButton'), 'MorphingButton'),
  specs: morphingButtonSpecs,
};
