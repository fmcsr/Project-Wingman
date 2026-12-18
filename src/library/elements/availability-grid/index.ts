import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { availabilityGridSpecs } from './specs';

export const availabilityGrid: LibraryExample = {
  id: 'availability-grid',
  platform: 'elements',
  name: 'Availability grid',
  kind: 'Group scheduling',
  category: 'Productivity',
  size: 'big',
  inspiredBy: ['When2meet', 'Doodle'],
  description:
    'A group scheduling poll with days across and half hours down: you drag over the times you’re free, and the group’s grid beside it gets darker where more people are free. Hovering one of its slots lists who’s free and who’s busy.',
  Component: lazyDemo(() => import('./AvailabilityGrid'), 'AvailabilityGrid'),
  specs: availabilityGridSpecs,
};
