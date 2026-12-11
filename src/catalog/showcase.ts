import { assistant } from './assistant';
import { commerce } from './commerce';
import { dashboard } from './dashboard';
import { marketing } from './marketing';
import { mobile } from './mobile';
import type { UiElementSpec } from './types';

/**
 * Elements of the five original examples (Acme, Orbit, Wave, Muse, Stride). They share one list because they
 * reuse each other's elements (avatar, nav link, icon button). Newer examples bring their own list.
 *
 * Imported from this file, not from the catalog's index: the index goes wherever an example is inspected, and this
 * list only with the pages that show the five (the landing page's comparisons and the library).
 */
export const showcaseSpecs: UiElementSpec[] = [...marketing, ...dashboard, ...mobile, ...assistant, ...commerce];
