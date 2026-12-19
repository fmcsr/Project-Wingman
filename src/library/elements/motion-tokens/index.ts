import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { motionTokensSpecs } from './specs';

export const motionTokens: LibraryExample = {
  id: 'motion-tokens',
  platform: 'elements',
  name: 'Motion tokens',
  kind: 'Named durations and curves',
  category: 'Motion',
  size: 'big',
  inspiredBy: ['Material 3', 'IBM Carbon', 'Fluent 2'],
  description:
    'The motion page of a design system’s docs: named durations (short, medium, long) and curves (standard, emphasized enter and exit) with Material 3’s values, each with a sample that plays it. A pointer plays a few rows in turn: a chip being selected, a sheet sliding up, a card coming in and one going out.',
  Component: lazyDemo(() => import('./MotionTokens'), 'MotionTokens'),
  specs: motionTokensSpecs,
};
