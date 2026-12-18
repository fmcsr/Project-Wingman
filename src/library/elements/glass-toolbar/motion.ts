import { IOS_SPRINGS, settlingTime, springPhysics } from '../../../motion';
import type { Spring } from '../../../motion';

/** Let go mid-swipe, the photos glide the rest of the way on SwiftUI's smooth spring, which doesn't overshoot. */
export const PAGE = IOS_SPRINGS.smooth;

/** Each piece of glass changes between its light and dark look on the same spring, as a quick crossfade. */
export const TONE = IOS_SPRINGS.smooth;

/** The space between two photos while they slide, in px. */
export const GAP = 16;

/**
 * Where a smooth spring that's let go `distance` px short of where it's going, already moving at `velocity` px a
 * second, is after `seconds`: the finger's speed carries into the glide. A spring that doesn't bounce is critically
 * damped, so the distance left is (d + (v + ωd)·t)·e^(−ωt), with ω from the spring's stiffness.
 */
export function glide(spring: Spring, distance: number, velocity: number, seconds: number) {
  const omega = Math.sqrt(springPhysics(spring).stiffness);
  return (distance + (velocity + omega * distance) * seconds) * Math.exp(-omega * seconds);
}

/** A spring as the page writes it: "spring 0.5 s, bounce 0 (settles in 735ms)". */
export function springText(spring: Spring) {
  const settles = Math.round(settlingTime(spring) * 1000);
  return `spring ${spring.duration} s, bounce ${spring.bounce} (settles in ${settles}ms)`;
}
