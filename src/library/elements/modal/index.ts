import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { modalSpecs } from './specs';

export const modal: LibraryExample = {
  id: 'modal',
  platform: 'elements',
  name: 'Modal',
  kind: 'Dialog',
  category: 'Overlays',
  size: 'big',
  inspiredBy: ['Linear', 'Jira'],
  description:
    'A project tracker’s New project dialog over a dimmed list: a title and a close button, a name field ready for typing, property chips, and Cancel beside the primary button.',
  Component: lazyDemo(() => import('./Modal'), 'Modal'),
  specs: modalSpecs,
};
