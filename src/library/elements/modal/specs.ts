import type { UiElementSpec } from '../../../catalog';

/** Parts of the Modal element, in the order they appear. `value` fields are the actual values from Modal. */
export const modalSpecs: UiElementSpec[] = [
  {
    id: 'modal',
    name: 'Modal',
    htmlTag: '<dialog>',
    variant: 'Centered · a New project form',
    summary:
      'A window that opens over the page and takes over until it’s closed: the app behind dims and can’t be used, so all attention goes to one short task, here naming a new project.',
    aliases: [
      'dialog box',
      'modal window',
      'popup',
      'pop-up form',
      'the window that opens over the page',
      'the box that pops up in the middle',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Centered panel',
        value: 'width: min(480px, 100%) · border-radius: 12px · box-shadow: 0 24px 64px -12px',
        plain:
          'A card in the middle of the window, wide enough for a short form, lifted off the dimmed app by a big, soft shadow.',
      },
      {
        kind: 'behavior',
        term: 'Scale in',
        value: 'scale(0.96) → 1 + fade · 200ms in, 150ms out',
        plain: 'It grows the last few percent as it fades in, as if it came toward you, and leaves a little faster.',
      },
      {
        kind: 'behavior',
        term: 'Focus trap',
        value: 'aria-modal="true" · Tab cycles inside',
        plain:
          'Tab and Shift-Tab move only between the dialog’s own fields and buttons; nothing behind it can be reached until it closes.',
      },
      {
        kind: 'behavior',
        term: 'Esc to close',
        value: 'Esc · ✕ · Cancel · a click on the scrim',
        plain: 'Every way out closes it without saving, and keyboard focus goes back to the button that opened it.',
      },
      {
        kind: 'behavior',
        term: 'Scroll lock',
        value: 'overflow: hidden on <body>',
        plain: 'The page behind stays put while the dialog is open, so scrolling inside the dialog never moves the page.',
      },
    ],
    platforms: {
      ios: { name: 'Sheet (a form sheet on iPad)', api: 'SwiftUI .sheet(isPresented:)' },
      android: { name: 'Dialog', api: 'Jetpack Compose Dialog' },
      web: { name: 'Dialog', api: 'HTML <dialog> with showModal() · shadcn/ui Dialog (Radix)' },
    },
    useInstead: [
      { element: 'drawer', when: 'For an item’s details or a longer form, with the page still in view beside it.' },
      { element: 'popover', when: 'For a few quick settings tied to one button, without dimming the page.' },
      { element: 'bottom-sheet', when: 'On a phone, where a sheet from the bottom is easier to reach with a thumb.' },
      { element: 'inline-edit', when: 'To change a single field, such as a name, right where it is.' },
    ],
  },
  {
    id: 'modal-trigger',
    name: 'Trigger button',
    htmlTag: '<button aria-haspopup="dialog">',
    variant: 'New project · secondary',
    summary:
      'The button that opens the dialog. When the dialog closes, keyboard focus goes back to it, so people carry on where they were.',
    aliases: ['open button', 'create button', 'the button that opens it'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Secondary button',
        value: 'height: 28px · 1px border · border-radius: 6px',
        plain: 'A small outlined button with a plus, at the end of the page header, where create buttons usually sit.',
      },
      {
        kind: 'behavior',
        term: 'Return focus',
        plain: 'Closing the dialog puts focus back on this button, so someone on a keyboard doesn’t lose their place.',
      },
      {
        kind: 'behavior',
        term: 'aria-haspopup="dialog"',
        plain: 'Tells screen readers the button opens a dialog rather than going to another page.',
      },
    ],
  },
  {
    id: 'modal-scrim',
    name: 'Scrim',
    htmlTag: '::backdrop',
    variant: 'Dims the app behind',
    summary:
      'A see-through dark layer between the app and the dialog. It pushes the app back and catches clicks: a click on it closes the dialog.',
    aliases: ['backdrop', 'dark overlay', 'the gray layer behind'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Translucent black',
        value: { light: 'rgb(20 21 26 / 0.3)', dark: 'rgb(0 0 0 / 0.5)' },
        plain: 'Black at about a third in light mode, stronger in dark mode, where the app is already dark.',
      },
      {
        kind: 'behavior',
        term: 'Fade',
        value: 'opacity · 180ms',
        plain: 'It fades in and out with the dialog instead of popping.',
      },
      {
        kind: 'behavior',
        term: 'Click outside to close',
        plain:
          'A click on the scrim closes the dialog like Cancel. A dialog holding unsaved typing may ask first, so nothing is lost by a stray click.',
      },
    ],
  },
  {
    id: 'modal-title',
    name: 'Dialog title',
    htmlTag: '<h2>',
    variant: 'New project · after the team it goes to',
    summary:
      'Says what the dialog is for in a few words. Screen readers announce it as the dialog opens, so people know where they’ve landed.',
    aliases: ['heading', 'dialog heading', 'header text'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Title row',
        value: '13.5px · 600 · team chip › title',
        plain: 'Small and bold at the top left, after a chip that says which team the project goes to.',
      },
      {
        kind: 'behavior',
        term: 'aria-labelledby',
        plain: 'Links the dialog to its title, so “New project, dialog” is what a screen reader says when it opens.',
      },
    ],
  },
  {
    id: 'modal-close',
    name: 'Close button',
    htmlTag: '<button aria-label="Close">',
    variant: '✕ · top right',
    summary: 'The ✕ in the corner that closes the dialog without saving, the same as Esc or Cancel.',
    aliases: ['X button', 'dismiss button', 'the X in the corner'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Icon button',
        value: '28 × 28px · 16px ✕',
        plain: 'A small square button with only an ✕ in it, gray so it doesn’t compete with the form.',
      },
      {
        kind: 'behavior',
        term: 'Accessible name',
        value: 'aria-label="Close"',
        plain: 'An icon says nothing to a screen reader, so the button carries the word Close as its name.',
      },
    ],
  },
  {
    id: 'modal-field',
    name: 'Text field',
    htmlTag: '<input autofocus>',
    variant: 'Project name · focused on open',
    summary:
      'The field the dialog is about, ready the moment it opens: the first letter typed goes straight in, no click needed.',
    aliases: ['input', 'name field', 'text box'],
    concepts: [
      {
        kind: 'behavior',
        term: 'autofocus',
        value: 'focus on open',
        plain: 'The first field takes focus when the dialog opens, so typing can start right away.',
      },
      {
        kind: 'appearance',
        term: 'Borderless title input',
        value: '19px · 600 · no border',
        plain: 'Set big and bold like a title, with no box around it, the way issue trackers name things.',
      },
      {
        kind: 'appearance',
        term: 'caret-color',
        value: { light: '#5257d6', dark: '#5d62de' },
        plain: 'The blinking text cursor takes the accent color, a small sign the field is ready for typing.',
      },
      {
        kind: 'appearance',
        term: 'Placeholder',
        value: '"Project name"',
        plain: 'Gray hint text that says what goes here and disappears with the first letter.',
      },
    ],
  },
  {
    id: 'modal-actions',
    name: 'Dialog actions',
    htmlTag: '<footer>',
    variant: 'Cancel · Create project',
    summary:
      'The buttons along the bottom: Cancel to leave without saving, and the primary button that does the task, last on the right.',
    aliases: ['footer buttons', 'button row', 'submit and cancel'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Primary button',
        value: {
          light: 'background: #5257d6 · color: #fff · height: 30px',
          dark: 'background: #5d62de · color: #fff · height: 30px',
        },
        plain: 'The one filled button, in the accent color, for the action the dialog exists for.',
      },
      {
        kind: 'behavior',
        term: 'Disabled until valid',
        value: 'opacity: 0.45 while the name is empty',
        plain: 'Create project stays faded until there’s a name, so nobody makes a project without one.',
      },
      {
        kind: 'behavior',
        term: 'Enter to submit',
        value: '↵ in the name field · ⌘↵ anywhere',
        plain: 'The keyboard runs the primary action too, so hands can stay on the keys from opening to creating.',
      },
      {
        kind: 'appearance',
        term: 'Button order',
        value: 'Cancel, then the primary action',
        plain: 'Cancel first and the primary action last, at the right edge: the order people expect on the web.',
      },
    ],
  },
];
