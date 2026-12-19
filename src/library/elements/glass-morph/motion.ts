import { IOS_SPRINGS, settlingTime } from '../../../motion';
import type { Spring } from '../../../motion';

/** The actions bud off the button on SwiftUI's bouncy spring: each drop overshoots its place a little and settles. */
export const OPEN = IOS_SPRINGS.bouncy;

/** They flow back into the button on the snappy spring: quicker, with only a slight overshoot. */
export const CLOSE = IOS_SPRINGS.snappy;

/** Let go, the two buttons pull apart on the bouncy spring, so the glass between them stretches and snaps. */
export const SPLIT = IOS_SPRINGS.bouncy;

/** The button gives under the finger, and comes back, on the snappy spring. */
export const PRESS = IOS_SPRINGS.snappy;

/** How far apart in time the three actions start: the farthest first when opening, the nearest first when closing. */
export const STAGGER_MS = 40;

/** How long the finger takes to push one button against the other. */
export const DRAG_MS = 500;

/**
 * How close two pieces of glass have to be to pull together, in px: the k of the smooth minimum the shapes are drawn
 * with. Shapes further apart than this stay apart; closer, a neck of glass grows between them until they're one.
 */
export const MERGE = 14;

/** A spring as the page writes it: "spring 0.5 s, bounce 0.3 (settles in 819ms)". */
export function springText(spring: Spring) {
  const settles = Math.round(settlingTime(spring) * 1000);
  return `spring ${spring.duration} s, bounce ${spring.bounce} (settles in ${settles}ms)`;
}
