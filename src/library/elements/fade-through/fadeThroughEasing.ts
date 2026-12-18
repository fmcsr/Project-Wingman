/**
 * Material's fade through as CSS easings, for opacity transitions that run the transition's whole duration.
 *
 * Material Components' FadeThroughProvider fades the outgoing screen out over the first 35% of the transition's
 * progress and the incoming one in over the rest, and that progress has already been through the transition's easing.
 * With the emphasized easing, 35% of the progress comes at about 15% of the time, so the outgoing screen is gone almost
 * at once. Both shared axis and fade through use it, as they do in Material Components.
 */
export const FADE_THROUGH_THRESHOLD = 0.35;

/** A `cubic-bezier(x1, y1, x2, y2)` easing as a function from time to progress, both 0–1. */
function cubicBezier(css: string) {
  const [x1, y1, x2, y2] = (css.match(/-?[\d.]+/g) ?? []).map(Number);
  const along = (t: number, a: number, b: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  return (time: number) => {
    // The curve's x grows with t, so halving the interval finds the t whose x is this time
    let low = 0;
    let high = 1;
    for (let step = 0; step < 32; step++) {
      const middle = (low + high) / 2;
      if (along(middle, x1, x2) < time) low = middle;
      else high = middle;
    }
    return along((low + high) / 2, y1, y2);
  };
}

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
  const sample = (fade: (progress: number) => number) =>
    `linear(${Array.from({ length: 61 }, (_, step) => Number(fade(progress(step / 60)).toFixed(4))).join(', ')})`;
  return {
    out: sample((value) => Math.min(1, value / threshold)),
    in: sample((value) => Math.max(0, (value - threshold) / (1 - threshold))),
  };
}
