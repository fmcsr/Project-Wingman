/**
 * A spring the way SwiftUI describes one, so the same two numbers mean the same motion everywhere: SwiftUI takes them
 * as they are, Compose and animation libraries as a stiffness and a damping ratio, and CSS as a `linear()` easing
 * sampled from the curve.
 */
export type Spring = {
  /** Seconds: the spring's pace, about how long it takes to settle when it doesn't bounce. */
  duration: number;
  /** 0 settles without overshooting, 0.15 overshoots a little and 0.3 clearly; below 0 it creeps in more slowly. */
  bounce: number;
};

/** The spring as physics with a mass of 1: the stiffness sets the pace and the damping ratio the bounce. */
export function springPhysics({ duration, bounce }: Spring) {
  const stiffness = ((2 * Math.PI) / duration) ** 2;
  const dampingRatio = bounce >= 0 ? 1 - bounce : 1 / (1 + bounce);
  return { mass: 1, stiffness, dampingRatio, damping: 2 * dampingRatio * Math.sqrt(stiffness) };
}

/**
 * How far along a spring that starts at rest is after `seconds`: 0 at the start, 1 where it's going, and above 1
 * while it overshoots.
 */
export function springProgress(spring: Spring, seconds: number) {
  const { stiffness, dampingRatio: ratio } = springPhysics(spring);
  const natural = Math.sqrt(stiffness);
  const decay = Math.exp(-ratio * natural * seconds);
  if (ratio < 1) {
    const damped = natural * Math.sqrt(1 - ratio * ratio);
    return 1 - decay * (Math.cos(damped * seconds) + ((ratio * natural) / damped) * Math.sin(damped * seconds));
  }
  if (ratio === 1) return 1 - decay * (1 + natural * seconds);
  const damped = natural * Math.sqrt(ratio * ratio - 1);
  return 1 - decay * (Math.cosh(damped * seconds) + ((ratio * natural) / damped) * Math.sinh(damped * seconds));
}

/** Seconds, to the millisecond, until the spring stays within `tolerance` of where it's going. */
export function settlingTime(spring: Spring, tolerance = 0.001) {
  let last = 0;
  for (let ms = 0; ms <= spring.duration * 10_000; ms++) {
    if (Math.abs(1 - springProgress(spring, ms / 1000)) > tolerance) last = ms;
  }
  return (last + 1) / 1000;
}

/**
 * The spring for CSS: a `linear()` easing sampled 60 times a second, and the milliseconds to run it for, by which
 * time it has settled. CSS can't hand a spring the speed of a finger; a demo that needs that runs `springProgress`
 * itself.
 */
export function springEasing(spring: Spring) {
  const seconds = settlingTime(spring);
  const steps = Math.max(2, Math.round(seconds * 60));
  const points = Array.from({ length: steps + 1 }, (_, step) =>
    step === steps ? 1 : Number(springProgress(spring, (step / steps) * seconds).toFixed(4)),
  );
  return { easing: `linear(${points.join(', ')})`, duration: Math.round(seconds * 1000) };
}
