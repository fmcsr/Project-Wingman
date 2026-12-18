import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Natural-language input element, in the order they appear. `value` fields are the actual values from
 * NaturalLanguageInput.
 */
export const naturalLanguageInputSpecs: UiElementSpec[] = [
  {
    id: 'natural-language-input',
    name: 'Natural-language input',
    htmlTag: '<div contenteditable="true" role="textbox">',
    variant: 'Quick add · date and list understood',
    summary:
      'A text field that reads a sentence the way a person would: you type “tomorrow 5pm” or “#personal” with the name, and it sets the date and the list for you, no pickers needed.',
    aliases: [
      'smart input',
      'quick add',
      'smart date parsing',
      'natural language date',
      'type a date in words',
      'magic input',
      'NLP input',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Understands as you type',
        value: '"tomorrow" → Tomorrow · "5pm" → 5:00 PM · "#personal" → Personal',
        plain:
          'Each time a few words make sense as a date, a time or a list, they’re tinted and set at once, before Enter.',
      },
      {
        kind: 'behavior',
        term: 'Taken out of the name',
        value: '“Coffee with Ali tomorrow 5pm #personal” → “Coffee with Ali”',
        plain: 'When the task is added, the words that set the date and the list come out of its name.',
      },
      {
        kind: 'appearance',
        term: 'Name',
        value: 'font-size: 14px · font-weight: 600',
        plain: 'The name is the first line of the editor, a little bolder than the description under it.',
      },
      {
        kind: 'behavior',
        term: 'Enter to add',
        plain: 'Enter adds the task and empties the field for the next one, so a list can be typed in one go.',
      },
    ],
    platforms: {
      ios: { name: 'Text field', api: 'Custom view; no built-in component (NSDataDetector finds dates in text)' },
      android: { name: 'Text field', api: 'Custom view; no built-in component' },
      web: { name: 'Text field', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      {
        element: 'date-picker',
        when: 'When the date is the main thing being set, or people need to see the month to choose a day.',
      },
      {
        element: 'mention-menu',
        when: 'To pick a person or a list from a menu after typing @ or #, rather than have words understood.',
      },
    ],
  },
  {
    id: 'natural-language-input-date',
    name: 'Date words',
    htmlTag: '<span>',
    variant: 'tomorrow 5pm · tinted',
    summary: 'The words the field took as the date and time, tinted where they are in the sentence.',
    aliases: ['date token', 'highlighted date', 'parsed date', 'recognized text'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Tint',
        value: {
          light: 'color: #0b7a80 · background: #e1f1f2',
          dark: 'color: #3cbfc6 · background: rgb(60 191 198 / 0.16)',
        },
        plain: 'Pale teal behind teal words, only as wide as the letters, so nothing moves when it appears.',
      },
      {
        kind: 'behavior',
        term: 'Grows with the sentence',
        plain: '“tomorrow” is tinted on its own first; “5pm” right after it joins it, and the time is set too.',
      },
    ],
  },
  {
    id: 'natural-language-input-list',
    name: 'List words',
    htmlTag: '<span>',
    variant: '#personal · tinted',
    summary: 'A # and the name of a list: the task will go in that list instead of the Inbox.',
    aliases: ['project token', 'hashtag', 'list tag'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Same tint',
        plain: 'Tinted like the date, so everything the field understood looks alike.',
      },
      {
        kind: 'behavior',
        term: 'Only real lists',
        plain: 'It lights up only when the words after # are the name of a list that exists.',
      },
    ],
  },
  {
    id: 'natural-language-input-chip',
    name: 'Date chip',
    htmlTag: '<button>',
    variant: 'Tomorrow 5:00 PM',
    summary: 'The date and time the field understood, written out in full, so a wrong reading is easy to catch.',
    aliases: ['date button', 'due date chip', 'parsed result', 'preview'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Set',
        value: {
          light: 'color: #0b7a80 · border: rgb(11 122 128 / 0.35)',
          dark: 'color: #3cbfc6 · border: rgb(60 191 198 / 0.4)',
        },
        plain: 'Gray and labeled Date until a date is understood, then teal with the date and an ×.',
      },
      {
        kind: 'behavior',
        term: 'The × clears it',
        plain: 'Clearing the chip drops the date and leaves the words in the name as plain text.',
      },
    ],
  },
  {
    id: 'natural-language-input-list-menu',
    name: 'List menu',
    htmlTag: '<button aria-haspopup="listbox">',
    variant: 'Inbox, then # Personal',
    summary: 'The list the task goes in, at the bottom left. It shows Inbox until a #list is typed, then that list.',
    aliases: ['project picker', 'list picker', 'project dropdown'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Set',
        value: { light: 'background: #e1f1f2', dark: 'background: rgb(60 191 198 / 0.16)' },
        plain: 'A pale teal background and a teal # show the list came from the words.',
      },
    ],
  },
  {
    id: 'natural-language-input-submit',
    name: 'Add button',
    htmlTag: '<button type="submit">',
    variant: 'Add task',
    summary: 'Adds the task, as Enter does. It stays faded while the name is empty.',
    aliases: ['add task button', 'save button', 'submit'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Color',
        value: { light: 'background: #0b7a80', dark: 'background: #3cbfc6' },
        plain: 'The one filled button, next to a gray Cancel.',
      },
      {
        kind: 'appearance',
        term: 'Empty',
        value: 'opacity: 0.45',
        plain: 'Faded with no name typed, since there’s nothing to add yet.',
      },
    ],
  },
];
