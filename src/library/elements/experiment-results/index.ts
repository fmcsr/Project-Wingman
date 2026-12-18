import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { experimentResultsSpecs } from './specs';

export const experimentResults: LibraryExample = {
  id: 'experiment-results',
  platform: 'elements',
  name: 'Experiment results',
  kind: 'A/B test scorecard',
  category: 'Data',
  size: 'big',
  inspiredBy: ['Statsig', 'Optimizely', 'Amplitude Experiment'],
  description:
    'An A/B test’s results, one row per metric, each lift drawn as a confidence interval around a zero line. As the sample fills the intervals narrow; once it’s in, the one clear of zero turns green and the decision reads Variant B wins on conversion.',
  Component: lazyDemo(() => import('./ExperimentResults'), 'ExperimentResults'),
  specs: experimentResultsSpecs,
};
