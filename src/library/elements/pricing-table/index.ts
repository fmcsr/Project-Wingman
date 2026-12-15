import { lazyDemo } from '../../lazyDemo';
import type { LibraryExample } from '../../types';
import { pricingTableSpecs } from './specs';

export const pricingTable: LibraryExample = {
  id: 'pricing-table',
  platform: 'elements',
  name: 'Pricing table',
  kind: 'Plans and prices',
  category: 'Commerce',
  size: 'big',
  inspiredBy: ['Notion', 'Linear', 'Vercel'],
  description:
    'A task tracker’s three plans side by side under a Monthly/Yearly toggle with a Save 20% badge, the middle one highlighted as the most popular: switching to Yearly rolls every price down to the yearly one.',
  Component: lazyDemo(() => import('./PricingTable'), 'PricingTable'),
  specs: pricingTableSpecs,
};
