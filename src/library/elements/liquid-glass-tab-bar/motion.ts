import { IOS_SPRINGS, settlingTime } from '../../../motion';
import type { Spring } from '../../../motion';

/**
 * The tab bar shrinks into a pill and grows back, and the accessory moves into its row and back up, on SwiftUI's
 * snappy spring: quick, with a slight overshoot that reads as liquid.
 */
export const MORPH = IOS_SPRINGS.snappy;

/** What fades in as the bar changes shape (the accessory's other layout) and out (the other tabs, the labels). */
export const FADE = IOS_SPRINGS.smooth;

/** A spring as the page writes it: "spring 0.5 s, bounce 0.15 (settles in 697ms)". */
export function springText(spring: Spring) {
  const settles = Math.round(settlingTime(spring) * 1000);
  return `spring ${spring.duration} s, bounce ${spring.bounce} (settles in ${settles}ms)`;
}
