import type { UiElementSpec } from '../../../catalog';
import { CROSSFADE_MS, SLIDE, ZOOM } from './timing';

/**
 * Parts of the Reduce Motion element, in the order they appear. `value` fields are the actual values from
 * ReduceMotion: its timing comes from timing.ts (SwiftUI's smooth spring and Material's durations), as here.
 */
export const reduceMotionSpecs: UiElementSpec[] = [
  {
    id: 'reduce-motion',
    name: 'Reduce Motion',
    variant: 'Settings › Accessibility › Motion',
    summary:
      'A system setting that asks every app for less movement. With it on, screens that zoom, slide or drift give way to quick fades, so people who get dizzy or distracted by motion can use the app in comfort, and everything that tells them what happened stays: the same tap still opens the same story. People turn it on once, for the whole device, and expect every app to follow.',
    aliases: [
      'reduced motion',
      'remove animations',
      'prefers reduced motion',
      'motion sensitivity',
      'turn off animations',
      'vestibular accessibility',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Who turns it on',
        value: 'motion sickness, vestibular disorders, distraction',
        plain:
          'Large zooms and slides can make some people dizzy or sick, since the eyes report movement the body doesn’t feel; for others, motion pulls their attention away from what they’re reading.',
      },
      {
        kind: 'behavior',
        term: 'What to change',
        value: 'zooms, slides, parallax, autoplaying video and endless loops',
        plain:
          'Anything that moves large areas or moves by itself: screens zooming open, panels sliding across, backgrounds drifting behind content, video and animations that play or loop without being asked.',
      },
      {
        kind: 'behavior',
        term: 'What to keep',
        value: 'fades, feedback, progress',
        plain:
          'Short fades, a button’s pressed state, a switch moving, a progress bar filling: they carry meaning and don’t sweep across the screen. Reduce Motion means less movement, not none.',
      },
      {
        kind: 'behavior',
        term: 'Full motion',
        value: `zoom on SwiftUI’s smooth spring (${ZOOM.duration}ms to settle) · text slides up ${SLIDE}px`,
        plain:
          'The left phone: the card grows from its place in the list to the whole screen, and the story’s text rises into place as it does.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: `a ${CROSSFADE_MS}ms cross-fade · nothing zooms or slides`,
        plain:
          'The right phone: the same tap, and the story simply fades in over the card, already in place, then fades out again on close.',
      },
      {
        kind: 'behavior',
        term: 'How apps follow it',
        value: 'iOS and the web: a setting to check · Android: animator duration scale 0',
        plain:
          'On iOS and the web the app checks the setting and swaps in its calmer version itself. On Android, Remove animations sets the animator duration scale to 0, so animations run by the system’s animators jump to their end; the app checks whether animators are enabled to choose a fade instead.',
      },
      {
        kind: 'appearance',
        term: 'Switch',
        value: {
          light: '#34c759 when on · rgb(120 120 128 / 0.16) off',
          dark: '#30d158 when on · rgb(120 120 128 / 0.32) off',
        },
        plain:
          'UIKit’s switch, green when on; its white knob slides across in 300ms, a small move Reduce Motion keeps.',
      },
    ],
    platforms: {
      ios: {
        name: 'Reduce Motion',
        api: 'UIAccessibility.isReduceMotionEnabled · SwiftUI @Environment(\\.accessibilityReduceMotion)',
      },
      android: {
        name: 'Remove animations',
        api: 'ValueAnimator.areAnimatorsEnabled() · Settings.Global.ANIMATOR_DURATION_SCALE',
      },
      web: { name: 'Reduced motion', api: 'CSS @media (prefers-reduced-motion: reduce)' },
    },
    useInstead: [
      {
        element: 'fade-through',
        when: 'Between screens that aren’t related: a fade is calm for everyone, with nothing to reduce.',
      },
    ],
  },
  {
    id: 'reduce-motion-full',
    name: 'Full motion',
    variant: 'Reduce Motion off · the card zooms open',
    summary:
      'The story card opening the way most people see it: it grows from its spot to fill the screen, which shows where the story came from and where closing it will return.',
    aliases: ['animations on', 'full animation'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Zoom',
        value: `${ZOOM.duration}ms · smooth spring, no overshoot`,
        plain: 'The card’s shape and position run to the whole screen together, then run back on close.',
      },
      {
        kind: 'behavior',
        term: 'Slide',
        value: `the text rises ${SLIDE}px and fades in as the card opens`,
        plain: 'The second movement: a smaller one inside the first, which Reduce Motion takes away too.',
      },
    ],
  },
  {
    id: 'reduce-motion-reduced',
    name: 'Reduced motion',
    variant: 'Reduce Motion on · a cross-fade',
    summary:
      'The same tap with the setting on: the open story fades in over the card where the full screen will be, and nothing travels across the screen. It still feels like a response, just a calm one.',
    aliases: ['crossfade transition', 'fade instead of zoom'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Cross-fade',
        value: `${CROSSFADE_MS}ms · opacity only`,
        plain: 'The open story is already in place; only its opacity changes, in and then out.',
      },
      {
        kind: 'appearance',
        term: 'Same result',
        value: 'the same open story as with full motion',
        plain:
          'Only the way there changes: the screen people end up on is the same, so nothing is lost by turning motion down.',
      },
    ],
  },
];
