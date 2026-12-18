import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { walletCardStackSpecs } from './specs';

export const walletCardStack: LibraryExample = {
  id: 'wallet-card-stack',
  platform: 'elements',
  name: 'Wallet card stack',
  kind: 'Cards in a wallet',
  category: 'iOS',
  size: 'tall',
  inspiredBy: ['Apple Wallet', 'Google Wallet'],
  description:
    'A wallet’s cards in an overlapping stack that shows only their top edges. A tap brings one card to the top with its balance and latest transactions, and the rest collapse into a pile at the bottom until a tap on it puts them back.',
  Component: lazyDemo(() => import('./WalletCardStack'), 'WalletCardStack'),
  specs: walletCardStackSpecs,
};
