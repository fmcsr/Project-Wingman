import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';

/*
 * The motion scale on the spec sheet: a design system's names for Material 3's values, shared by the demo and the
 * specs. Each token's sample plays it with a partner from the other half of the scale, as a real move would: the
 * durations with the standard curve, the curves with the duration that suits the move.
 */

export const DURATIONS = [
  { name: 'duration.short', material: 'short4', ms: MATERIAL_DURATION.short4, sample: 'chip' },
  { name: 'duration.medium', material: 'medium2', ms: MATERIAL_DURATION.medium2, sample: 'fade' },
  { name: 'duration.long', material: 'long2', ms: MATERIAL_DURATION.long2, sample: 'sheet' },
] as const;

const [short, medium, long] = DURATIONS;

export const EASINGS = [
  {
    name: 'easing.standard',
    material: 'standard',
    css: MATERIAL_EASING.standard,
    duration: medium,
    sample: 'switch',
  },
  {
    name: 'easing.emphasized.enter',
    material: 'emphasized decelerate',
    css: MATERIAL_EASING.emphasizedDecelerate,
    duration: long,
    sample: 'enter',
  },
  {
    name: 'easing.emphasized.exit',
    material: 'emphasized accelerate',
    css: MATERIAL_EASING.emphasizedAccelerate,
    duration: short,
    sample: 'exit',
  },
] as const;

/** The curve the durations' samples move on. */
export const DURATION_EASING = MATERIAL_EASING.standard;

/** A curve's four numbers, as `cubic-bezier()` takes them. */
export function bezierNumbers(css: string) {
  return css.slice('cubic-bezier('.length, -1);
}
