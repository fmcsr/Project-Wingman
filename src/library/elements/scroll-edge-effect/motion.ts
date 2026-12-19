import { IOS_SPRINGS, settlingTime } from '../../../motion';
import type { Spring } from '../../../motion';

/** The small title fades into the bar, and out of it, on SwiftUI's smooth spring, which doesn't overshoot. */
export const FADE = IOS_SPRINGS.smooth;

/** How long the finger takes to scroll the list up, and back down: a calm drag, about 230px a second. */
export const DRAG_MS = 900;

/**
 * When the small title starts to fade in, counted from the start of the scroll: by then the large title has moved
 * up under the bar. On the way back it fades out later, as the large title comes back out.
 */
export const TITLE_IN_MS = 300;
export const TITLE_OUT_MS = 600;

/** A spring as the page writes it: "spring 0.5 s, bounce 0 (settles in 735ms)". */
export function springText(spring: Spring) {
  const settles = Math.round(settlingTime(spring) * 1000);
  return `spring ${spring.duration} s, bounce ${spring.bounce} (settles in ${settles}ms)`;
}
