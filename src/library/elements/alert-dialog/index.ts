import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { alertDialogSpecs } from './specs';

export const alertDialog: LibraryExample = {
  id: 'alert-dialog',
  platform: 'elements',
  name: 'Alert dialog',
  kind: 'Confirmation',
  category: 'Overlays',
  size: 'tall',
  inspiredBy: ['iOS Reminders'],
  description:
    'A reminders app’s lists on an iPhone and the alert before one is deleted: a translucent panel over the dimmed screen with a question, a line on what it means, and Cancel beside a red Delete.',
  Component: lazyDemo(() => import('./AlertDialog'), 'AlertDialog'),
  specs: alertDialogSpecs,
};
