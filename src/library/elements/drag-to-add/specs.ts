import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Drag-to-add button element, in the order they appear. `value` fields are the actual values from
 * DragToAdd.
 */
export const dragToAddSpecs: UiElementSpec[] = [
  {
    id: 'drag-to-add',
    name: 'Drag-to-add button',
    htmlTag: '<button aria-label="New to-do">',
    variant: 'Tap to add at the end · drag to place',
    summary:
      'A round + floating in the corner of a list. A tap adds a new item at the end; dragging it into the list adds one exactly where it’s let go.',
    aliases: [
      'magic plus',
      'draggable plus button',
      'drag to insert',
      'drop to add',
      'floating add button',
      'the plus you can drag',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Floating button',
        value: { light: '56pt circle · #f2643c', dark: '56pt circle · #ff7a52' },
        plain: 'Round, in the accent, low on the right where a thumb rests, floating over the list rather than taking a row.',
      },
      {
        kind: 'behavior',
        term: 'Lifts when pressed',
        value: 'scale 1.1 · deeper shadow',
        plain: 'Held down, it grows a little and its shadow deepens, so it reads as picked up and ready to move.',
      },
      {
        kind: 'behavior',
        term: 'Rows part',
        value: 'translate 44pt · 320ms',
        plain:
          'Wherever the finger hovers, the rows below slide down to open a gap, and close again as it moves on, showing where the new item will land.',
      },
      {
        kind: 'behavior',
        term: 'Opens in place',
        plain:
          'Let go, the new item appears in the gap, open with the cursor in its title, so it can be typed straight away. The + hides until it’s done.',
      },
      {
        kind: 'behavior',
        term: 'Built from a drag gesture',
        value: 'SwiftUI DragGesture · Compose detectDragGestures',
        plain: 'No system button does this: the app moves the button with the finger and makes room in its own list.',
      },
    ],
    platforms: {
      ios: { name: 'Drag-to-add button', api: 'Custom view; no built-in component' },
    },
    useInstead: [
      { element: 'speed-dial', when: 'When the + adds a few kinds of thing, each with its own label.' },
      { element: 'drag-and-drop', when: 'For moving items that already exist from one place to another.' },
      { element: 'bottom-sheet', when: 'When a new item needs several fields filled in before it’s saved.' },
    ],
  },
  {
    id: 'drag-to-add-row',
    name: 'To-do',
    htmlTag: '<li>',
    variant: 'Title · project under it',
    summary:
      'One item in the list: its box and title, and the project it belongs to in gray under it. Tapped, it opens in place into a card with its notes and fields, as the new one does.',
    aliases: ['task', 'list item', 'to-do item'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Row',
        value: '17pt title · 13pt gray project · 44pt or 54pt tall',
        plain: 'No lines between the rows: the space alone keeps them apart, which keeps a long list calm.',
      },
      {
        kind: 'appearance',
        term: 'Open to-do',
        value: { light: 'white card · radius 12pt · shadow', dark: '#2c2c2e card · radius 12pt' },
        plain: 'Open, the to-do becomes a card over the list, which fades back, with room for notes, when it’s for, tags and a deadline.',
      },
    ],
  },
  {
    id: 'drag-to-add-checkbox',
    name: 'Checkbox',
    htmlTag: '<input type="checkbox">',
    variant: 'Rounded square · 18pt',
    summary: 'Ticks the to-do off. A rounded square rather than a circle, the app’s own take on the familiar box.',
    aliases: ['tick box', 'complete box', 'done checkbox'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Box',
        value: { light: '18pt · radius 5pt · rgb(60 60 67 / 0.32)', dark: '18pt · radius 5pt · rgb(235 235 245 / 0.32)' },
        plain: 'A light gray outline that stays out of the way of the titles beside it.',
      },
    ],
  },
  {
    id: 'drag-to-add-heading',
    name: 'Section heading',
    htmlTag: '<h2>',
    variant: 'Icon · bold title · hairline',
    summary:
      'Splits the list in parts, here what’s for this evening. Dropping the + under it puts the new to-do in that part.',
    aliases: ['section header', 'list heading', 'group title'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Heading',
        value: '17pt bold · hairline under it',
        plain: 'Bold with a small moon before it and a thin line under it, so the part below reads as a group.',
      },
    ],
  },
  {
    id: 'drag-to-add-gap',
    name: 'Drop gap',
    htmlTag: '<li aria-hidden="true">',
    variant: 'One row tall · follows the finger',
    summary:
      'The empty room the rows make under the dragged +: where the new to-do will go if the finger lets go now.',
    aliases: ['insertion gap', 'drop zone', 'placeholder row'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Follows the finger',
        value: '44pt',
        plain: 'It opens between whichever two rows the finger is over, so it’s always clear where the drop will land.',
      },
    ],
  },
];
