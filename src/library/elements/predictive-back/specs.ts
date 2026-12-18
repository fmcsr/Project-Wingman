import type { UiElementSpec } from '../../../catalog';
import { COMPOSE_SPRING, springEasing } from '../../../motion';
import { CANCEL_SPRING, COMMIT_DURATION, COMMIT_EASING, COMMIT_FADE, GESTURE_CURVE } from './gesture';

const SPRING_BACK = springEasing(CANCEL_SPRING).duration;

/**
 * Parts of the Predictive back element, in the order they appear. `value` fields are the actual values from
 * PredictiveBack; they come from its gesture model and src/motion, as here.
 */
export const predictiveBackSpecs: UiElementSpec[] = [
  {
    id: 'predictive-back',
    name: 'Predictive back',
    variant: 'Display → Settings · Android',
    summary:
      'Shows where Back leads before you let go: as the finger swipes in from the edge, the screen shrinks and moves with it, and the screen behind shows, waiting. Let go and you’re back; change your mind, drag back and let go, and the screen springs into place.',
    aliases: [
      'back gesture',
      'swipe back',
      'back swipe preview',
      'edge swipe to go back',
      'peek at the previous screen',
      'back preview animation',
      'gesture navigation back',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Follows the finger',
        value: 'scale 100% → 90% · its right edge 8dp from the screen’s · corners rounding',
        plain:
          'While the finger is down, the screen is in its hand: it shrinks and moves away from the edge as far as the finger has come, and comes back if the finger does.',
      },
      {
        kind: 'behavior',
        term: 'Quick to answer',
        value: `the gesture’s progress through ${GESTURE_CURVE}`,
        plain:
          'The screen moves most at the start of the swipe, so even a short one shows what’s behind it. The last part of the swipe only adds a little.',
      },
      {
        kind: 'behavior',
        term: 'Let go to go back',
        value: `${COMMIT_DURATION}ms · emphasized, ${COMMIT_EASING} · the screen is gone in the first ${COMMIT_FADE * 100}%`,
        plain:
          'Letting go finishes what the swipe started: the screen slides away and fades almost at once, and the one behind comes forward to fill the screen.',
      },
      {
        kind: 'behavior',
        term: 'Drag back to cancel',
        value: `a spring, stiffness ${COMPOSE_SPRING.stiffness.medium}, no bounce · back in ${SPRING_BACK}ms`,
        plain:
          'Dragging back towards the edge before letting go cancels: the screen springs back to full size and nothing happens, so a peek costs nothing.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'no shrinking or sliding · a short fade on letting go',
        plain:
          'When people turn motion down, the screen stays still while they swipe and the arrow alone says that letting go goes back; then the screen behind fades in.',
      },
    ],
    platforms: {
      android: {
        name: 'Predictive back',
        api: 'Jetpack Compose PredictiveBackHandler · OnBackPressedCallback (AndroidX Activity)',
      },
      ios: {
        name: 'Interactive pop gesture',
        api: 'UIKit UINavigationController interactivePopGestureRecognizer · SwiftUI NavigationStack',
      },
    },
    useInstead: [
      {
        element: 'container-transform',
        when: 'When the screen opened out of a card, and Back should shrink it into its place in the list.',
      },
      {
        element: 'shared-axis',
        when: 'When Back moves through steps in an order, like a checkout, and a Back button is the way back.',
      },
      {
        element: 'bottom-sheet',
        when: 'When the details can sit in a sheet over the list, put away with a swipe down.',
      },
    ],
  },
  {
    id: 'predictive-back-previous',
    name: 'Screen behind',
    variant: 'Waits, dimmed',
    summary:
      'The screen Back leads to, shown while the finger is still down: a little to the side, dimmed, shrinking with the screen on top. Letting go brings it forward to fill the screen.',
    aliases: ['previous screen', 'screen underneath', 'parent screen'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Dimmed, to the side',
        value: { light: 'black at 20% over it · 96dp to the left', dark: 'black at 80% over it · 96dp to the left' },
        plain: 'It’s clearly behind: darker, a little out of place, and the same size as the screen on top.',
      },
      {
        kind: 'behavior',
        term: 'Comes forward',
        value: `${COMMIT_DURATION}ms · emphasized · the dim fades in step`,
        plain: 'When the back finishes, it grows back to full size and the dim lifts.',
      },
    ],
  },
  {
    id: 'predictive-back-arrow',
    name: 'Back arrow',
    variant: 'At the edge, by the finger',
    summary:
      'A small arrow that comes in from the edge with the finger, saying that letting go will go back. It leaves when the finger lifts, whichever way the gesture ends.',
    aliases: ['back indicator', 'gesture arrow', 'edge arrow'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Arrow',
        value: { light: '#e2e3d8 circle, 36px', dark: '#33362e circle, 36px' },
        plain: 'A chevron in a small circle, at the height of the finger.',
      },
      {
        kind: 'behavior',
        term: 'With the finger',
        value: '10px in from the edge once the swipe has started',
        plain: 'It slides in as the swipe starts and fades as soon as the finger lifts.',
      },
    ],
  },
];
