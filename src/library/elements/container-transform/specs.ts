import type { UiElementSpec } from '../../../catalog';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';

const OPEN = MATERIAL_DURATION.long2;
const CLOSE = MATERIAL_DURATION.medium4;

/**
 * Parts of the Container transform element, in the order they appear. `value` fields are the actual values from
 * ContainerTransform; its timing comes from src/motion, as here.
 */
export const containerTransformSpecs: UiElementSpec[] = [
  {
    id: 'container-transform',
    name: 'Container transform',
    variant: 'Email card → the email · Material 3',
    summary:
      'A card that opens into its own screen: the card’s container grows until it is the screen, its corners and color changing on the way, while what’s inside fades into the full email. Back shrinks it into its place in the list, so you always see where the email came from and where it went.',
    aliases: [
      'card expands to full screen',
      'card to detail animation',
      'expanding card',
      'card that grows into a page',
      'open card animation',
      'the card zooms into the page',
      'list item opens into a screen',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'One container',
        value: 'the card’s place in the list → the whole screen',
        plain:
          'The card itself becomes the screen: its edges, corners and color change together, so the email never appears from nowhere and the list is never left behind by a cut.',
      },
      {
        kind: 'behavior',
        term: 'Timing',
        value: `${OPEN}ms to open · ${CLOSE}ms back · emphasized, ${MATERIAL_EASING.emphasized}`,
        plain:
          'Material’s long duration and emphasized easing: a quick start that slows gently into place, so the eye can follow the card all the way. Going back is a little quicker.',
      },
      {
        kind: 'behavior',
        term: 'Content fades in early',
        value: `over the first 25% (${OPEN * 0.25}ms) · back: fades out from 60% to 90%`,
        plain:
          'The email fades in over the card’s text while the container is still small, then grows with it. Going back, the email stays until the card is nearly in place and only then gives way to the card’s text.',
      },
      {
        kind: 'appearance',
        term: 'Color and corners',
        value: { light: '#e7e8ee card, 16px corners → #f9f9ff screen', dark: '#282a2f card, 16px corners → #111318 screen' },
        plain: 'The card’s tinted surface becomes the screen’s own color, and its rounded corners straighten as it fills the screen.',
      },
      {
        kind: 'appearance',
        term: 'Scrim',
        value: 'rgb(0 0 0 / 0.32) over the list',
        plain: 'The list dims behind the growing card, so the eye stays on the card.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'a short crossfade',
        plain:
          'When people turn motion down, the email fades in where the list was instead of growing out of the card, and Back fades the list back in.',
      },
    ],
    platforms: {
      android: {
        name: 'Container transform',
        api: 'Jetpack Compose Modifier.sharedBounds() in a SharedTransitionLayout · MaterialContainerTransform (Views)',
      },
      ios: {
        name: 'Zoom transition',
        api: 'SwiftUI .navigationTransition(.zoom(sourceID:in:)) with .matchedTransitionSource(id:in:)',
      },
      web: { name: 'View transition', api: 'View Transitions API (document.startViewTransition, view-transition-name)' },
    },
    useInstead: [
      {
        element: 'shared-element-transition',
        when: 'When only one thing, like a photo, carries over to the next screen and the rest of the screen changes around it.',
      },
      {
        element: 'morphing-button',
        when: 'When a button opens a small panel over the screen rather than a whole screen.',
      },
      {
        element: 'fade-through',
        when: 'Between screens that don’t come from one another, like the tabs of a navigation bar.',
      },
      {
        element: 'bottom-sheet',
        when: 'When the details fit in a sheet and the list should stay in view behind them.',
      },
    ],
  },
  {
    id: 'container-transform-content',
    name: 'Email screen',
    variant: 'Fades in over the card',
    summary:
      'The email the card opens into. It’s laid out at full size from the start and scaled to the container’s width while it grows, then it simply is the screen.',
    aliases: ['detail screen', 'opened email', 'detail view'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Fit to the container',
        value: 'scaled from the card’s width to the screen’s',
        plain:
          'It grows with the container instead of being laid out again at every size, so its text never reflows or jumps during the move.',
      },
      {
        kind: 'behavior',
        term: 'Fade in over the card',
        value: `0 → 1 in ${OPEN * 0.25}ms, linear`,
        plain: 'It fades in on top of the card’s text, so for a moment you see one turning into the other.',
      },
      {
        kind: 'appearance',
        term: 'Same story, more room',
        value: 'subject at 22px · sender with photo · the message',
        plain:
          'The subject, sender and message the card summed up, now in full, so the card and the screen read as one thing at two sizes.',
      },
    ],
  },
  {
    id: 'container-transform-back',
    name: 'Back button',
    htmlTag: '<button>',
    variant: 'Navigation icon · top app bar',
    summary:
      'Goes back to the list. The screen shrinks into the card it came from, the same move played backwards, so you land where you left off.',
    aliases: ['back arrow', 'up button', 'navigation icon'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Shrinks back into its place',
        value: `${CLOSE}ms · emphasized`,
        plain: 'The card lands exactly where it was in the list, and the list brightens again around it.',
      },
      {
        kind: 'appearance',
        term: 'Touch target',
        value: '24px arrow in a 48px target · 10% state layer when pressed',
        plain: 'The arrow is small but the place to tap is a comfortable 48px, and it darkens a little under the finger.',
      },
    ],
  },
];
