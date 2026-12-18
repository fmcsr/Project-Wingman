import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { naturalLanguageInputSpecs } from './specs';

export const naturalLanguageInput: LibraryExample = {
  id: 'natural-language-input',
  platform: 'elements',
  name: 'Natural-language input',
  kind: 'Quick add',
  category: 'Forms',
  size: 'wide',
  inspiredBy: ['Todoist', 'Fantastical'],
  description:
    'A to-do app’s quick add: “Coffee with Ali tomorrow 5pm #personal” types out, the date and the list light up in it as they’re understood, and the chips under it read them back; Enter adds “Coffee with Ali” for tomorrow at 5:00 PM.',
  Component: lazyDemo(() => import('./NaturalLanguageInput'), 'NaturalLanguageInput'),
  specs: naturalLanguageInputSpecs,
};
