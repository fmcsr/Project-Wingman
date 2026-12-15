import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { magneticButtonSpecs } from './specs';

export const magneticButton: LibraryExample = {
  id: 'magnetic-button',
  platform: 'elements',
  name: 'Magnetic button',
  kind: 'Hover effect',
  category: 'Micro-interactions',
  size: 'wide',
  inspiredBy: ['Cuberto', 'iPadOS pointer'],
  description:
    'A round button that leans toward a pointer as it comes near, follows it while it’s over the button with its label moving a little further, and springs back with a wobble when it leaves.',
  Component: lazyDemo(() => import('./MagneticButton'), 'MagneticButton'),
  specs: magneticButtonSpecs,
};
