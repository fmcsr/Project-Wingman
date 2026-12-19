import type { UiElementSpec } from '../../../catalog';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';

const GROW = `${MATERIAL_DURATION.long2}ms, ${MATERIAL_EASING.emphasized}`;
const SHRINK = `${MATERIAL_DURATION.medium4}ms, ${MATERIAL_EASING.emphasizedAccelerate}`;

/**
 * Parts of the Circular reveal element, in the order they appear. `value` fields are the actual values from
 * CircularReveal, and its timing is the one CircularReveal runs.
 */
export const circularRevealSpecs: UiElementSpec[] = [
  {
    id: 'circular-reveal',
    name: 'Circular reveal',
    variant: 'Theme switch · grows from the button',
    summary:
      'A new surface that spreads out of the point that was tapped in a growing circle, here the app’s other theme. The change has a clear source, so people see what caused it, and the screen changes in one sweep instead of flashing from light to dark.',
    aliases: [
      'circle reveal',
      'radial reveal',
      'reveal animation',
      'dark mode transition',
      'theme switch animation',
      'the circle that spreads from the button',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Grow from the touch',
        value: `clip-path: circle(0 → the farthest corner at the button) · ${GROW}`,
        plain:
          'The circle starts on the button and grows until the new theme covers the screen, picking up speed and then easing in, so the sweep reads as one deliberate move.',
      },
      {
        kind: 'behavior',
        term: 'To the farthest corner',
        value: 'radius: hypot(the button to the far edges) · here the bottom left corner',
        plain:
          'The circle ends the moment it covers the last corner. A bigger circle would finish its curve off screen, so the visible part would end abruptly.',
      },
      {
        kind: 'behavior',
        term: 'Back into the button',
        value: `the circle shrinks to 0 at the button · ${SHRINK}`,
        plain:
          'The way back runs the reveal in reverse and a little quicker, so the old theme returns from where it went.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'a 150ms crossfade between the themes, or none',
        plain:
          'When people turn motion down, the new theme fades in over the whole screen at once: the same change, without a shape sweeping across it.',
      },
      {
        kind: 'behavior',
        term: 'A picture of the old theme',
        value: 'document.startViewTransition() · clip-path on ::view-transition-new(root)',
        plain:
          'On the web the page can’t be drawn in two themes at once, so the View Transitions API takes a picture of the old one and reveals the new page under it with the circle.',
      },
      {
        kind: 'appearance',
        term: 'Two themes',
        value: {
          light: 'under: surface #ffffff, app bar #f1f3f6, accent #0b7d78 · revealed: #121316, #1d1f23, #4fc9be',
          dark: 'under: surface #121316, app bar #1d1f23, accent #4fc9be · revealed: #ffffff, #f1f3f6, #0b7d78',
        },
        plain:
          'The same screen in a light and a dark theme, each with its own accent: the screen under follows the site, and the one revealed is the other, so the circle’s edge is clear either way.',
      },
    ],
    platforms: {
      ios: { name: 'Circular reveal', api: 'Custom view; no built-in component (a SwiftUI Circle as a .mask)' },
      android: {
        name: 'Circular reveal',
        api: 'ViewAnimationUtils.createCircularReveal() (Views); no built-in one in Jetpack Compose',
      },
      web: {
        name: 'Circular reveal',
        api: 'CSS clip-path: circle(), with the View Transitions API (document.startViewTransition())',
      },
    },
    useInstead: [
      {
        element: 'fade-through',
        when: 'For switching between screens that aren’t related, like tabs, when no one point started the change.',
      },
      {
        element: 'container-transform',
        when: 'When a card or a button opens into the screen it leads to, and should become it.',
      },
      {
        element: 'ripple-effect',
        when: 'For the touch feedback on a button itself, which spreads from the finger and fades without changing the screen.',
      },
    ],
  },
  {
    id: 'circular-reveal-origin',
    name: 'Theme button',
    htmlTag: '<button aria-pressed="true">',
    variant: 'Moon or sun · the circle’s center',
    summary:
      'The button that switches the theme, and the center of the circle. It shows the theme it switches to: a moon in the light theme, a sun in the dark one.',
    aliases: ['dark mode toggle', 'theme toggle', 'night mode button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Touch target',
        value: '48px · icon 24px · state layer 40px, rgb(128 128 128 / 0.22)',
        plain: 'A 48px area around a 24px icon, with a gray circle under the finger while it’s down.',
      },
    ],
  },
];
