import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Scrubbable input element, in the order they appear. `value` fields are the actual values from
 * ScrubbableInput.
 */
export const scrubbableInputSpecs: UiElementSpec[] = [
  {
    id: 'scrubbable-input',
    name: 'Scrubbable input',
    htmlTag: '<input type="number">',
    variant: 'W · dragged from 120 to 184',
    summary:
      'A number field that changes when its label is dragged sideways: here, a rectangle’s width and angle in a design tool’s panel.',
    aliases: [
      'scrubby slider',
      'drag to change a number',
      'number scrubber',
      'draggable number field',
      'scrub field',
      'label drag',
      'the number you drag',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Drag distance to value',
        value: '1px = 1 · 1px = 1°',
        plain:
          'Every pixel the pointer moves changes the number by one: right for more, left for less, with no end to the track as a slider has.',
      },
      {
        kind: 'behavior',
        term: 'Shift for big steps',
        value: 'Shift: steps of 10',
        plain: 'Holding Shift moves the value in tens for big changes; letting go of it brings back fine steps.',
      },
      {
        kind: 'behavior',
        term: 'Click to type',
        value: 'a click without a drag focuses the field',
        plain: 'A plain click on the number still puts the cursor in it, to type an exact value.',
      },
      {
        kind: 'behavior',
        term: 'Live preview',
        value: 'every frame of the drag',
        plain:
          'What the number controls changes while the pointer moves, so the eye stays on the result rather than the number.',
      },
      {
        kind: 'appearance',
        term: 'Number field',
        value: {
          light: 'height: 24px · background: #f5f5f5 · border-radius: 5px',
          dark: 'height: 24px · background: #383838 · border-radius: 5px',
        },
        plain: 'A small gray field with no visible border until the pointer is on it, so a panel full of them stays calm.',
      },
    ],
    platforms: {
      web: {
        name: 'Scrubbable input',
        api: 'HTML <input type="number"> whose label follows pointer moves (setPointerCapture), with cursor: ew-resize; no built-in component',
      },
    },
    useInstead: [
      {
        element: 'range-slider',
        when: 'When the range is fixed and short, like 0 to 100%: the track shows where the value sits.',
      },
      {
        element: 'quantity-stepper',
        when: 'For small whole numbers changed one at a time, like a number of guests, above all on touch screens.',
      },
    ],
  },
  {
    id: 'scrubbable-input-preview',
    name: 'Live shape',
    htmlTag: '<div>',
    variant: 'Rectangle · 184 × 80 · 30°',
    summary: 'The selected rectangle on the canvas, which widens and turns as the numbers change.',
    aliases: ['selected shape', 'selection box', 'the rectangle'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Selection outline',
        value: { light: 'outline: 1px solid #7c5cff · 6px handles', dark: 'outline: 1px solid #8b70ff · 6px handles' },
        plain: 'A violet outline with white squares at the corners shows what the panel’s numbers belong to.',
      },
      {
        kind: 'behavior',
        term: 'Grows from its left edge',
        value: 'X stays · turns about its center',
        plain: 'A wider W adds to the right, since its position is its left edge; the angle turns it about its middle.',
      },
    ],
  },
  {
    id: 'scrubbable-input-size',
    name: 'Size label',
    htmlTag: '<span>',
    variant: '184 × 80',
    summary: 'The width and height under the selection, counting along with the field.',
    aliases: ['dimensions badge', 'size tag', 'the numbers under the shape'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Accent label',
        value: {
          light: 'background: #7c5cff · color: #ffffff · 10.5px',
          dark: 'background: #8b70ff · color: #ffffff · 10.5px',
        },
        plain: 'A small violet tag in the selection’s color, so it reads as part of it.',
      },
      {
        kind: 'behavior',
        term: 'Stays level',
        value: 'under the bounding box',
        plain: 'It doesn’t turn with the shape: it moves down to stay under the tilted rectangle and keeps reading straight.',
      },
    ],
  },
  {
    id: 'scrubbable-input-label',
    name: 'Drag handle letter',
    htmlTag: '<label>',
    variant: 'X · Y · W · H',
    summary: 'The letter at the start of each field: the part that’s dragged.',
    aliases: ['scrub handle', 'field label', 'the W'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Cursor change',
        value: 'cursor: ew-resize',
        plain: 'Over the label the pointer turns into a two-way arrow, the one sign that it can be dragged.',
      },
      {
        kind: 'appearance',
        term: 'Gray letter',
        value: { light: 'color: rgb(0 0 0 / 0.5) · 22px wide', dark: 'color: rgb(255 255 255 / 0.5) · 22px wide' },
        plain: 'A short name for the value, in gray, so the numbers stand out.',
      },
    ],
  },
  {
    id: 'scrubbable-input-icon',
    name: 'Icon handle',
    htmlTag: '<label><svg>',
    variant: 'Rotation · 30°',
    summary: 'An icon in place of a letter, for a value with no short name: here, the angle. It’s dragged the same way.',
    aliases: ['rotation field', 'angle icon', 'the little angle'],
    concepts: [
      {
        kind: 'behavior',
        term: 'A degree a pixel',
        value: '0° → 30° over 30px',
        plain: 'Dragged right, the angle goes up a degree for every pixel; dragged left, down past 0 into negative angles.',
      },
      {
        kind: 'appearance',
        term: 'Angle icon',
        value: '14px · stroke-width: 1.2',
        plain: 'Two lines meeting at an angle with an arc between them, which reads as rotation at a glance.',
      },
    ],
  },
];
