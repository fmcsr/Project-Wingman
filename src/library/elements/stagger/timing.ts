import { DEFAULT_MOTION_TONE, MATERIAL_DURATION, MATERIAL_EASING, MOTION_TONES } from '../../../motion';

/*
 * How the list arrives, shared by the demo and the specs. The stagger and the time each row takes are the default
 * motion tone's (snappy), the ones a brief from Project Wingman writes.
 */
const tone = MOTION_TONES[DEFAULT_MOTION_TONE];

/** Ms between one row starting to arrive and the next. */
export const STAGGER_MS = tone.stagger;

/** Ms each row takes to fade in and rise into place: the tone's duration for a small change. */
export const ROW_MS = tone.durations.small;

/** How far each row rises as it fades in, in px. */
export const RISE = 8;

/** The curve each row arrives on: Material's emphasized decelerate, since the rows are arriving. */
export const ROW_EASING = MATERIAL_EASING.emphasizedDecelerate;

/** Ms the old list takes to fade out, all at once, before the new one starts. */
export const OUT_MS = MATERIAL_DURATION.short2;

/**
 * The last row that waits its turn, counting from 0: rows further down, mostly off screen, arrive with it rather than
 * keep a long list waiting.
 */
export const LAST_STEP = 5;

/** Ms from the first row starting to the last one in place. */
export const LIST_MS = LAST_STEP * STAGGER_MS + ROW_MS;
