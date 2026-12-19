import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { glassMorphSpecs } from './specs';

export const glassMorph: LibraryExample = {
  id: 'glass-morph',
  platform: 'elements',
  name: 'Glass morph',
  kind: 'Splits and joins like drops',
  category: 'Glass',
  size: 'wide',
  inspiredBy: ['iOS 26', 'Apple Maps'],
  description:
    'Glass buttons over a map that behave like liquid: three actions bud off a plus button as drops of glass and flow back into it, and two buttons pushed together melt into one shape, then pull apart.',
  Component: lazyDemo(() => import('./GlassMorph'), 'GlassMorph'),
  specs: glassMorphSpecs,
};
