import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { colorPickerSpecs } from './specs';

export const colorPicker: LibraryExample = {
  id: 'color-picker',
  platform: 'elements',
  name: 'Color picker',
  kind: 'Fill color',
  category: 'Forms',
  size: 'tall',
  inspiredBy: ['Figma', 'Sketch'],
  description:
    'A design tool’s fill color: a click on the swatch opens the picker, the pointer drags in the saturation and brightness square, then along the hue slider, while the card on the canvas and the hex code follow, and picks a color saved in the file.',
  Component: lazyDemo(() => import('./ColorPicker'), 'ColorPicker'),
  specs: colorPickerSpecs,
};
