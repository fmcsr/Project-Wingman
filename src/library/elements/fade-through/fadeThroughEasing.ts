import { cubicBezier, linearEasing } from '../../../motion';

/**
 * Material's fade through as CSS easings, for opacity transitions that run the transition's whole duration.
 *
 * Material Components' FadeThroughProvider fades the outgoing screen out over the first 35% of the transition's
 * progress and the incoming one in over the rest, and that progress has already been through the transition's easing.
 * With the emphasized easing, 35% of the progress comes at about 15% of the time, so the outgoing screen is gone almost
 * at once. Both shared axis and fade through use it, as they do in Material Components.
 */
export const FADE_THROUGH_THRESHOLD = 0.35;

/** The share of the duration (0–1) by which a transition on `easing` has gone `threshold` of the way. */
export function thresholdTime(easing: string, threshold = FADE_THROUGH_THRESHOLD) {
  const progress = cubicBezier(easing);
  let low = 0;
  let high = 1;
  for (let step = 0; step < 32; step++) {
    const middle = (low + high) / 2;
    if (progress(middle) < threshold) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/**
 * The outgoing and incoming opacity easings for a transition on `easing`: `out` reaches the end at `threshold` of the
 * eased progress, `in` starts there. Sampled 60 times over the duration, as `linear()`.
 */
export function fadeThroughEasings(easing: string, threshold = FADE_THROUGH_THRESHOLD) {
  const progress = cubicBezier(easing);
  return {
    out: linearEasing((time) => Math.min(1, progress(time) / threshold)),
    in: linearEasing((time) => Math.max(0, (progress(time) - threshold) / (1 - threshold))),
  };
}
