import { IOS_SPRINGS, settlingTime } from '../../../motion';
import type { Spring } from '../../../motion';

/** A held knob lifts into glass, and settles back when it's let go, on SwiftUI's bouncy spring. */
export const LIFT = IOS_SPRINGS.bouncy;

/** A tapped switch's knob crosses to the other side on the snappy spring. */
export const TRAVEL = IOS_SPRINGS.snappy;

/** How much bigger a held knob grows: half again its size, and the track under it shows that much larger. */
export const LENS_SCALE = 1.5;

/** A spring as the page writes it: "spring 0.5 s, bounce 0.3 (settles in 819ms)". */
export function springText(spring: Spring) {
  const settles = Math.round(settlingTime(spring) * 1000);
  return `spring ${spring.duration} s, bounce ${spring.bounce} (settles in ${settles}ms)`;
}
