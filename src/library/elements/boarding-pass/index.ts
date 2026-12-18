import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { boardingPassSpecs } from './specs';

export const boardingPass: LibraryExample = {
  id: 'boarding-pass',
  platform: 'elements',
  name: 'Boarding pass',
  kind: 'Pass in a wallet app',
  category: 'Travel',
  size: 'tall',
  inspiredBy: ['Apple Wallet', 'Airline apps'],
  description:
    'A flight’s pass on the phone, laid out to be read at the airport: the airports’ codes in large type, the seat and gate at the top, the rest of the flight’s details under them, and a code to scan at the gate. When the airline changes the gate, a notification says so and the pass shows the new one.',
  Component: lazyDemo(() => import('./BoardingPass'), 'BoardingPass'),
  specs: boardingPassSpecs,
};
