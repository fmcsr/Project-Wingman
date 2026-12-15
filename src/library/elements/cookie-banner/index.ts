import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { cookieBannerSpecs } from './specs';

export const cookieBanner: LibraryExample = {
  id: 'cookie-banner',
  platform: 'elements',
  name: 'Cookie banner',
  kind: 'Consent',
  category: 'Overlays',
  size: 'big',
  inspiredBy: ['GOV.UK', 'OneTrust'],
  description:
    'A consent card in the corner of a cabin-rental site: a sentence on what cookies are for, Reject all and Accept all with equal weight, and Customize, which folds out the categories with Necessary always on.',
  Component: lazyDemo(() => import('./CookieBanner'), 'CookieBanner'),
  specs: cookieBannerSpecs,
};
