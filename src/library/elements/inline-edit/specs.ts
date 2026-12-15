import type { UiElementSpec } from '../../../catalog';

/** Parts of the Inline edit element, in the order they appear. `value` fields are the actual values from InlineEdit. */
export const inlineEditSpecs: UiElementSpec[] = [
  {
    id: 'inline-edit',
    name: 'Inline edit',
    htmlTag: '<button> → <input>',
    variant: 'Project name · hovered, just saved',
    summary:
      'Text that turns into a field right where it stands when it’s clicked: here, a project’s name, renamed without opening a form.',
    aliases: [
      'click to edit',
      'edit in place',
      'editable title',
      'rename in place',
      'editable text',
      'the text that turns into a box',
      'in-place editing',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Hover hint',
        value: {
          light: 'background: rgb(15 17 23 / 0.055) · pencil',
          dark: 'background: rgb(255 255 255 / 0.07) · pencil',
        },
        plain:
          'Under the pointer the name gets a faint gray background and a pencil: the only sign that it can be edited.',
      },
      {
        kind: 'behavior',
        term: 'Same place, same size',
        value: 'padding: 2px 8px · margin-left: -8px · 22px / 600',
        plain:
          'The field opens exactly where the text was, in the same font and size, so nothing on the page moves.',
      },
      {
        kind: 'behavior',
        term: 'Text selected',
        value: 'select() as it opens',
        plain: 'The whole name is selected when the field opens, so typing replaces it and an arrow key keeps it.',
      },
      {
        kind: 'behavior',
        term: 'Enter saves, Esc cancels',
        value: 'Enter · Esc',
        plain:
          'Enter keeps the new name and Esc puts the old one back. In most apps clicking somewhere else saves too.',
      },
      {
        kind: 'appearance',
        term: 'Focus ring',
        value: {
          light: 'box-shadow: 0 0 0 1px #2f6fde, 0 0 0 4px rgb(47 111 222 / 0.2)',
          dark: 'box-shadow: 0 0 0 1px #6f9bff, 0 0 0 4px rgb(111 155 255 / 0.25)',
        },
        plain: 'While it’s a field, a blue outline with a soft halo shows where the typing goes.',
      },
    ],
    platforms: {
      ios: { name: 'Text field', api: 'SwiftUI TextField with .textFieldStyle(.plain)' },
      android: { name: 'Text field', api: 'Jetpack Compose BasicTextField' },
      web: { name: 'Inline edit', api: 'HTML <input> shown in place of the text on click; no built-in component' },
    },
    useInstead: [
      {
        element: 'modal',
        when: 'When a change needs several fields at once, like a project’s name, dates and members together.',
      },
      {
        element: 'combobox',
        when: 'When the value has to be one from a list, like a status or a person, rather than free text.',
      },
      {
        element: 'date-picker',
        when: 'For a date, where typing it out invites mistakes.',
      },
    ],
  },
  {
    id: 'inline-edit-pencil',
    name: 'Pencil icon',
    htmlTag: '<svg aria-hidden="true">',
    variant: 'Under the pointer · 16px',
    summary: 'A small pencil after the text that shows only under the pointer, hinting that a click edits it.',
    aliases: ['edit icon', 'pencil', 'the little pen'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Only on hover',
        value: { light: 'stroke: #8a8c94 · opacity: 0 → 1', dark: 'stroke: #6e717a · opacity: 0 → 1' },
        plain: 'Drawn in the faintest gray, and only while the pointer is over the name, so it hints without clutter.',
      },
      {
        kind: 'behavior',
        term: 'No hover on touch',
        value: 'tap opens the field',
        plain:
          'Phones have no hover, so there the pencil stays in view, or a tap on the text opens the field straight away.',
      },
    ],
  },
  {
    id: 'inline-edit-saved',
    name: 'Saved check',
    htmlTag: '<span role="status">',
    variant: 'For a moment after Enter',
    summary: 'A small check and the word Saved beside the name once the change is stored; then it fades.',
    aliases: ['saved indicator', 'save confirmation', 'the green check'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Check and word',
        value: { light: 'check #2b8a4b · 12.5px #5d5f67', dark: 'check #4cc07a · 12.5px #a4a7af' },
        plain: 'A green check with a gray word: enough to confirm without pulling the eye away.',
      },
      {
        kind: 'behavior',
        term: 'Fades by itself',
        value: 'about 2 s · fades over 300ms',
        plain:
          'It confirms quietly and goes. If the save failed, the field would stay open with the error instead.',
      },
    ],
  },
  {
    id: 'inline-edit-placeholder',
    name: 'Empty field prompt',
    htmlTag: '<input placeholder>',
    variant: 'Add a short summary…',
    summary:
      'An empty field that’s edited in place too: until something is written, gray text says what goes there.',
    aliases: ['placeholder', 'hint text', 'the gray text'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Faint prompt',
        value: { light: 'color: #8a8c94 · 14px', dark: 'color: #6e717a · 14px' },
        plain: 'Lighter than any real text on the page, so it can’t be mistaken for content.',
      },
      {
        kind: 'behavior',
        term: 'Says what goes there',
        value: 'an action, not a label',
        plain: 'An empty field still shows where to click and what it’s for, instead of leaving a blank gap.',
      },
    ],
  },
];
