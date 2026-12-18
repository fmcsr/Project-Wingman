import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { starRatingSpecs } from './specs';

export const starRating: LibraryExample = {
  id: 'star-rating',
  platform: 'elements',
  name: 'Star rating',
  kind: 'Score from one to five',
  category: 'Forms',
  size: 'wide',
  inspiredBy: ['App Store reviews', 'Airbnb', 'Amazon'],
  description:
    'Five stars to give a score: they fill up to the one under the pointer and a click sets it, with a word for what it means; beside them, the average so far with a partly filled star and how the ratings spread.',
  Component: lazyDemo(() => import('./StarRating'), 'StarRating'),
  specs: starRatingSpecs,
};
