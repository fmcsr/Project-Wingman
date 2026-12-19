import { COMPOSE_SPRING, cubicBezier, IOS_SPRINGS, linearEasing, springEasing, springPhysics } from '../../../motion';
import type { Spring } from '../../../motion';

/*
 * The physics of a list's ends, worked out once for the demo and its specs. CSS transitions play it: each move is a
 * `linear()` easing sampled from the functions here, and distances are shares of the list's height (cqh) or px.
 *
 * iOS: past an edge, the content follows the finger through the rubber band formula, and comes back on SwiftUI's
 * smooth spring. A flick keeps going on its own momentum; if it reaches the end with speed to spare, the content runs
 * on past the edge on that speed and the same spring brings it back.
 *
 * Android 12+: the content stays put and stretches from the edge instead, by about as much; a flick that reaches the
 * end stops there and the content squeezes against it for a moment.
 */

/**
 * The well-known rubber band formula (Apple doesn't publish UIScrollView's own): how far the content goes for a pull
 * `distance` past the edge of a list `dimension` tall.
 */
export const RUBBER_BAND = 0.55;
export const rubberBand = (distance: number, dimension: number) =>
  (1 - 1 / ((distance * RUBBER_BAND) / dimension + 1)) * dimension;

/** The pull: the finger drags 36% of the list's height past its top, and the content follows by the formula. */
export const PULL = 0.36;
export const PULLED = rubberBand(PULL, 1);

/** Where the finger presses for the pull, as a share of the list's height from its top. */
export const PULL_FROM = 0.24;

/** The pull takes 900ms, the finger speeding up and slowing down as a hand does. */
export const PULL_MS = 900;
export const HAND = 'cubic-bezier(0.45, 0.05, 0.55, 0.95)';
const hand = cubicBezier(HAND);

/** The content's easing during the pull: at every moment, the rubber band of where the finger has got to. */
export const PULL_EASING = linearEasing((time) => rubberBand(PULL * hand(time), 1) / PULLED);

/** Let go, the content springs back on SwiftUI's smooth spring. */
export const RETURN_SPRING = IOS_SPRINGS.smooth;
export const RETURN = springEasing(RETURN_SPRING);

/**
 * A flick: the finger moves 90px in 80ms, speeding up all the way (as t²), and the content moves with it, so it
 * leaves the finger at twice the average speed: 2,250 px a second.
 */
export const FLICK_PX = 90;
export const FLICK_MS = 80;
export const FLICK_EASING = linearEasing((time) => time ** 2);
const FLICK_SPEED = (2 * FLICK_PX) / (FLICK_MS / 1000);

/** After the flick, the list glides on, its speed halving every 350ms (a time constant of half a second). */
export const MOMENTUM_SECONDS = 0.5;
export const HALF_LIFE_MS = Math.round(MOMENTUM_SECONDS * Math.LN2 * 1000);

/** The smooth spring's angular frequency: it's critically damped, so it never swings back past where it rests. */
const OMEGA = Math.sqrt(springPhysics(RETURN_SPRING).stiffness);

/**
 * The glide from where the flick lets go to the far end, for a list whose scroll range is `range` px: momentum until
 * the edge, then (on iOS) the speed left over carries the content past it, and the spring brings it back. The easing
 * goes past 1 for the overshoot. The demo's lists scroll about this far in most tiles; in others the same shape is
 * stretched or squeezed to fit.
 */
function glide(range: number, overshoot: boolean) {
  const distance = range - FLICK_PX;
  const hit = -MOMENTUM_SECONDS * Math.log(1 - distance / (FLICK_SPEED * MOMENTUM_SECONDS));
  const speedAtEdge = FLICK_SPEED * Math.exp(-hit / MOMENTUM_SECONDS);
  // Past the edge: x(t) = v·t·e^(−ωt), the critically damped spring set going at speed v; it peaks at t = 1/ω
  const past = (seconds: number) => speedAtEdge * seconds * Math.exp(-OMEGA * seconds);
  let settle = 1 / OMEGA;
  while (past(settle) > 0.3) settle += 0.001;
  const total = overshoot ? hit + settle : hit;
  const at = (seconds: number) =>
    seconds < hit
      ? FLICK_SPEED * MOMENTUM_SECONDS * (1 - Math.exp(-seconds / MOMENTUM_SECONDS))
      : distance + (overshoot ? past(seconds - hit) : 0);
  return {
    easing: linearEasing((time) => at(time * total) / distance),
    ms: Math.round(total * 1000),
    hitMs: Math.round(hit * 1000),
    overshootPx: Math.round(speedAtEdge / (OMEGA * Math.E)),
  };
}

/** iOS: the list scrolls about 600px, and the flick reaches the end with speed to spare. */
export const IOS_GLIDE = glide(600, true);

/** Android: its taller rows make the list scroll about 800px; the glide stops dead at the edge. */
export const ANDROID_GLIDE = glide(800, false);

/** Android's stretch: the content grows 10% from the pulled edge at the full pull, on the same curve as the iOS pull. */
export const STRETCH = 0.1;

/** Let go, the stretch relaxes on Compose's medium-low stiffness, without a bounce. */
export const RELAX_SPRING: Spring = {
  duration: (2 * Math.PI) / Math.sqrt(COMPOSE_SPRING.stiffness.mediumLow),
  bounce: 1 - COMPOSE_SPRING.dampingRatio.noBouncy,
};
export const RELAX = springEasing(RELAX_SPRING);

/**
 * A fling that reaches Android's edge: the speed goes into a stretch at that edge, 5% at its peak, which the same
 * spring takes back: x(t) = t·e^(−ωt), here as a share of its peak, rising and falling within one easing.
 */
export const ABSORB = 0.05;
const RELAX_OMEGA = Math.sqrt(springPhysics(RELAX_SPRING).stiffness);
const absorb = (seconds: number) => RELAX_OMEGA * Math.E * seconds * Math.exp(-RELAX_OMEGA * seconds);
let absorbSeconds = 1 / RELAX_OMEGA;
while (absorb(absorbSeconds) > 0.01) absorbSeconds += 0.001;
export const ABSORB_MS = Math.round(absorbSeconds * 1000);
export const ABSORB_PEAK_MS = Math.round(1000 / RELAX_OMEGA);
export const ABSORB_EASING = linearEasing((time) => absorb(time * absorbSeconds));
