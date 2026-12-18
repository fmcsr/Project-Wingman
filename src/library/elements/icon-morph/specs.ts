import type { UiElementSpec } from '../../../catalog';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';

/** The morph's timing, as IconMorph runs it: Material's medium1 duration on its standard easing. */
const MORPH = `${MATERIAL_DURATION.medium1}ms · ${MATERIAL_EASING.standard}`;

/**
 * Parts of the Icon morph element, in the order they appear. `value` fields are the actual values from IconMorph,
 * and its timing is the one IconMorph runs.
 */
export const iconMorphSpecs: UiElementSpec[] = [
  {
    id: 'icon-morph',
    name: 'Icon morph',
    htmlTag: '<button aria-label="Pause">',
    variant: 'Play ⇄ pause',
    summary:
      'An icon that turns into the next one instead of being swapped: tap play and the triangle splits and straightens into the two bars of pause. The change itself says the tap worked, and what the button will do now.',
    aliases: [
      'animated icon',
      'morphing icon',
      'play pause animation',
      'icon transition',
      'icon that changes shape',
      'shape morph',
      'the icon that turns into another one',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Path morph',
        value: 'the same number of points in both shapes · each point moves to its partner',
        plain:
          'Both icons are drawn from matching points, so every corner of the play triangle has a corner of the pause bars to travel to. That’s what makes it bend rather than blink.',
      },
      {
        kind: 'behavior',
        term: 'Timing',
        value: `${MORPH} (Material’s standard easing)`,
        plain:
          'A quarter of a second, starting quickly and settling gently: long enough to see the shape change, short enough never to make anyone wait.',
      },
      {
        kind: 'behavior',
        term: 'Reversible',
        value: 'starts from wherever it is',
        plain:
          'Tapped again, the icon morphs back the same way, even from halfway, so it always shows the button’s current state.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'crossfade, or an instant swap',
        plain: 'The new icon simply replaces the old one, which still says what changed, without the movement.',
      },
      {
        kind: 'appearance',
        term: 'Filled shapes',
        value: {
          light: '22px · fill #fff · on a 38px #16181d circle',
          dark: '22px · fill #0f1012 · on a 38px #f2f3f5 circle',
        },
        plain: 'Play and pause are solid shapes with softened corners, on a round button in the page’s ink.',
      },
    ],
    platforms: {
      ios: { name: 'Replace symbol effect', api: 'SwiftUI .contentTransition(.symbolEffect(.replace))' },
      android: {
        name: 'Animated vector drawable',
        api: 'Jetpack Compose AnimatedImageVector.animatedVectorResource with rememberAnimatedVectorPainter',
      },
      web: { name: 'Icon morph', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      {
        element: 'toggle-switch',
        when: 'For a setting that’s on or off, which people should be able to read at a glance.',
      },
      {
        element: 'like-animation',
        when: 'When turning something on deserves a small celebration, like a like: the icon fills and bursts.',
      },
      {
        element: 'morphing-button',
        when: 'When the whole button grows into the panel it opens, not just its icon.',
      },
    ],
  },
  {
    id: 'icon-morph-menu',
    name: 'Menu to close',
    htmlTag: '<button aria-expanded="false">',
    variant: 'Three lines ⇄ ×',
    summary:
      'The menu button whose three lines become a × as the menu opens: the top and bottom lines close in on the middle one and turn into a cross. The way out is where the way in was.',
    aliases: ['hamburger to x', 'menu icon animation', 'hamburger animation', 'menu toggle'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Lines into a cross',
        value: `${MORPH} · the lines meet in the first 35%, then turn 45° each way · the middle one fades under them`,
        plain:
          'The outer lines close in and then turn into the ×, so the icon reads as becoming close rather than being replaced. Turning only once they’ve met keeps them from crossing into a > on the way.',
      },
      {
        kind: 'behavior',
        term: 'Menu with it',
        value: `in: ${MATERIAL_DURATION.medium2}ms ${MATERIAL_EASING.emphasizedDecelerate} · out: ${MATERIAL_DURATION.short4}ms ${MATERIAL_EASING.emphasizedAccelerate}`,
        plain:
          'The menu drops in under the header as the icon turns, and slides away a little faster when it’s closed: arriving gently, leaving quickly.',
      },
    ],
  },
  {
    id: 'icon-morph-add',
    name: 'Add to check',
    htmlTag: '<button aria-pressed="true">',
    variant: 'Plus ⇄ check · saved',
    summary:
      'The save button: the plus bends into a check as the episode is saved, and its circle takes on the site’s color, so the button shows it’s done without a message.',
    aliases: ['plus to check', 'save episode button', 'add to library icon'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Strokes turn',
        value: `${MORPH} · the bar across becomes the short stroke, the upright the long one`,
        plain: 'The two lines of the plus each turn and slide into one stroke of the check, meeting at its corner.',
      },
      {
        kind: 'appearance',
        term: 'Saved state',
        value: {
          light: `32px circle · ring #5f6470 → ring #0b7a75 over rgb(11 122 117 / 0.14) · fades in ${MATERIAL_DURATION.medium1}ms`,
          dark: `32px circle · ring #9aa0aa → ring #2dd4bf over rgb(45 212 191 / 0.2) · fades in ${MATERIAL_DURATION.medium1}ms`,
        },
        plain:
          'An outlined gray circle while it’s a plus; tinted and ringed with the accent while it’s a check, so the state reads at a glance.',
      },
    ],
  },
];
