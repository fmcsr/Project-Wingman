import { linearEasing } from '../../../motion';

/*
 * The confetti's flight, as physics rather than hand-drawn curves: each piece leaves the box at its own speed and
 * angle, air drag slows it, and gravity takes over as the speed fades, so it pops out fast and drifts down slowly,
 * the way paper does. Linear drag gives both halves in closed form, with time t from 0 to 1 over the flight:
 *
 * - the launch, sideways and up, covers (1 − e^(−k·t)) / (1 − e^(−k)) of its distance;
 * - the fall, starting from rest, covers (t − (1 − e^(−k·t)) / k), as a share of where it is at t = 1.
 *
 * The demo runs them as CSS easings, each on its own layer, so every piece draws its own arc. specs.ts quotes the
 * same values.
 */

/** How long a piece flies, in ms: the burst is over in about a second. */
export const FLIGHT_MS = 1100;

/** The air's drag: how fast the launch speed fades. At 5, a piece covers 78% of its launch within 30% of the flight. */
const DRAG = 5;

/** Where the launch has got to at t (0–1): fast out of the box, then easing off. */
export const launch = (t: number) => (1 - Math.exp(-DRAG * t)) / (1 - Math.exp(-DRAG));

/** Where the fall has got to at t (0–1): nothing at first, then a steady drift down. */
const fallAt = (t: number) => t - (1 - Math.exp(-DRAG * t)) / DRAG;
export const fall = (t: number) => fallAt(t) / fallAt(1);

export const LAUNCH_EASING = linearEasing(launch);
export const FALL_EASING = linearEasing(fall);

/** The pieces fade over the last third of the flight, so none of them lands. */
export const FADE_FROM = 0.68;

/** Three shapes of paper, and the four colors they come in: the accent, a tint of it and two grays. */
export type Shape = 'chip' | 'dot' | 'strip';
export type Tone = 'accent' | 'tint' | 'gray' | 'ink';

export type Piece = {
  /** How far the launch carries it, in px: sideways (+ is right) and up. */
  dx: number;
  rise: number;
  /** How far it drifts down by the end of the flight, in px. */
  drop: number;
  /** How far it tumbles, in degrees, around an axis tilted out of the screen so it flutters as it turns. */
  spin: number;
  axis: string;
  shape: Shape;
  tone: Tone;
  /** It leaves this many ms after the first piece, so the burst isn't one stiff ring. */
  delay: number;
};

/** The still picture catches the burst here, near the top of its arc, every piece in the air and still opaque. */
export const STILL_AT = 0.3;

/**
 * Fourteen pieces, each given by where the still picture catches it, in px from the middle of the box (+ is right
 * and down), and how far it drifts down over its flight. The places are in the screen's open spaces: beside the box,
 * between the project's lines and the task, above the title and to the right of the text, so the finished project
 * stays readable under the confetti; the launch that gets each piece there follows from the physics.
 */
const CAUGHT: [x: number, y: number, drop: number, shape: Shape, tone: Tone][] = [
  [-17, -38, 96, 'dot', 'gray'],
  [4, -44, 112, 'chip', 'accent'],
  [30, -100, 124, 'strip', 'ink'],
  [34, -27, 104, 'chip', 'tint'],
  [78, -114, 110, 'dot', 'accent'],
  [70, -24, 126, 'chip', 'gray'],
  [96, -104, 122, 'strip', 'accent'],
  [108, -30, 118, 'chip', 'ink'],
  [134, -96, 116, 'dot', 'tint'],
  [150, -26, 120, 'chip', 'accent'],
  [190, -64, 110, 'dot', 'gray'],
  [166, -46, 112, 'chip', 'tint'],
  [168, -4, 92, 'dot', 'accent'],
  [176, -96, 100, 'chip', 'ink'],
];

/** Tilted axes the pieces tumble around, taken in turn. */
const AXES = ['0.3 1 0.2', '1 0.4 0.1', '0.6 0.8 0.3', '0.2 0.5 1', '0.9 0.2 0.5'];

export const PIECES: Piece[] = CAUGHT.map(([x, y, drop, shape, tone], index) => ({
  dx: Math.round(x / launch(STILL_AT)),
  rise: Math.round((drop * fall(STILL_AT) - y) / launch(STILL_AT)),
  drop,
  spin: 260 + ((index * 97) % 300),
  axis: AXES[index % AXES.length],
  shape,
  tone,
  delay: (index * 37) % 80,
}));

/** Where a piece is at time t of its flight: its offset in px and how far it has turned. */
export function pieceAt(piece: Piece, t: number) {
  return {
    x: piece.dx * launch(t),
    y: -piece.rise * launch(t) + piece.drop * fall(t),
    turn: piece.spin * t,
  };
}
