import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { inlineAlertSpecs } from './specs';

export const inlineAlert: LibraryExample = {
  id: 'inline-alert',
  platform: 'elements',
  name: 'Inline alert',
  kind: 'Section message',
  category: 'Feedback',
  size: 'big',
  inspiredBy: ['GitHub', 'Atlassian'],
  description:
    'A billing page with its messages set right where they apply: a warning by the card that turns into a success, an error under the email that turns into a note, each with an icon, a title, a line, a link and a close button.',
  Component: lazyDemo(() => import('./InlineAlert'), 'InlineAlert'),
  specs: inlineAlertSpecs,
};
