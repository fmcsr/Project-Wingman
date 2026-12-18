import type { UiElementSpec } from '../../../catalog';

/** Parts of the Date picker element, in the order they appear. `value` fields are the actual values from DatePicker. */
export const datePickerSpecs: UiElementSpec[] = [
  {
    id: 'date-picker',
    name: 'Date picker',
    htmlTag: '<button aria-haspopup="dialog">',
    variant: 'Due date · open',
    summary:
      'A field that shows a date in words and opens a calendar under it to change it: here, when a task is due.',
    aliases: [
      'calendar',
      'calendar picker',
      'date field',
      'date input',
      'calendar dropdown',
      'datepicker',
      'date and time picker',
      'the little calendar',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Written-out value',
        value: 'Tue, Nov 24 · 9:00 AM',
        plain:
          'The weekday, the date and the time in words, so nobody has to wonder whether 03/12 means March or December.',
      },
      {
        kind: 'appearance',
        term: 'Field',
        value: {
          light: 'height: 32px · border: 1px solid #e5e5e5 · border-radius: 8px',
          dark: 'height: 32px · border: 1px solid #363636 · border-radius: 8px',
        },
        plain: 'A bordered button with a calendar icon in front and a chevron after, which says it opens something.',
      },
      {
        kind: 'appearance',
        term: 'Open ring',
        value: {
          light: 'border-color: #0b7a80 · box-shadow: 0 0 0 3px rgb(11 122 128 / 0.18)',
          dark: 'border-color: #3cbfc6 · box-shadow: 0 0 0 3px rgb(60 191 198 / 0.22)',
        },
        plain: 'While the calendar is open, the field keeps a teal outline, so it’s clear what the panel belongs to.',
      },
      {
        kind: 'behavior',
        term: 'Keyboard',
        value: 'arrows · Page Up / Page Down · Enter · Esc',
        plain:
          'Arrow keys move a day or a week, Page Up and Page Down a month, Enter picks the day and Esc closes the calendar.',
      },
    ],
    platforms: {
      ios: { name: 'Date picker', api: 'SwiftUI DatePicker with .datePickerStyle(.graphical)' },
      android: { name: 'Date picker', api: 'Jetpack Compose DatePickerDialog with DatePicker; TimePicker for the time' },
      web: { name: 'Date picker', api: 'shadcn/ui Calendar in a Popover, or HTML <input type="datetime-local">' },
    },
    useInstead: [
      {
        element: 'wheel-picker',
        when: 'On a phone, for a time or a date near today, spun with the thumb.',
      },
      {
        element: 'input-mask',
        when: 'When people know the date by heart, like a birthday: typing it beats paging back through the years.',
      },
    ],
  },
  {
    id: 'date-picker-popover',
    name: 'Calendar panel',
    htmlTag: '<div role="dialog">',
    variant: 'Under the field · 10px corners',
    summary: 'The panel that opens under the field with all it takes to pick a date and a time, floating over the page.',
    aliases: ['calendar popup', 'date dropdown', 'the calendar box'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Floats over the page',
        value: {
          light: 'border-radius: 10px · box-shadow: 0 10px 28px rgb(0 0 0 / 0.12)',
          dark: 'border-radius: 10px · box-shadow: 0 10px 28px rgb(0 0 0 / 0.45)',
        },
        plain: 'A soft shadow lifts it off the task below, which stays in place underneath.',
      },
      {
        kind: 'behavior',
        term: 'Closes once picked',
        value: 'opens in 150ms · closes on the time',
        plain:
          'Picking a day leaves it open for the time; picking the time closes it. Esc or a click outside closes it too.',
      },
    ],
  },
  {
    id: 'date-picker-quick-picks',
    name: 'Quick picks',
    htmlTag: '<ul>',
    variant: 'Today · Tomorrow · Next week',
    summary: 'The dates people pick most, one click each, before the calendar.',
    aliases: ['shortcuts', 'presets', 'suggested dates'],
    concepts: [
      {
        kind: 'behavior',
        term: 'The usual dates first',
        value: 'Today · Tomorrow · Next week',
        plain: 'Most due dates are close by, and these cover them without touching the calendar.',
      },
      {
        kind: 'appearance',
        term: 'Weekday beside',
        value: 'Wed · Thu · Mon',
        plain:
          'On wide panels each one shows the weekday it stands for, so “Next week” isn’t a guess; narrow ones show chips.',
      },
    ],
  },
  {
    id: 'date-picker-header',
    name: 'Month header',
    htmlTag: '<h2 aria-live="polite">',
    variant: 'November 2026 · ‹ ›',
    summary: 'The month shown, with arrows to page to the one before or after.',
    aliases: ['month switcher', 'month arrows', 'calendar header'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Month and year',
        value: '13px · font-weight: 600',
        plain: 'The month written out with its year, the only bold text in the calendar.',
      },
      {
        kind: 'behavior',
        term: 'Pages a month',
        value: '‹ › · 26px · slides in over 280ms',
        plain: 'The arrows step a month back or forward, and the new month slides in from the side it comes from.',
      },
    ],
  },
  {
    id: 'date-picker-weekdays',
    name: 'Weekday letters',
    htmlTag: '<th abbr="Sunday">',
    variant: 'S M T W T F S',
    summary: 'One letter over each column, so every day’s place in the week is plain.',
    aliases: ['day names', 'weekday row', 'the letters on top'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Week start',
        value: 'Sunday first',
        plain: 'The first column follows the region: Sunday in the US, Monday in most of Europe.',
      },
      {
        kind: 'appearance',
        term: 'Quiet labels',
        value: { light: '11px · color: #9a9a9a', dark: '11px · color: #6f6f6f' },
        plain: 'Small and gray, so they guide the eye without competing with the dates.',
      },
    ],
  },
  {
    id: 'date-picker-today',
    name: 'Today marker',
    htmlTag: '<td aria-current="date">',
    variant: 'Wednesday the 18th',
    summary: 'Today’s number in teal with a dot under it: a fixed point to count from.',
    aliases: ['current date', 'today highlight', 'the dot under today'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Colored number',
        value: {
          light: 'color: #0b7a80 · font-weight: 700 · 3px dot',
          dark: 'color: #3cbfc6 · font-weight: 700 · 3px dot',
        },
        plain: 'Marked with color and a dot rather than a filled circle, so it never looks chosen.',
      },
      {
        kind: 'behavior',
        term: 'Counting from today',
        value: 'aria-current="date"',
        plain: 'People pick dates from today (“next Thursday”, “in two weeks”), so the eye starts here.',
      },
    ],
  },
  {
    id: 'date-picker-selected',
    name: 'Chosen day',
    htmlTag: '<td aria-selected="true">',
    variant: 'Tuesday the 24th',
    summary: 'The date in the field, drawn as a filled teal circle.',
    aliases: ['selected date', 'highlighted day', 'the filled circle'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Filled circle',
        value: {
          light: 'background: #0b7a80 · color: #ffffff · 26px',
          dark: 'background: #3cbfc6 · color: #0d2224 · 26px',
        },
        plain: 'The strongest mark in the calendar: there’s only ever one.',
      },
      {
        kind: 'behavior',
        term: 'Pops in',
        value: 'scale: 0.6 → 1 · 260ms',
        plain: 'A new pick grows into place, so the click is plainly taken.',
      },
    ],
  },
  {
    id: 'date-picker-time',
    name: 'Time list',
    htmlTag: '<ul role="listbox">',
    variant: 'Half-hour steps · 9:00 AM chosen',
    summary: 'Times half an hour apart beside the month; the chosen one is tinted teal.',
    aliases: ['time slots', 'time dropdown', 'hours list'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Tinted choice',
        value: {
          light: 'background: #e1f1f2 · color: #0b7a80',
          dark: 'background: rgb(60 191 198 / 0.16) · color: #3cbfc6',
        },
        plain: 'A soft tint rather than a filled circle, so the day stays the main choice.',
      },
      {
        kind: 'behavior',
        term: 'Opens at the choice',
        value: '30-minute steps',
        plain: 'The list opens around the current time choice; later times fade out at the bottom, where it scrolls.',
      },
    ],
  },
];
