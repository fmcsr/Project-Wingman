import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { circularRevealSpecs } from './specs';

export const circularReveal: LibraryExample = {
  id: 'circular-reveal',
  platform: 'elements',
  name: 'Circular reveal',
  kind: 'Theme switch',
  category: 'Motion',
  size: 'small',
  inspiredBy: ['Android', 'Telegram'],
  description:
    'A tap on the theme button spreads the other theme out of it in a growing circle until it covers the screen; a second tap draws it back into the button.',
  Component: lazyDemo(() => import('./CircularReveal'), 'CircularReveal'),
  specs: circularRevealSpecs,
};
