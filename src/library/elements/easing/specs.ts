import type { UiElementSpec } from '../../../catalog';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';
import { CURVES, MOVE_MS, progressAt } from './curves';

const [linear, easeIn, easeOut, emphasized] = CURVES;
const halfway = CURVES.map((curve) => `${curve.name.toLowerCase()} ${progressAt(curve.bezier, 0.5)}%`).join(', ');

/**
 * Parts of the Easing element, in the order they appear. `value` fields are the actual values from Easing: its
 * curves and duration come from curves.ts (Material's from src/motion), as here.
 */
export const easingSpecs: UiElementSpec[] = [
  {
    id: 'easing',
    name: 'Easing',
    variant: 'A share sheet on four curves · the same 500ms',
    summary:
      'How a move spreads its speed over its time. The four sheets start and land at the same moment, yet one drifts in mechanically, one creeps then slams, one shoots in and settles softly. The easing is most of what makes a move feel natural, and it follows a simple rule: what arrives slows into place, what leaves speeds up as it goes.',
    aliases: [
      'easing curve',
      'ease in ease out',
      'animation timing',
      'timing function',
      'acceleration curve',
      'slow in slow out',
      'the motion feels robotic',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Same time, different feel',
        value: `${MOVE_MS}ms each · halfway through the time: ${halfway} of the way`,
        plain:
          'Every sheet takes the same time; the curves only change where the time is spent. Ease in spends it at the start, ease out at the end, linear evenly, and Material’s emphasized covers most of the way early and lands slowly.',
      },
      {
        kind: 'behavior',
        term: 'Arriving: ease out',
        value: `${easeOut.css} · ${easeOut.bezier} · Material emphasized decelerate ${MATERIAL_EASING.emphasizedDecelerate}`,
        plain:
          'What comes onto the screen starts fast and slows into place, the way something thrown comes to rest. It reaches the eye at once and doesn’t bump into its spot.',
      },
      {
        kind: 'behavior',
        term: 'Leaving: ease in',
        value: `${easeIn.css} · ${easeIn.bezier} · Material emphasized accelerate ${MATERIAL_EASING.emphasizedAccelerate}`,
        plain:
          'What leaves starts gently and speeds up as it goes, so it doesn’t linger at the edge. Exits can also be shorter than entrances: people have already moved on.',
      },
      {
        kind: 'behavior',
        term: 'Linear',
        value: `${linear.css} · ${linear.bezier} · for progress bars, spinners and color cycles`,
        plain:
          'An even speed from start to finish. On something that moves into place it looks mechanical, since nothing real starts or stops at once; it suits what runs at a steady rate: a bar filling, a spinner turning.',
      },
      {
        kind: 'behavior',
        term: 'Emphasized',
        value: `${emphasized.bezier} · ${MOVE_MS}ms`,
        plain:
          'Material 3’s curve for moves people should notice: a gentle start, most of the way in the first half and a long, soft landing. Android defines it as a path of two curves; as one cubic Bézier, as the web writes it, it’s this.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: `the sheet fades in over ${MATERIAL_DURATION.short4}ms instead of sliding`,
        plain:
          'When people turn motion down, the sheet appears in place with a short fade, so the curve of the slide no longer matters.',
      },
    ],
    platforms: {
      ios: {
        name: 'Timing curve',
        api: 'SwiftUI Animation.easeOut(duration:), .easeIn(duration:), .linear(duration:) and .timingCurve(_:_:_:_:duration:)',
      },
      android: {
        name: 'Easing',
        api: 'Jetpack Compose tween(easing =) with EaseOut, EaseIn, LinearEasing or CubicBezierEasing',
      },
      web: {
        name: 'Timing function',
        api: 'CSS transition-timing-function: ease-out, ease-in, linear or cubic-bezier()',
      },
    },
    useInstead: [
      {
        element: 'spring-animation',
        when: 'When people drag or throw what moves: a spring picks up their speed and can be caught midway.',
      },
      {
        element: 'motion-tokens',
        when: 'When a product needs the same curves and durations everywhere: name them once and use the names.',
      },
      {
        element: 'reduce-motion',
        when: 'When people have turned motion down: a short fade in place of the slide.',
      },
    ],
  },
  {
    id: 'easing-rule',
    name: 'Which curve when',
    variant: 'Arriving · leaving',
    summary:
      'The rule the columns show: once the sheets have arrived, ease out is marked; once they have left, ease in. Linear is never the one for a sheet; it’s for what runs at a steady rate.',
    aliases: ['enter and exit curves', 'easing rule of thumb', 'decelerate and accelerate'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Decelerate in',
        value: 'entering · ease-out',
        plain: 'Fast at first, slow at the end: for sheets, dialogs, menus and toasts coming on screen.',
      },
      {
        kind: 'behavior',
        term: 'Accelerate out',
        value: 'exiting · ease-in',
        plain: 'Slow at first, fast at the end: for the same things going away.',
      },
      {
        kind: 'behavior',
        term: 'From one place to another',
        value: `on screen the whole time · ${emphasized.bezier}`,
        plain:
          'What moves from one spot to another without leaving, like a card being reordered, eases both ways: a soft start and a soft landing.',
      },
    ],
  },
  {
    id: 'easing-curve',
    name: 'Easing curve',
    variant: 'How far against when',
    summary:
      'Each curve plotted: across is time, up is how far the sheet has come. Where the curve is steep the sheet is fast, where it’s flat the sheet is slow, so a curve that starts flat starts slowly.',
    aliases: ['timing curve', 'cubic bezier', 'bezier curve'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Curve',
        value: { light: '1.5px · #44474e · marked: 2px #415f91', dark: '1.5px · #c4c6d0 · marked: 2px #aac7ff' },
        plain:
          'A thin gray line, drawn in the primary color with a ring around its column when it’s the one for the move.',
      },
      {
        kind: 'behavior',
        term: 'Four numbers',
        value: 'cubic-bezier(x1, y1, x2, y2) · the ends fixed at 0, 0 and 1, 1',
        plain:
          'Every one of these curves is two handles pulling on a line from the bottom left to the top right, which is why four numbers describe it. Each column shows its four under its name.',
      },
    ],
  },
  {
    id: 'easing-playhead',
    name: 'Playhead',
    variant: 'The same moment in every column',
    summary:
      'A line crossing each plot at an even pace, with a dot riding the curve. The four lines stay level with each other the whole time, while the dots, like the sheets, are at different heights.',
    aliases: ['time marker', 'progress dot'],
    concepts: [
      {
        kind: 'behavior',
        term: 'One clock',
        value: `${MOVE_MS}ms across, at an even pace · the dot rises on its column’s curve`,
        plain:
          'The line is time, the same for all four; the dot is the sheet, as far up its plot as the sheet is up the screen.',
      },
    ],
  },
];
