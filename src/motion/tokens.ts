import type { Spring } from './spring';

/*
 * The motion values each platform ships with, in one place: the demos move with them, the specs quote them and the
 * brief writes them, so what a page says and what its demo does stay the same.
 */

/**
 * SwiftUI's named springs (`Animation.smooth`, `.snappy` and `.bouncy`), which most of iOS moves with: the same
 * pace, more bounce from one to the next.
 */
export const IOS_SPRINGS = {
  smooth: { duration: 0.5, bounce: 0 },
  snappy: { duration: 0.5, bounce: 0.15 },
  bouncy: { duration: 0.5, bounce: 0.3 },
} as const satisfies Record<string, Spring>;

/**
 * Material 3's easing curves (`md.sys.motion.easing.*`): emphasized for moves people should notice, standard for
 * small ones; decelerate for what arrives, accelerate for what leaves.
 */
export const MATERIAL_EASING = {
  emphasized: 'cubic-bezier(0.2, 0, 0, 1)',
  emphasizedDecelerate: 'cubic-bezier(0.05, 0.7, 0.1, 1)',
  emphasizedAccelerate: 'cubic-bezier(0.3, 0, 0.8, 0.15)',
  standard: 'cubic-bezier(0.2, 0, 0, 1)',
  standardDecelerate: 'cubic-bezier(0, 0, 0, 1)',
  standardAccelerate: 'cubic-bezier(0.3, 0, 1, 1)',
} as const;

/**
 * Material 3's durations in milliseconds (`md.sys.motion.duration.*`): short ones for small changes like a switch,
 * longer ones for bigger moves like a screen.
 */
export const MATERIAL_DURATION = {
  short1: 50,
  short2: 100,
  short3: 150,
  short4: 200,
  medium1: 250,
  medium2: 300,
  medium3: 350,
  medium4: 400,
  long1: 450,
  long2: 500,
  long3: 550,
  long4: 600,
  extraLong1: 700,
  extraLong2: 800,
  extraLong3: 900,
  extraLong4: 1000,
} as const;

/** Jetpack Compose's spring constants (`Spring.DampingRatio…` and `Spring.Stiffness…`). */
export const COMPOSE_SPRING = {
  dampingRatio: { highBouncy: 0.2, mediumBouncy: 0.5, lowBouncy: 0.75, noBouncy: 1 },
  stiffness: { high: 10_000, medium: 1_500, mediumLow: 400, low: 200, veryLow: 50 },
} as const;

/**
 * Wingman's own spring, for things that land in its interface: a count stepping up, a chip arriving at the brief.
 * Quicker than iOS's, with a small overshoot. `--spring` in src/styles/tokens.css is this spring as CSS.
 */
export const WINGMAN_SPRING: Spring = { duration: 0.4, bounce: 0.15 };
