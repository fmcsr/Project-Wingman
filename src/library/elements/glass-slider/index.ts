import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { glassSliderSpecs } from './specs';

export const glassSlider: LibraryExample = {
  id: 'glass-slider',
  platform: 'elements',
  name: 'Glass slider',
  kind: 'A knob that turns to glass in your hand',
  category: 'Glass',
  size: 'small',
  inspiredBy: ['iOS 26', 'iOS Settings'],
  description:
    'A brightness slider and a switch in iOS 26’s settings: held, a knob lifts into a larger lens of clear glass with the track showing through it, and let go, it settles back into a solid knob.',
  Component: lazyDemo(() => import('./GlassSlider'), 'GlassSlider'),
  specs: glassSliderSpecs,
};
