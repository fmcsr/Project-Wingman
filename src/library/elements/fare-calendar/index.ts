import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { fareCalendarSpecs } from './specs';

export const fareCalendar: LibraryExample = {
  id: 'fare-calendar',
  platform: 'elements',
  name: 'Fare calendar',
  kind: 'Flight dates',
  category: 'Travel',
  size: 'big',
  inspiredBy: ['Google Flights', 'Skyscanner'],
  description:
    'A flight search’s date picker with a round trip’s fare under every day and the low ones in green: picking the departure turns the fares into the whole trip for each return day, and the second pick shows the trip’s length and price.',
  Component: lazyDemo(() => import('./FareCalendar'), 'FareCalendar'),
  specs: fareCalendarSpecs,
};
