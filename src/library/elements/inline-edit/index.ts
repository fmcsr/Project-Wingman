import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { inlineEditSpecs } from './specs';

export const inlineEdit: LibraryExample = {
  id: 'inline-edit',
  platform: 'elements',
  name: 'Inline edit',
  kind: 'Rename in place',
  category: 'Forms',
  size: 'wide',
  inspiredBy: ['Linear', 'Jira', 'Notion'],
  description:
    'A project’s name that’s plain text until it’s clicked: a gray background and a pencil under the pointer, then a field in the same place with the name selected, Enter to save and a small Saved check.',
  Component: lazyDemo(() => import('./InlineEdit'), 'InlineEdit'),
  specs: inlineEditSpecs,
};
