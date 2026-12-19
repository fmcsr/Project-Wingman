import { IOS_SPRINGS, MATERIAL_DURATION, springEasing } from '../../../motion';

/*
 * The two ways the story opens, shared by the demo and the specs: with full motion the card zooms open on SwiftUI's
 * smooth spring, which doesn't overshoot, and its text slides up; with Reduce Motion on, the story cross-fades in.
 */

/** The zoom: the smooth spring as a CSS easing, with the time it takes to settle. */
export const ZOOM = springEasing(IOS_SPRINGS.smooth);

/** How far the story's text slides up as the card opens, in px. */
export const SLIDE = 24;

/** The cross-fade that replaces the zoom and the slide when Reduce Motion is on, in ms. */
export const CROSSFADE_MS = MATERIAL_DURATION.short4;
