import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { segmentedControlSpecs } from './specs';

export const segmentedControl: LibraryExample = {
  id: 'segmented-control',
  platform: 'elements',
  name: 'Segmented control',
  kind: 'Range switcher',
  category: 'Forms',
  size: 'small',
  inspiredBy: ['Apple Health', 'iOS', 'Material 3'],
  description:
    'A step counter’s Day, Week, Month and Year in one capsule track: tapping a segment slides the raised white one over to it, and the figure and the chart under it switch to that range.',
  Component: lazyDemo(() => import('./SegmentedControl'), 'SegmentedControl'),
  specs: segmentedControlSpecs,
};
