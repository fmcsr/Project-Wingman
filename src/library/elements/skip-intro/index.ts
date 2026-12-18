import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { skipIntroSpecs } from './specs';

export const skipIntro: LibraryExample = {
  id: 'skip-intro',
  platform: 'elements',
  name: 'Skip intro button',
  kind: 'Skip and up next',
  category: 'Media',
  size: 'wide',
  inspiredBy: ['Netflix', 'Prime Video'],
  description:
    'During an episode’s intro a Skip Intro button sits in the lower right, and a click jumps past it; at the end the picture moves into a corner with the credits and a Next Episode button counts down, then plays.',
  Component: lazyDemo(() => import('./SkipIntro'), 'SkipIntro'),
  specs: skipIntroSpecs,
};
