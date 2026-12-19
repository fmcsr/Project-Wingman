import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { celebrationSpecs } from './specs';

export const celebration: LibraryExample = {
  id: 'celebration',
  platform: 'elements',
  name: 'Celebration',
  kind: 'Finishing a project',
  category: 'Feedback',
  size: 'tall',
  // About motion, outside the motion families: a brief with it asks how things should move
  motion: true,
  inspiredBy: ['Asana', 'Duolingo', 'Things 3'],
  description:
    'A project in a to-do app with one task left: checking it off sets off a short burst of confetti from its box in the accent and two grays, the progress pie closes and All done replaces the due date, then the screen settles and stays calm.',
  Component: lazyDemo(() => import('./Celebration'), 'Celebration'),
  specs: celebrationSpecs,
};
