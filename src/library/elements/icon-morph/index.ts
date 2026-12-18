import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { iconMorphSpecs } from './specs';

export const iconMorph: LibraryExample = {
  id: 'icon-morph',
  platform: 'elements',
  name: 'Icon morph',
  kind: 'Play, menu and save',
  category: 'Micro-interactions',
  size: 'small',
  inspiredBy: ['YouTube', 'Material Design'],
  description:
    'A podcast site’s mini player and menu button whose icons turn into the next one instead of swapping: play bends into pause, the plus into a check, the three lines of the menu into a ×, and back.',
  Component: lazyDemo(() => import('./IconMorph'), 'IconMorph'),
  specs: iconMorphSpecs,
};
