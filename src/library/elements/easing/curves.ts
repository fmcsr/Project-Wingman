import { cubicBezier, MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';

/** How long every move takes, whatever its curve: Material's long2, the time it gives an emphasized move. */
export const MOVE_MS = MATERIAL_DURATION.long2;

/**
 * The four curves side by side: as CSS writes them (`css`) and as the cubic Bézier behind each (`bezier`), which the
 * plots and the specs sample. The keywords' numbers are the ones CSS defines for them.
 */
export const CURVES = [
  { id: 'linear', name: 'Linear', css: 'linear', bezier: 'cubic-bezier(0, 0, 1, 1)' },
  { id: 'ease-in', name: 'Ease in', css: 'ease-in', bezier: 'cubic-bezier(0.42, 0, 1, 1)' },
  { id: 'ease-out', name: 'Ease out', css: 'ease-out', bezier: 'cubic-bezier(0, 0, 0.58, 1)' },
  { id: 'emphasized', name: 'Emphasized', css: MATERIAL_EASING.emphasized, bezier: MATERIAL_EASING.emphasized },
] as const;

export type CurveId = (typeof CURVES)[number]['id'];

/** The curve that suits each move: what arrives slows into place, what leaves speeds up as it goes. */
export const FITS = { arrive: 'ease-out', leave: 'ease-in' } as const satisfies Record<string, CurveId>;

/** A curve's four numbers, as `cubic-bezier()` takes them. */
export function bezierNumbers(bezier: string) {
  return bezier.slice('cubic-bezier('.length, -1);
}

/** How far along the way a curve has gone when `time` (0–1) of the move has passed, as a whole percent. */
export function progressAt(bezier: string, time: number) {
  return Math.round(cubicBezier(bezier)(time) * 100);
}

/** The curve as SVG path data on a 1000 × 1000 plot: time across, the way up (0 at the bottom, 1 at the top). */
export function curvePath(bezier: string) {
  const at = cubicBezier(bezier);
  const points = Array.from({ length: 101 }, (_, step) => `${step * 10} ${(1000 * (1 - at(step / 100))).toFixed(1)}`);
  return `M${points.join('L')}`;
}
