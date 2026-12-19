import { linearEasing } from '../../../motion';

/*
 * The three materials and the scroll under them, shared by the demo and its specs so the values quoted are the ones
 * drawn. Each material is a tint over a blur of what's behind, the blur saturated so colors come through as color
 * rather than gray; thicker ones tint more and blur further, so less of the content shows.
 */

export type Material = {
  id: 'thin' | 'regular' | 'thick';
  name: string;
  /** The part each material's bars are inspected as. */
  inspect: string;
  /** SwiftUI's material of the same name. */
  swiftUI: string;
  tint: { light: string; dark: string };
  /** How far the blur reaches, in px. */
  blur: number;
};

/** The same saturation for all three: the blur keeps the photos' colors, as the system materials do. */
export const SATURATE = '180%';

export const MATERIALS: Material[] = [
  {
    id: 'thin',
    name: 'Thin',
    inspect: 'frosted-glass-thin',
    swiftUI: '.thinMaterial',
    tint: { light: 'rgb(255 255 255 / 0.46)', dark: 'rgb(28 28 30 / 0.56)' },
    blur: 12,
  },
  {
    id: 'regular',
    name: 'Regular',
    inspect: 'frosted-glass',
    swiftUI: '.regularMaterial',
    tint: { light: 'rgb(255 255 255 / 0.68)', dark: 'rgb(28 28 30 / 0.74)' },
    blur: 20,
  },
  {
    id: 'thick',
    name: 'Thick',
    inspect: 'frosted-glass-thick',
    swiftUI: '.thickMaterial',
    tint: { light: 'rgb(248 248 248 / 0.88)', dark: 'rgb(24 24 26 / 0.9)' },
    blur: 30,
  },
];

/** The material as CSS, one theme's tint at a time. */
export const materialCss = (material: Material, theme: 'light' | 'dark') =>
  `${material.tint[theme]} · backdrop-filter: blur(${material.blur}px) saturate(${SATURATE})`;

/** The hairline where the content meets each bar. */
export const HAIRLINE = { light: 'rgb(0 0 0 / 0.3)', dark: 'rgb(255 255 255 / 0.15)' };

/** How long a flick takes to come to rest, in ms. */
export const FLICK_MS = 1200;

/** The flick's speed halves every this many ms: fast at first, then slowing to a stop, as a flicked list does. */
export const HALF_LIFE_MS = 200;

const DECAY = (Math.LN2 * FLICK_MS) / HALF_LIFE_MS;

/** Where a flick has got to at t (0–1) of its time: exponential decay, scaled to end exactly where it stops. */
export const FLICK_EASING = linearEasing((t) => (1 - Math.exp(-DECAY * t)) / (1 - Math.exp(-DECAY)));

/** How far the album is scrolled at each rest, as a share of the screen's height. */
export const OFFSETS = [0.28, 0.62, 0.96];
