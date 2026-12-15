import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { scrubbableInputSpecs } from './specs';

export const scrubbableInput: LibraryExample = {
  id: 'scrubbable-input',
  platform: 'elements',
  name: 'Scrubbable input',
  kind: 'Drag to adjust',
  category: 'Forms',
  size: 'wide',
  inspiredBy: ['Figma', 'Photoshop'],
  description:
    'A design panel whose number fields change when their labels are dragged: the pointer turns into a two-way arrow, W counts up as a rectangle on the canvas widens live, then the rotation field tilts it.',
  Component: lazyDemo(() => import('./ScrubbableInput'), 'ScrubbableInput'),
  specs: scrubbableInputSpecs,
};
