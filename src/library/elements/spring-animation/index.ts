import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { springAnimationSpecs } from './specs';

export const springAnimation: LibraryExample = {
  id: 'spring-animation',
  platform: 'elements',
  name: 'Spring animation',
  kind: 'Smooth, snappy and bouncy',
  category: 'Motion',
  size: 'wide',
  inspiredBy: ['SwiftUI', 'Material 3 Expressive'],
  description:
    'A finger flicks three identical photo cards up at once and lets go: SwiftUI’s smooth, snappy and bouncy springs carry them on at the finger’s speed, past their resting place as far as each one’s bounce allows, while each card’s position is drawn against time beside it; then the same flick back down.',
  Component: lazyDemo(() => import('./SpringAnimation'), 'SpringAnimation'),
  specs: springAnimationSpecs,
};
