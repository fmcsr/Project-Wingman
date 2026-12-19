import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { followButtonSpecs } from './specs';

export const followButton: LibraryExample = {
  id: 'follow-button',
  platform: 'elements',
  name: 'Follow button',
  kind: 'Following someone',
  category: 'Social',
  size: 'small',
  // About motion, outside the motion families: a brief with it asks how things should move
  motion: true,
  inspiredBy: ['X', 'Instagram', 'GitHub'],
  description:
    'A tap on Follow grows the filled pill into an outlined Following with a check and rolls the follower count up by one; a second tap asks to confirm before it all goes back.',
  Component: lazyDemo(() => import('./FollowButton'), 'FollowButton'),
  specs: followButtonSpecs,
};
