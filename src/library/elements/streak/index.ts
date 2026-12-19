import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { streakSpecs } from './specs';

export const streak: LibraryExample = {
  id: 'streak',
  platform: 'elements',
  name: 'Streak',
  kind: 'Daily goal met',
  category: 'Micro-interactions',
  size: 'small',
  inspiredBy: ['Duolingo', 'Snapchat', 'Apple Fitness'],
  description:
    'A habit app’s streak card with a gray flame, 6 days and this week as dots: the moment today’s goal is met, the flame lights and grows, the count rolls to 7 and today’s dot fills with a small pop.',
  Component: lazyDemo(() => import('./Streak'), 'Streak'),
  specs: streakSpecs,
};
