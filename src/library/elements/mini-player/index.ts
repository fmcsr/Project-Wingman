import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { miniPlayerSpecs } from './specs';

export const miniPlayer: LibraryExample = {
  id: 'mini-player',
  platform: 'elements',
  name: 'Mini player',
  kind: 'Music that stays in reach',
  category: 'Media',
  size: 'tall',
  inspiredBy: ['Apple Music', 'Spotify'],
  description:
    'While an album plays, a glass bar with its cover, the song, play/pause and next stays above the tab bar as the list scrolls; a tap grows it into Now Playing and a swipe down puts it back.',
  Component: lazyDemo(() => import('./MiniPlayer'), 'MiniPlayer'),
  specs: miniPlayerSpecs,
};
