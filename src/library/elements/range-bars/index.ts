import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { rangeBarsSpecs } from './specs';

export const rangeBars: LibraryExample = {
  id: 'range-bars',
  platform: 'elements',
  name: 'Temperature range bars',
  kind: 'Ten-day forecast',
  category: 'Data',
  size: 'tall',
  inspiredBy: ['iOS Weather'],
  description:
    'A ten-day forecast where each day’s low and high are a bar on the week’s shared scale, colored by the temperatures it spans, with a dot for now on today’s: the bars grow out from their middles, and a swipe to a colder city brings bars in blues.',
  Component: lazyDemo(() => import('./RangeBars'), 'RangeBars'),
  specs: rangeBarsSpecs,
};
