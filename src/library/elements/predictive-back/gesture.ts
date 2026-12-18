import {
  COMPOSE_SPRING,
  cubicBezier,
  linearEasing,
  MATERIAL_DURATION,
  MATERIAL_EASING,
  springEasing,
  springProgress,
} from '../../../motion';
import type { Spring } from '../../../motion';

/*
 * Android's back animation between two screens, as Android 15 draws it by default: the gesture's progress (how far
 * the finger has come) goes through SystemUI's back gesture curve, and that drives the screens. While the finger is
 * down, the screen on top shrinks to 90% and moves towards the far edge, ending 8dp from it, with rounded corners,
 * and the screen it goes back to waits behind it, 96dp to the side and dimmed, shrinking with it. Let go and it either
 * springs back (cancelled) or finishes: the screen on top slides off and fades within the first fifth of the move
 * while the one behind grows to fill the screen, on Material's emphasized easing.
 */

/** SystemUI's back gesture curve: how the gesture's progress becomes the screens' */
export const GESTURE_CURVE = 'cubic-bezier(0.1, 0.1, 0, 1)';

/** The spring that brings the screen back when the gesture is cancelled: Android's medium stiffness, no bounce */
export const CANCEL_SPRING: Spring = {
  duration: (2 * Math.PI) / Math.sqrt(COMPOSE_SPRING.stiffness.medium),
  bounce: 1 - COMPOSE_SPRING.dampingRatio.noBouncy,
};

/** Letting go far enough finishes the back: 450ms on the emphasized easing, Material's long1 duration */
export const COMMIT_DURATION = MATERIAL_DURATION.long1;
export const COMMIT_EASING = MATERIAL_EASING.emphasized;

/** The screen on top is gone within this share of the finishing move's progress */
export const COMMIT_FADE = 0.2;

/** The screens' progress for the gesture's */
export const screenProgress = cubicBezier(GESTURE_CURVE);

/**
 * The easing for the screens while the finger moves from one progress to another on `fingerCurve`: the finger's
 * own motion, through the gesture curve, as a share of the screens' way from where they are to where they'll be.
 */
export function dragEasing(from: number, to: number, fingerCurve: string) {
  const finger = cubicBezier(fingerCurve);
  const start = screenProgress(from);
  const end = screenProgress(to);
  return linearEasing((time) => (screenProgress(from + (to - from) * finger(time)) - start) / (end - start));
}

/** The easing and the duration for the screens when a gesture let go at `from` is cancelled and springs back. */
export function cancelEasing(from: number) {
  const { duration } = springEasing(CANCEL_SPRING);
  const start = screenProgress(from);
  return {
    easing: linearEasing((time) => {
      const progress = from * (1 - springProgress(CANCEL_SPRING, (time * duration) / 1000));
      return 1 - screenProgress(progress) / start;
    }),
    duration,
  };
}

/** The easing for the top screen's fade when the back finishes: gone at `COMMIT_FADE` of the eased progress. */
export function commitFadeEasing() {
  const progress = cubicBezier(COMMIT_EASING);
  return linearEasing((time) => Math.min(1, progress(time) / COMMIT_FADE));
}
