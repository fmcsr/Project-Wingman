import type { UiElementSpec } from '../../../catalog';
import { MATERIAL_DURATION } from '../../../motion';
import { bezierNumbers, DURATION_EASING, DURATIONS, EASINGS } from './scale';

const [short, medium, long] = DURATIONS;
const [standard, emphasizedEnter, emphasizedExit] = EASINGS;
const durations = Object.entries(MATERIAL_DURATION);

/**
 * Parts of the Motion tokens element, in the order they appear. `value` fields are the actual values from
 * MotionTokens: its scale comes from scale.ts (Material 3's values from src/motion), as here.
 */
export const motionTokensSpecs: UiElementSpec[] = [
  {
    id: 'motion-tokens',
    name: 'Motion tokens',
    variant: 'A design system’s motion scale · durations and curves',
    summary:
      'Names for how things move, the way color tokens name colors: a handful of durations and curves that every screen uses by name. People say “long, emphasized enter” rather than 500 milliseconds and four numbers, every sheet in the product moves alike, and the whole feel can be tuned in one place.',
    aliases: [
      'motion scale',
      'animation tokens',
      'duration tokens',
      'easing tokens',
      'motion system',
      'motion guidelines',
      'animation spec sheet',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Named, not numbered',
        value: `${short.name} ${short.ms}ms · ${standard.name} cubic-bezier(${bezierNumbers(standard.css)})`,
        plain:
          'A token is a name with a value behind it. Screens and code use the name; when the value changes, every move that uses it changes with it, and nothing drifts to a near-miss like 280 or 320 milliseconds.',
      },
      {
        kind: 'behavior',
        term: 'Durations by the size of the change',
        value: `short ${short.ms}ms · medium ${medium.ms}ms · long ${long.ms}ms (Material ${short.material}, ${medium.material}, ${long.material})`,
        plain:
          'Small changes are quick and big ones take longer: a chip or a switch is short, a fade medium, a sheet or a page long. Bigger moves cover more ground, so they need the time to be followed.',
      },
      {
        kind: 'behavior',
        term: 'Curves by direction',
        value: `standard (${bezierNumbers(standard.css)}) · emphasized enter (${bezierNumbers(emphasizedEnter.css)}) · emphasized exit (${bezierNumbers(emphasizedExit.css)})`,
        plain:
          'Standard for moves within the screen, emphasized enter for what arrives (it slows into place), emphasized exit for what leaves (it speeds up as it goes).',
      },
      {
        kind: 'behavior',
        term: 'A move takes one of each',
        value: `sheet: ${long.name} + ${emphasizedEnter.name} · its exit: ${short.name} + ${emphasizedExit.name}`,
        plain:
          'Every move names a duration and a curve. Exits are usually shorter than entrances: once people have dismissed something, they don’t need to watch it go.',
      },
      {
        kind: 'behavior',
        term: 'The full scale',
        value: `${durations.length} durations, ${durations[0][0]} ${durations[0][1]}ms to ${durations.at(-1)?.[0]} ${durations.at(-1)?.[1]}ms`,
        plain:
          'Material 3 names sixteen steps from 50ms to a second; most products pick three or four of them and give them their own names, as this sheet does.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: `one swap: slides and zooms become a ${short.ms}ms fade`,
        plain:
          'Because every move reads the tokens, a product can honor Reduce Motion in one place: the tokens for moving things switch to a short fade, and every screen follows.',
      },
    ],
    platforms: {
      ios: { name: 'Named animations', api: 'SwiftUI Animation.smooth, .snappy and .bouncy' },
      android: {
        name: 'Motion scheme',
        api: 'Jetpack Compose Material 3 MaterialTheme.motionScheme · ?attr/motionDurationShort4 and ?attr/motionEasingStandardInterpolator theme attributes',
      },
      web: { name: 'Design tokens', api: 'CSS custom properties with var()' },
    },
    useInstead: [
      {
        element: 'easing',
        when: 'When the question is a single move’s curve, not a scale for the whole product.',
      },
      {
        element: 'spring-animation',
        when: 'When things are dragged and thrown: springs are named by feel (smooth, snappy, bouncy), not by duration.',
      },
      {
        element: 'reduce-motion',
        when: 'When the question is what to change for people who turn motion down.',
      },
    ],
  },
  {
    id: 'motion-tokens-scale',
    name: 'Duration bar',
    variant: `Against the longest, ${long.ms}ms`,
    summary:
      'Each duration drawn as a bar, so the scale reads at a glance: short is under half of long, medium in between.',
    aliases: ['duration scale', 'timing bar'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Bar',
        value: { light: '6px high · #0b5cd5 · rounded', dark: '6px high · #78a9ff · rounded' },
        plain: 'A short blue bar whose length is the token’s duration.',
      },
    ],
  },
  {
    id: 'motion-tokens-sample',
    name: 'Sample',
    variant: 'Chip · photo · sheet · switch · card in · card out',
    summary:
      'Each token played on a piece of real interface, so a name means a feel, not just a number: a chip being selected, a photo fading in, a sheet sliding up, a switch, a card coming in and one going out.',
    aliases: ['motion preview', 'token preview'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Durations',
        value: `on the standard curve, ${DURATION_EASING}`,
        plain: 'The three duration samples all move on the same curve, so only the time differs between them.',
      },
      {
        kind: 'behavior',
        term: 'Curves',
        value: `standard ${standard.duration.ms}ms · emphasized enter ${emphasizedEnter.duration.ms}ms · emphasized exit ${emphasizedExit.duration.ms}ms`,
        plain: 'Each curve plays with the duration it’s usually paired with: a long entrance, a short exit.',
      },
    ],
  },
  {
    id: 'motion-tokens-play',
    name: 'Play button',
    variant: 'Plays the row’s sample',
    summary:
      'Plays the token on its sample. A spec sheet that moves lets people compare tokens by feel before they pick one.',
    aliases: ['preview button', 'replay button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Button',
        value: {
          light: '26px circle · #e0e0e0 ring · #0b5cd5 play',
          dark: '26px circle · #393939 ring · #78a9ff play',
        },
        plain: 'A small round button with a play triangle; pressed, it fills with the blue.',
      },
    ],
  },
  {
    id: 'motion-tokens-curve',
    name: 'Curve glyph',
    variant: 'Progress against time',
    summary:
      'Each curve drawn small beside its numbers: time across, progress up. Emphasized enter rises steeply and levels off; emphasized exit starts flat and shoots up.',
    aliases: ['easing glyph', 'curve thumbnail'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Glyph',
        value: { light: '40 × 22px · 1.75px #0b5cd5', dark: '40 × 22px · 1.75px #78a9ff' },
        plain: 'The curve in blue over two gray axis lines.',
      },
    ],
  },
];
