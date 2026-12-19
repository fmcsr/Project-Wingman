import type { UiElementSpec } from '../../../catalog';
import {
  ABSORB,
  ABSORB_MS,
  ABSORB_PEAK_MS,
  FLICK_MS,
  FLICK_PX,
  HALF_LIFE_MS,
  IOS_GLIDE,
  PULL,
  PULLED,
  RELAX_SPRING,
  RETURN_SPRING,
  RUBBER_BAND,
  STRETCH,
} from './physics';

const SMOOTH = `spring, ${RETURN_SPRING.duration}s, bounce ${RETURN_SPRING.bounce} (SwiftUI .smooth)`;
const percent = (share: number) => `${Math.round(share * 100)}%`;

/**
 * Parts of the Rubber-banding element, in the order they appear. `value` fields are the actual values from
 * RubberBanding (./physics).
 */
export const rubberBandingSpecs: UiElementSpec[] = [
  {
    id: 'rubber-banding',
    name: 'Rubber-banding',
    htmlTag: '<div>',
    variant: 'iOS bounce · pulled past the top, flung past the bottom',
    summary:
      'What a list does at its ends on iOS. Dragged past its top, the content follows the finger less and less, as if held back by a rubber band, and springs back when let go; flung into its bottom, it carries on past the end with the speed it had and bounces back. The end of the list is felt rather than hit, and nothing ever stops dead under the finger.',
    aliases: [
      'rubber band effect',
      'bounce scrolling',
      'overscroll bounce',
      'elastic scrolling',
      'scroll bounce',
      'list bounces at the end',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Resistance',
        value: `offset = (1 − 1 / (d × ${RUBBER_BAND} / h + 1)) × h · d is how far the finger is past the edge, h the list’s height`,
        plain: `The further the finger goes, the less the content follows: at first a little over half the finger’s pace, then less and less. Here the finger drags ${percent(PULL)} of the list’s height and the content moves ${percent(PULLED)}.`,
      },
      {
        kind: 'behavior',
        term: 'Spring back',
        value: `on release · ${SMOOTH}`,
        plain: 'Let go, and the content springs back to its edge without overshooting it.',
      },
      {
        kind: 'behavior',
        term: 'Fling past the end',
        value: `the flick leaves the finger at ${((2 * FLICK_PX) / FLICK_MS) * 1000} px/s · momentum halves every ${HALF_LIFE_MS}ms · at the end it runs on ${IOS_GLIDE.overshootPx}px and springs back on ${SMOOTH}`,
        plain:
          'A flick that reaches the end doesn’t freeze there: the content keeps the speed it had left, goes past the edge, slows and comes back, all within a second.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'keep it: it follows the finger',
        plain:
          'The bounce is the list answering the finger, not an animation playing on its own, so it stays; just don’t add motion of your own at the ends.',
      },
      {
        kind: 'behavior',
        term: 'Only when there’s more',
        value: '.scrollBounceBehavior(.basedOnSize) bounces only content that scrolls · UIScrollView.alwaysBounceVertical bounces it anyway',
        plain:
          'A list that fits on the screen needn’t bounce at all; one that scrolls should, so its ends feel the same as every other list’s.',
      },
    ],
    platforms: {
      ios: { name: 'Bounce', api: 'UIKit UIScrollView.bounces · SwiftUI .scrollBounceBehavior(_:axes:)' },
      android: { name: 'Stretch overscroll', api: 'EdgeEffect (Android 12+) · Jetpack Compose OverscrollEffect' },
      web: { name: 'Overscroll', api: 'CSS overscroll-behavior (the bounce itself is the browser’s)' },
    },
    useInstead: [
      {
        element: 'pull-to-refresh',
        when: 'When pulling past the top should do something: held far enough, the same pull loads what’s new.',
      },
      {
        element: 'infinite-scroll',
        when: 'When the list shouldn’t end: more rows load as the bottom comes near, so there’s no edge to reach.',
      },
      {
        element: 'spring-animation',
        when: 'When the question is the spring itself: how quickly and how bouncily things settle across the app.',
      },
    ],
  },
  {
    id: 'rubber-banding-gap',
    name: 'Overscroll area',
    htmlTag: '<div>',
    variant: 'Past the top or the bottom',
    summary:
      'The space the content leaves as it goes past an end: the list’s own background, empty, so it’s plain there’s nothing more to see there.',
    aliases: ['overscroll gap', 'space above the list', 'bounce area'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Background',
        value: { light: '#f2f2f7, the grouped background', dark: '#000, the grouped background' },
        plain:
          'Just what the list sits on: no spinner and no message, which would promise that pulling does something.',
      },
      {
        kind: 'behavior',
        term: 'How big it gets',
        value: `${percent(PULLED)} of the list’s height for a pull of ${percent(PULL)} · never more than the list’s height`,
        plain: 'It grows with the pull, ever more slowly, so it can’t be dragged open like a drawer.',
      },
    ],
  },
  {
    id: 'rubber-banding-stretch',
    name: 'Stretch overscroll',
    htmlTag: '<div>',
    variant: 'Android 12+',
    summary:
      'Android’s answer at the same ends: rather than sliding away from the edge, the content stays against it and stretches, and relaxes when let go. A fling that reaches the end stops there, and the content squeezes against it for a moment.',
    aliases: ['android overscroll', 'stretch effect', 'edge stretch'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Stretch',
        value: `scaleY 1 → ${1 + STRETCH} from the pulled edge, on the pull’s curve · relaxes on a spring, stiffness ${Math.round(((2 * Math.PI) / RELAX_SPRING.duration) ** 2)}, no bounce (Compose’s medium-low)`,
        plain:
          'The rows near the pulled edge spread apart and the list stays put, so there’s never an empty gap; let go and they draw back together.',
      },
      {
        kind: 'behavior',
        term: 'Absorb',
        value: `a fling into the end: scaleY ${1 + ABSORB} at that edge within ${ABSORB_PEAK_MS}ms, gone in ${ABSORB_MS}ms`,
        plain: 'The fling’s speed goes into a brief stretch at the edge instead of a bounce past it.',
      },
    ],
  },
];
