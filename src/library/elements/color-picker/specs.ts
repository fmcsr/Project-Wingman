import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Color picker element, in the order they appear. `value` fields are the actual values from ColorPicker.
 */
export const colorPickerSpecs: UiElementSpec[] = [
  {
    id: 'color-picker',
    name: 'Color picker',
    htmlTag: '<div role="dialog">',
    variant: 'Popover · color area, hue, opacity and hex',
    summary:
      'A small panel for choosing any color: a square for how vivid and how bright, a slider for the hue, one for opacity, the color’s code, and the colors already in use.',
    aliases: [
      'colour picker',
      'color chooser',
      'color selector',
      'hex color picker',
      'HSV picker',
      'color wheel',
      'the rainbow thing',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Popover',
        value: 'max-width: 260px · border-radius: 12px',
        plain: 'It floats under the swatch that opened it, over the rest of the panel, with a soft shadow.',
      },
      {
        kind: 'appearance',
        term: 'Shadow',
        value: '0 2px 6px rgb(0 0 0 / 0.12), 0 10px 24px rgb(0 0 0 / 0.18)',
        plain: 'Two soft shadows lift it off the panel, so it reads as a layer that will go away.',
      },
      {
        kind: 'behavior',
        term: 'Applies as you go',
        plain:
          'Every move recolors the card on the canvas at once, so you choose by looking at the design, not the picker.',
      },
      {
        kind: 'behavior',
        term: 'No OK button',
        plain: 'The color is already set, so the × or a click outside just closes it.',
      },
    ],
    platforms: {
      ios: { name: 'Color picker', api: 'SwiftUI ColorPicker, or UIKit UIColorPickerViewController' },
      android: { name: 'Color picker', api: 'Custom view; no built-in component' },
      web: { name: 'Color input', api: 'HTML <input type="color">' },
    },
    useInstead: [
      {
        element: 'selectable-cards',
        when: 'When the choice is between a few set colors or themes: show them as options, without the square and sliders.',
      },
    ],
  },
  {
    id: 'color-picker-swatch',
    name: 'Fill swatch',
    htmlTag: '<button>',
    variant: 'In the panel’s Fill row',
    summary: 'The small square of the current color, next to its code. A click opens the picker, and it follows every change.',
    aliases: ['color well', 'color chip', 'color sample'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Size',
        value: '16 × 16px · border-radius: 3px',
        plain: 'A small square with a faint inner line, so white and pale colors still show its edge.',
      },
      {
        kind: 'appearance',
        term: 'Ringed while open',
        value: { light: 'outline: 1px solid #7c5cff', dark: 'outline: 1px solid #8b70ff' },
        plain: 'A violet ring shows which fill the open picker is changing.',
      },
    ],
  },
  {
    id: 'color-picker-area',
    name: 'Color area',
    htmlTag: '<div>',
    variant: 'Saturation and brightness',
    summary: 'Every shade of one hue: more vivid toward the right, darker toward the bottom.',
    aliases: ['saturation square', 'color field', 'SB box', 'gradient square'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Two gradients',
        value: 'linear-gradient(to top, #000000, transparent), linear-gradient(to right, #ffffff, the hue)',
        plain: 'White to the pure hue from left to right, with black fading in toward the bottom.',
      },
      {
        kind: 'behavior',
        term: 'Click or drag',
        plain: 'A click sets the color under the pointer; dragging changes it all the way.',
      },
    ],
  },
  {
    id: 'color-picker-handle',
    name: 'Circle',
    htmlTag: '<span>',
    variant: 'On the color area',
    summary: 'Marks where the color is in the area, filled with it.',
    aliases: ['picker handle', 'color thumb', 'reticle'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Ring',
        value: '14px · border: 2px solid #ffffff',
        plain: 'A white ring with a faint dark edge stays visible on light and dark shades alike.',
      },
    ],
  },
  {
    id: 'color-picker-eyedropper',
    name: 'Eyedropper',
    htmlTag: '<button>',
    variant: 'Icon button',
    summary: 'Takes a color from anywhere on the screen.',
    aliases: ['pipette', 'color sampler', 'dropper'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Picks from the screen',
        plain: 'The pointer turns into a magnifier, and a click takes the color of the pixel under it.',
      },
    ],
  },
  {
    id: 'color-picker-hue',
    name: 'Hue slider',
    htmlTag: '<input type="range" min="0" max="360">',
    variant: 'Rainbow track',
    summary: 'Picks the hue, the color wheel laid out flat; the area above shows its shades.',
    aliases: ['rainbow slider', 'hue bar', 'spectrum slider'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Track',
        value: '12px high · red, yellow, green, cyan, blue, magenta, red',
        plain: 'Starts and ends on red, since hue goes around in a circle.',
      },
      {
        kind: 'behavior',
        term: 'Keeps the shade',
        plain: 'Changing the hue keeps how vivid and how bright the color is.',
      },
    ],
  },
  {
    id: 'color-picker-alpha',
    name: 'Opacity slider',
    htmlTag: '<input type="range" min="0" max="100">',
    variant: 'At 100%',
    summary: 'How see-through the color is; the checkerboard shows through as it fades.',
    aliases: ['alpha slider', 'transparency slider', 'opacity bar'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Checkerboard',
        value: '8px squares',
        plain: 'Gray and white squares stand for “nothing behind it”, so the fade is easy to see.',
      },
    ],
  },
  {
    id: 'color-picker-hex',
    name: 'Hex field',
    htmlTag: '<input>',
    variant: 'B81D60 · 100 %',
    summary: 'The color as a six-digit hex code, with its opacity; typing a code sets the color.',
    aliases: ['hex code', 'hex input', 'color code'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Capitals, no #',
        value: 'B81D60',
        plain: 'The code in capital letters without the #, the way design tools write it.',
      },
      {
        kind: 'behavior',
        term: 'Hex menu',
        plain: 'The menu before it switches the field to RGB, HSL or CSS.',
      },
    ],
  },
  {
    id: 'color-picker-saved',
    name: 'Saved colors',
    htmlTag: '<div role="listbox">',
    variant: 'On this page',
    summary: 'The colors already used in the file, a click away, so a design keeps to the same few.',
    aliases: ['swatches', 'document colors', 'color palette', 'presets'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Swatches',
        value: '16 × 16px · 6px apart',
        plain: 'Small squares in a row; the one picked gets a violet ring.',
      },
      {
        kind: 'behavior',
        term: 'One click',
        plain: 'A click applies the color, and the circle and the knob jump to it.',
      },
    ],
  },
];
