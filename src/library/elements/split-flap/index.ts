import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { splitFlapSpecs } from './specs';

export const splitFlap: LibraryExample = {
  id: 'split-flap',
  platform: 'elements',
  name: 'Split-flap display',
  kind: 'Departures board',
  category: 'Micro-interactions',
  size: 'wide',
  inspiredBy: ['Solari departure boards', 'Vestaboard'],
  description:
    'An airport departures board whose character modules flip through their drums to each new value, one after another from the left: a flight is delayed, another changes gate, and when one departs every row moves up.',
  Component: lazyDemo(() => import('./SplitFlap'), 'SplitFlap'),
  specs: splitFlapSpecs,
};
