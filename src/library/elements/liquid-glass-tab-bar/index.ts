import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { liquidGlassTabBarSpecs } from './specs';

export const liquidGlassTabBar: LibraryExample = {
  id: 'liquid-glass-tab-bar',
  platform: 'elements',
  name: 'Liquid Glass tab bar',
  kind: 'Steps aside while you read',
  category: 'Glass',
  size: 'tall',
  inspiredBy: ['Apple News', 'Apple Music'],
  description:
    'A news feed under iOS 26’s floating glass tab bar, an audio story playing above it: scrolling down shrinks the bar into a pill and brings the player down beside it, and scrolling up brings both back.',
  Component: lazyDemo(() => import('./LiquidGlassTabBar'), 'LiquidGlassTabBar'),
  specs: liquidGlassTabBarSpecs,
};
