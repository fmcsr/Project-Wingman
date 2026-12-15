import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { paywallSpecs } from './specs';

export const paywall: LibraryExample = {
  id: 'paywall',
  platform: 'elements',
  name: 'Paywall',
  kind: 'Subscription screen',
  category: 'Commerce',
  size: 'tall',
  inspiredBy: ['Blinkist', 'Headspace', 'Calm'],
  description:
    'A sleep app’s subscription screen with two plans and how the free trial goes from today to the day it’s billed: a tap on a locked story slides it up, and the finger picks the yearly plan and starts the trial.',
  Component: lazyDemo(() => import('./Paywall'), 'Paywall'),
  specs: paywallSpecs,
};
