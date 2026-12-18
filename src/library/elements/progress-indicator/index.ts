import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { progressIndicatorSpecs } from './specs';

export const progressIndicator: LibraryExample = {
  id: 'progress-indicator',
  platform: 'elements',
  name: 'Progress indicator',
  kind: 'Bar, ring and spinner',
  category: 'Feedback',
  size: 'small',
  inspiredBy: ['Material 3', 'Google Drive'],
  description:
    'Three photos uploading one after another: a bar fills with the percentage of all of them, each photo’s ring fills while it goes up and turns into a check, and a spinner turns on the ones still waiting.',
  Component: lazyDemo(() => import('./ProgressIndicator'), 'ProgressIndicator'),
  specs: progressIndicatorSpecs,
};
