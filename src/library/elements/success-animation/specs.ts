import type { UiElementSpec } from '../../../catalog';
import { IOS_SPRINGS } from '../../../motion';

const { smooth, bouncy } = IOS_SPRINGS;

/**
 * Parts of the Success animation element, in the order they appear. `value` fields are the actual values from
 * SuccessAnimation, and its springs are the ones SuccessAnimation moves with.
 */
export const successAnimationSpecs: UiElementSpec[] = [
  {
    id: 'success-animation',
    name: 'Success animation',
    htmlTag: '<button>',
    variant: 'Pay → loading bar → Paid ✓ → receipt row',
    summary:
      'The whole answer to a tap, told by the button itself: its label gives way to a bar that fills while the payment goes through, then it turns green and a check draws itself, so you know it worked without reading a word. A beat later the sheet settles into a receipt row, and the button stays on as its green check.',
    aliases: [
      'payment success',
      'button that turns green',
      'pay button animation',
      'button with a loading bar',
      'done animation',
      'confirmation animation',
      'the check when you’ve paid',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Loading bar',
        value: 'scaleX 0 → 1 in four steps over 1.7s · linear between updates',
        plain:
          'The label fades and a lighter bar fills the button from the left while the payment goes through. The wait has a shape, and the button can’t be tapped twice.',
      },
      {
        kind: 'behavior',
        term: 'Success state',
        value: `green in 200ms · check draws on a spring, ${smooth.duration}s, bounce ${smooth.bounce} · pops on a spring, ${bouncy.duration}s, bounce ${bouncy.bounce}`,
        plain:
          'Once the payment is through, the button turns green and a check draws itself from the short stroke to the long one, landing with a small bounce, and “Paid” fades in beside it.',
      },
      {
        kind: 'behavior',
        term: 'Settle into the result',
        value: `1.1s after Paid · spring, ${smooth.duration}s, bounce ${smooth.bounce} (SwiftUI .smooth)`,
        plain:
          'The sheet shrinks to the receipt row and the button to its green circle, so the proof stays where you were looking instead of the sheet simply vanishing.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'crossfades · no bounce',
        plain:
          'The bar still shows the wait, but Paid and the receipt fade in place instead of drawing, popping and shrinking.',
      },
      {
        kind: 'appearance',
        term: 'Colors',
        value: {
          light: 'background: #000 → #248a3d · label #fff',
          dark: 'background: #fff → #30d158 · label #000',
        },
        plain:
          'Black (white in dark mode) like a wallet button until it’s paid; green only says it worked, in a shade dark enough for the label.',
      },
      {
        kind: 'behavior',
        term: 'Success haptic',
        value: '.sensoryFeedback(.success, trigger:)',
        plain: 'On a phone, a short double tap in the hand as the button turns green, for people not looking at it.',
      },
    ],
    platforms: {
      ios: {
        name: 'Success animation',
        api: 'Custom view; no built-in component (an SF Symbols checkmark with .symbolEffect(.drawOn) on iOS 26)',
      },
      android: {
        name: 'Success animation',
        api: 'Custom view; no built-in component (Jetpack Compose AnimatedContent between the button’s states)',
      },
      web: { name: 'Success state', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      {
        element: 'progress-button',
        when: 'When the wait is long and its progress is known, like a download: a ring that fills says how far along it is.',
      },
      {
        element: 'toast-stack',
        when: 'When the result isn’t what people are looking at, or arrives later: a toast says it’s done wherever they are.',
      },
      {
        element: 'slide-to-confirm',
        when: 'When sending money should take a deliberate swipe rather than a tap.',
      },
      {
        element: 'celebration',
        when: 'When finishing is a milestone, like the last task of a project, rather than one action that went through.',
      },
    ],
  },
  {
    id: 'success-animation-check',
    name: 'Checkmark',
    htmlTag: '<svg>',
    variant: 'Draws itself · pops',
    summary:
      'The check that draws itself as the button turns green: the moment the payment is confirmed, shown rather than written.',
    aliases: ['animated checkmark', 'paid tick', 'check that draws itself'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Stroke draw',
        value: `stroke-dashoffset: 1 → 0 · pathLength="1" · spring, ${smooth.duration}s, bounce ${smooth.bounce}`,
        plain:
          'The line is drawn from its start like a pen stroke: the short stroke first, then the long one, the way people write a check.',
      },
      {
        kind: 'behavior',
        term: 'Pop',
        value: `scale: 0.6 → 1 · spring, ${bouncy.duration}s, bounce ${bouncy.bounce} (SwiftUI .bouncy)`,
        plain: 'It grows in as it draws and overshoots a little before it settles, which makes it feel like a small win.',
      },
      {
        kind: 'appearance',
        term: 'Stroke',
        value: { light: '22px · 2.6px · round caps · #fff', dark: '22px · 2.6px · round caps · #000' },
        plain: 'A bold check with rounded ends, in the label’s color so it reads on the green.',
      },
    ],
  },
  {
    id: 'success-animation-receipt',
    name: 'Receipt row',
    htmlTag: '<li>',
    variant: 'Paid $24.00 · merchant · card',
    summary:
      'What the sheet settles into: one row with the amount, who was paid and with which card, and a way to the full receipt. The proof stays on screen, small enough to be out of the way.',
    aliases: ['payment confirmation', 'paid row', 'receipt summary row'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Shrink into place',
        value: `clip-path: inset(0 round 30px) → inset(calc(100% - 70px) 0 0 round 24px) · spring, ${smooth.duration}s, bounce ${smooth.bounce}`,
        plain:
          'The sheet’s surface closes down from the top onto its last row while the dimming behind it lifts, and the row’s text fades in once it’s nearly there.',
      },
      {
        kind: 'appearance',
        term: 'Row',
        value: {
          light: '70px · border-radius: 24px · background: #fff',
          dark: '70px · border-radius: 24px · background: #1c1c1e',
        },
        plain: 'A card as wide as the sheet was, with the green check at its start and the amount in bold beside it.',
      },
    ],
  },
];
