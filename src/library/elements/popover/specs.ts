import type { UiElementSpec } from '../../../catalog';

/** Parts of the Popover element, in the order they appear. `value` fields are the actual values from Popover. */
export const popoverSpecs: UiElementSpec[] = [
  {
    id: 'popover',
    name: 'Popover',
    htmlTag: '<div popover>',
    variant: 'Display options · anchored under its button',
    summary:
      'A small panel that opens from a button and stays attached to it, holding a few settings that apply at once. The page stays in view and in reach around it, and a click anywhere else closes it.',
    aliases: [
      'options panel',
      'settings popup',
      'view options',
      'the small box under the button',
      'popout',
      'flyout',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Anchored panel',
        value: 'top: calc(100% + 9px) · right: 0 · width: 252px',
        plain:
          'It hangs just below the button that opened it, lined up with the button’s right edge, so it reads as that button’s own panel.',
      },
      {
        kind: 'behavior',
        term: 'Light dismiss',
        value: 'click outside or Esc',
        plain: 'A click anywhere outside it, or Esc, closes it. Nothing needs saving first, since every change already applied.',
      },
      {
        kind: 'behavior',
        term: 'Non-modal',
        value: 'no scrim',
        plain:
          'Unlike a modal, nothing is dimmed or blocked: the list behind stays visible and updates while the popover is open.',
      },
      {
        kind: 'behavior',
        term: 'Scale from the arrow',
        value: 'scale(0.96) → 1 + fade · 150ms in, 100ms out · transform-origin at the arrow',
        plain: 'It grows out of the point that touches its button, so it’s clear where it came from.',
      },
      {
        kind: 'behavior',
        term: 'Flip when there’s no room',
        plain:
          'Near the bottom or the edge of the window it opens above or to the other side instead, and its arrow moves to keep pointing at the button.',
      },
    ],
    platforms: {
      ios: {
        name: 'Popover',
        api: 'SwiftUI .popover(isPresented:) with .presentationCompactAdaptation(.popover) on iPhone',
      },
      android: { name: 'Popup', api: 'Jetpack Compose Popup; Material 3 has no popover' },
      web: { name: 'Popover', api: 'HTML popover attribute with popovertarget · shadcn/ui Popover (Radix)' },
    },
    useInstead: [
      { element: 'hover-card', when: 'When it only shows a preview to read, opened by hovering a link or a name.' },
      { element: 'context-menu', when: 'When it’s a list of actions on an item, opened with a right-click.' },
      { element: 'modal', when: 'When the task needs full attention or a longer form, and the page should wait.' },
      { element: 'bottom-sheet', when: 'On a phone, where a sheet from the bottom takes the place of small panels.' },
    ],
  },
  {
    id: 'popover-trigger',
    name: 'Trigger button',
    htmlTag: '<button popovertarget aria-expanded>',
    variant: 'Display · pressed while open',
    summary:
      'The button that opens and closes the popover. It looks pressed while its popover is open, and focus comes back to it when the popover closes.',
    aliases: ['display button', 'options button', 'the button that opens it'],
    concepts: [
      {
        kind: 'behavior',
        term: 'aria-expanded',
        value: 'aria-expanded="true" while open',
        plain: 'Tells screen readers whether its panel is open; the popover attribute sets it for you.',
      },
      {
        kind: 'appearance',
        term: 'Pressed while open',
        value: { light: 'background: #f0f0f3', dark: 'background: #24252a' },
        plain: 'The button keeps a gray fill while its popover is open, so it’s clear which button the panel belongs to.',
      },
      {
        kind: 'behavior',
        term: 'Toggle',
        plain: 'A second click on the button closes the popover again, like a click anywhere else.',
      },
    ],
  },
  {
    id: 'popover-arrow',
    name: 'Arrow',
    htmlTag: '<span aria-hidden="true">',
    variant: 'Centered under Display',
    summary: 'The small point on the popover’s edge that touches its button, showing which button the panel came from.',
    aliases: ['caret', 'pointer triangle', 'tail'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Rotated square',
        value: '10 × 10px · rotate: 45deg · border on two sides',
        plain:
          'A square turned on its corner, half hidden under the panel, with a hairline only on the two sides that show.',
      },
      {
        kind: 'behavior',
        term: 'Follows the button',
        plain: 'When the popover shifts or flips to fit the window, the arrow slides along its edge to stay on the button.',
      },
    ],
  },
  {
    id: 'popover-segmented',
    name: 'Segmented control',
    htmlTag: '<div role="radiogroup">',
    variant: 'List · Board',
    summary: 'Two choices side by side in one track, one always chosen: here, whether the issues show as a list or a board.',
    aliases: ['toggle buttons', 'view switcher', 'pill tabs'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Raised segment',
        value: { light: 'background: #ffffff on #f0f0f3', dark: 'background: #34353b on #24252a' },
        plain: 'The chosen option sits raised in a lighter color on a sunken gray track.',
      },
      {
        kind: 'behavior',
        term: 'Arrow keys',
        plain: 'On a keyboard, the arrow keys move between the two choices, like radio buttons.',
      },
    ],
  },
  {
    id: 'popover-select',
    name: 'Select',
    htmlTag: '<button aria-haspopup="listbox">',
    variant: 'Ordering · Priority',
    summary: 'A compact dropdown for the list’s ordering. It opens its own short list of choices, layered over the popover.',
    aliases: ['dropdown', 'sort menu', 'order by'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Compact select',
        value: 'height: 24px · border-radius: 6px · chevron',
        plain: 'A small outlined button with the current choice and a down chevron, set at the end of its row.',
      },
      {
        kind: 'behavior',
        term: 'Nested layer',
        plain:
          'Its list opens on top of the popover, and closing it leaves the popover open: Esc closes one layer at a time.',
      },
    ],
  },
  {
    id: 'popover-switch',
    name: 'Switch',
    htmlTag: '<button role="switch">',
    variant: 'Show completed issues · on',
    summary:
      'An on/off control that takes effect the moment it flips: the done issues join the list behind the popover straight away.',
    aliases: ['toggle', 'on off switch', 'show completed'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Switch',
        value: {
          light: '28 × 16px · off #d4d5da · on #5257d6',
          dark: '28 × 16px · off #3c3d44 · on #5d62de',
        },
        plain: 'A small track with a white knob: gray with the knob left when off, the accent with the knob right when on.',
      },
      {
        kind: 'behavior',
        term: 'Applies at once',
        value: 'aria-checked',
        plain:
          'There’s no Save or Apply: the list behind changes as the switch flips, which is why the popover can close on any click outside.',
      },
    ],
  },
];
