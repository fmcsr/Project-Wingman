import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { coachMarksSpecs } from './specs';

export const coachMarks: LibraryExample = {
  id: 'coach-marks',
  platform: 'elements',
  name: 'Coach marks',
  kind: 'Product tour',
  category: 'Overlays',
  size: 'big',
  inspiredBy: ['Notion', 'Ditto'],
  description:
    'A docs app’s first-run tour: a pulsing beacon on New page, then a spotlight on one control at a time with a card beside it, the step out of three, a line of help, Back and Next, and Skip tour.',
  Component: lazyDemo(() => import('./CoachMarks'), 'CoachMarks'),
  specs: coachMarksSpecs,
};
