import { linearEasing, springPhysics } from '../../../motion';
import type { Spring } from '../../../motion';

/*
 * A flick handing over to a spring, as SwiftUI does when a drag ends: the finger drags the card, speeding up, and lets
 * go; from there the spring takes the card the rest of the way, starting where the finger left it and as fast as the
 * finger was going, so the motion never jumps or stalls at the hand-off. Positions are shares of the way, 0 where the
 * card starts and 1 where it comes to rest.
 */

/** How far the finger drags the card before it lets go. */
export const RELEASE_AT = 0.24;

/** How long the finger drags, in ms: a quick flick, speeding up all the way (its position grows as time cubed). */
export const FLICK_MS = 90;

/** The finger's speed as it lets go, in lengths of the way per second: 8, about 1,000 points a second on a phone. */
export const RELEASE_SPEED = (3 * RELEASE_AT) / (FLICK_MS / 1000);

/** How much of the move the curves show, in ms: the flick and the springs until all three have all but settled. */
export const PLOT_MS = 800;

/** Where a spring let go at `from`, moving at `speed`, is `seconds` later. */
function springFrom(spring: Spring, from: number, speed: number, seconds: number) {
  const { stiffness, dampingRatio } = springPhysics(spring);
  const natural = Math.sqrt(stiffness);
  // How far from rest it is, and how that distance shrinks: an oscillation that dies away, or none at all
  const offset = from - 1;
  const decay = Math.exp(-dampingRatio * natural * seconds);
  if (dampingRatio < 1) {
    const damped = natural * Math.sqrt(1 - dampingRatio * dampingRatio);
    const sine = (speed + dampingRatio * natural * offset) / damped;
    return 1 + decay * (offset * Math.cos(damped * seconds) + sine * Math.sin(damped * seconds));
  }
  return 1 + decay * (offset + (speed + natural * offset) * seconds);
}

/** Where the card is `ms` after the finger starts to move: in the finger's hand, then on the spring. */
export function flickPosition(spring: Spring, ms: number) {
  if (ms <= FLICK_MS) return RELEASE_AT * (ms / FLICK_MS) ** 3;
  return springFrom(spring, RELEASE_AT, RELEASE_SPEED, (ms - FLICK_MS) / 1000);
}

/** The furthest past its resting place the card goes, as a share of the way. */
export function overshoot(spring: Spring) {
  let furthest = 1;
  for (let ms = FLICK_MS; ms <= PLOT_MS; ms++) furthest = Math.max(furthest, flickPosition(spring, ms));
  return furthest - 1;
}

/** Ms from the finger letting go until the card stays within half a percent of its resting place. */
export function settlesAfter(spring: Spring) {
  let last = FLICK_MS;
  for (let ms = FLICK_MS; ms <= PLOT_MS * 2; ms++) {
    if (Math.abs(flickPosition(spring, ms) - 1) > 0.005) last = ms;
  }
  return last + 1 - FLICK_MS;
}

/** The whole move as a CSS easing over PLOT_MS: the card runs it with a transition, as the curve shows it. */
export function flickEasing(spring: Spring) {
  return linearEasing((time) => flickPosition(spring, time * PLOT_MS));
}

/**
 * The curves as SVG path data on a 1000 × 1000 plot: time across (PLOT_MS in all) and the way up, 0 at the bottom and
 * 1 at the top, so going past the resting place draws above the plot. `fill` closes each stretch past the top into a
 * shape, for shading the overshoot.
 */
export function flickCurve(spring: Spring) {
  const points: [number, number][] = [];
  for (let ms = 0; ms <= PLOT_MS; ms += 4) points.push([(ms / PLOT_MS) * 1000, 1000 * (1 - flickPosition(spring, ms))]);
  const line = `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

  let fill = '';
  let open = false;
  for (const [x, y] of points) {
    if (y < 0 && !open) {
      fill += `M${x.toFixed(1)} 0`;
      open = true;
    }
    if (open) fill += `L${x.toFixed(1)} ${y.toFixed(1)}`;
    if (y >= 0 && open) {
      fill += `L${x.toFixed(1)} 0Z`;
      open = false;
    }
  }
  if (open) fill += 'L1000 0Z';
  return { line, fill };
}
