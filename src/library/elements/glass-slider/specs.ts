import type { UiElementSpec } from '../../../catalog';
import { LENS_SCALE, LIFT, TRAVEL, springText } from './motion';

/**
 * Parts of the Glass slider element, in the order they appear. `value` fields are the actual values from
 * GlassSlider, its springs among them (./motion).
 */
export const glassSliderSpecs: UiElementSpec[] = [
  {
    id: 'glass-slider',
    name: 'Glass slider',
    htmlTag: '<input type="range">',
    variant: 'iOS 26 · Brightness, between a small and a big sun',
    summary:
      'A slider whose knob turns into a drop of clear glass while a finger holds it. It lifts and grows, and the track shows through it magnified, so the level under your finger stays in sight instead of hiding behind a white knob. Let go and it settles back into a solid knob: the change from glass to solid tells you the new level is set.',
    aliases: [
      'liquid glass slider',
      'iOS 26 slider',
      'brightness slider',
      'the knob that turns to glass',
      'magnifying slider knob',
      'lens slider',
      'bubble slider',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Lift',
        value: `scale: 1 → ${LENS_SCALE} · ${springText(LIFT)}`,
        plain:
          'The moment a finger lands on the knob, it swells to half again its size with a little bounce, like a drop that’s been touched. It answers “you’ve got it” before anything moves.',
      },
      {
        kind: 'behavior',
        term: 'Follows the finger',
        value: 'no easing of its own while held',
        plain:
          'While held, the knob stays right under the finger and the blue fill ends at its middle, so the level is always where you’re pointing.',
      },
      {
        kind: 'behavior',
        term: 'Settle',
        value: `scale: ${LENS_SCALE} → 1 · ${springText(LIFT)} · the white face fades back in over 220ms`,
        plain:
          'When the finger lifts, the glass shrinks back into a solid white knob on the same spring. Glass means “still changing”, solid means “done”.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'no growing or bounce · a 150ms crossfade',
        plain:
          'The knob still turns to glass under the finger and back when it lets go, but in place, with a short fade instead of the swell and the bounce.',
      },
    ],
    platforms: {
      ios: { name: 'Slider', api: 'SwiftUI Slider · UIKit UISlider' },
      android: { name: 'Slider', api: 'Jetpack Compose Material 3 Slider' },
      web: { name: 'Slider', api: 'HTML <input type="range"> · shadcn/ui Slider (Radix)' },
    },
    useInstead: [
      {
        element: 'range-slider',
        when: 'To pick a span with two handles, like a price from and to, rather than one level.',
      },
      {
        element: 'toggle-switch',
        when: 'When the setting is only on or off: a switch alone, with nothing to slide.',
      },
    ],
  },
  {
    id: 'glass-slider-icon',
    name: 'Minimum and maximum images',
    variant: 'A small sun and a big sun',
    summary:
      'The pictures at the two ends of the slider. A small sun at the dim end and a big one at the bright end say which way is which without a word.',
    aliases: ['slider icons', 'sun icons', 'end icons'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Sizes',
        value: '18px and 24px · 10px from the track',
        plain: 'The same symbol twice, smaller where the value is lower, so the size itself reads as less and more.',
      },
      {
        kind: 'appearance',
        term: 'Color',
        value: { light: 'rgb(60 60 67 / 0.6)', dark: 'rgb(235 235 245 / 0.6)' },
        plain: 'The secondary label gray: there to explain, not to be tapped.',
      },
    ],
  },
  {
    id: 'glass-slider-track',
    name: 'Track',
    variant: 'Blue fill up to the knob, gray after it',
    summary:
      'The line the knob slides along. The part filled in blue, from the left end to the knob, is how much: the brightness as a length.',
    aliases: ['slider bar', 'slider line', 'fill', 'rail'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Fill',
        value: { light: '#007aff', dark: '#0a84ff' },
        plain: 'The system blue, from the left end to the middle of the knob, so it moves with the finger.',
      },
      {
        kind: 'appearance',
        term: 'Rail',
        value: {
          light: '6px · border-radius: 3px · rgb(120 120 128 / 0.2)',
          dark: '6px · border-radius: 3px · rgb(120 120 128 / 0.36)',
        },
        plain: 'The rest of the line, a light gray, so the full length shows how far it could go.',
      },
    ],
  },
  {
    id: 'glass-slider-thumb',
    name: 'Thumb',
    variant: 'Solid at rest, clear glass while held',
    summary:
      'The knob a finger drags. At rest it’s a solid white capsule; held, it becomes a larger lens of clear glass that magnifies the track under it.',
    aliases: ['knob', 'handle', 'slider dot', 'grabber'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Solid knob',
        value: '38 × 24px capsule · #fff · box-shadow: 0 0.5px 4px rgb(0 0 0 / 0.12), 0 6px 13px rgb(0 0 0 / 0.12)',
        plain: 'White in both themes, with a soft shadow that lifts it a little off the card.',
      },
      {
        kind: 'appearance',
        term: 'Clear glass',
        value: `57 × 36px while held · the track inside it ${LENS_SCALE}× larger`,
        plain:
          'Clear rather than frosted, so what’s under it stays sharp: the track seen through a drop of water, blue on one side of its middle and gray on the other.',
      },
      {
        kind: 'appearance',
        term: 'Glass edge',
        value: {
          light: 'inset 0 0 0 0.5px rgb(0 0 0 / 0.1) · inset 0 0 4px 0.5px rgb(0 0 0 / 0.1) · 0 4px 10px rgb(0 0 0 / 0.14)',
          dark: 'inset 0 0 0 0.5px rgb(255 255 255 / 0.4) · inset 0 0 4px 0.5px rgb(0 0 0 / 0.45) · 0 4px 10px rgb(0 0 0 / 0.5)',
        },
        plain:
          'A hairline around the lens with a catch of light along its top, a soft shade just inside the edge where glass bends the light, and a shadow under it: what makes it read as a raised drop of glass.',
      },
    ],
  },
  {
    id: 'glass-slider-switch',
    name: 'Switch',
    variant: 'iOS 26 · Auto-Brightness, turned on',
    summary:
      'An on/off switch whose knob does the same: held or tapped, it turns to glass while it crosses, and the track’s color shows through it as it changes from gray to green.',
    aliases: ['glass switch', 'on/off toggle', 'iOS 26 switch'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Size',
        value: '64 × 28px track · 38 × 24px knob, 2px in',
        plain: 'A wider pill than older iPhones’ switch, with the slider’s capsule for a knob.',
      },
      {
        kind: 'appearance',
        term: 'Track',
        value: {
          light: 'on #34c759 · off rgb(120 120 128 / 0.16)',
          dark: 'on #30d158 · off rgb(120 120 128 / 0.32)',
        },
        plain: 'Green while it’s on, a light gray while it’s off; the color crossfades over 250ms as the knob crosses.',
      },
      {
        kind: 'behavior',
        term: 'Crossing',
        value: `dragged: with the finger · tapped: ${springText(TRAVEL)}`,
        plain:
          'Dragged, the knob stays under the finger; tapped, it springs across on its own, still glass, and turns solid on the other side.',
      },
    ],
  },
];
