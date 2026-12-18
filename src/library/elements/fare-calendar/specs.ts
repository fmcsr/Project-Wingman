import type { UiElementSpec } from '../../../catalog';

/** Parts of the Fare calendar element, in the order they appear. `value` fields are the actual values from FareCalendar. */
export const fareCalendarSpecs: UiElementSpec[] = [
  {
    id: 'fare-calendar',
    name: 'Fare calendar',
    htmlTag: '<div role="dialog">',
    variant: 'Round trip · a fare under every day',
    summary:
      'A date picker for flights that shows a fare under every day, so the cheap days stand out before anyone picks: here, a round trip in December.',
    aliases: [
      'price calendar',
      'low fare calendar',
      'calendar with prices',
      'cheapest days calendar',
      'flexible dates picker',
      'flight date picker',
      'the calendar that shows prices under the dates',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Fare under each day',
        value: { light: '10.5px · color: #6b6e76', dark: '10.5px · color: #a0a3aa' },
        plain:
          'Every day carries the cheapest round trip that leaves then, in small type under the date, so comparing days takes a glance instead of a search for each one.',
      },
      {
        kind: 'behavior',
        term: 'Fares follow the departure',
        value: '7-day trips → round trips leaving Tue, Dec 8',
        plain:
          'Before the first pick, a day’s fare is a trip of a set length that leaves that day. Once the departure is picked, every later day shows the whole trip if it comes back that day.',
      },
      {
        kind: 'behavior',
        term: 'Range selection',
        value: 'first click: departure · second click: return',
        plain:
          'The first click sets the departure and the second the return; in between, a light band follows the pointer to show the trip each day would make.',
      },
      {
        kind: 'appearance',
        term: 'Two months side by side',
        value: 'one month under 470px wide',
        plain: 'Wide screens show December and January together, so a trip over the turn of the month fits in one view.',
      },
    ],
    platforms: {
      ios: { name: 'Calendar view', api: 'UIKit UICalendarView with UICalendarView.Decoration.customView(_:)' },
      android: { name: 'Date range picker', api: 'Custom view; no built-in component' },
      web: { name: 'Range calendar', api: 'shadcn/ui Calendar with mode="range" and a custom DayButton' },
    },
    useInstead: [
      { element: 'date-picker', when: 'When the date doesn’t change the price, like a due date or a meeting.' },
      { element: 'calendar-heatmap', when: 'To show a figure for every day of a year at a glance, with nothing to pick.' },
    ],
  },
  {
    id: 'fare-calendar-fields',
    name: 'Date fields',
    htmlTag: '<input readonly>',
    variant: 'Departure · Return · the one waiting outlined',
    summary:
      'The trip’s two dates side by side. The one the next click fills is outlined, so it’s clear whether a click sets the departure or the return.',
    aliases: ['departure and return', 'date inputs', 'from and to dates', 'the two date boxes'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Active field',
        value: { light: 'border: 2px solid #3157d5', dark: 'border: 2px solid #a3b9ff' },
        plain: 'The field the calendar is filling gets a blue outline; once the departure is picked, it moves to Return.',
      },
      {
        kind: 'appearance',
        term: 'Written-out date',
        value: 'Tue, Dec 8',
        plain: 'Dates in words with their weekday, since a trip’s weekdays matter: the Tuesday flight is often the cheap one.',
      },
    ],
  },
  {
    id: 'fare-calendar-day',
    name: 'Day with its fare',
    htmlTag: '<td role="gridcell">',
    variant: 'Number · fare under it',
    summary: 'One day of the month with the cheapest fare for it underneath. Gray means an ordinary price for these dates.',
    aliases: ['date cell', 'day with price', 'price under the date'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Number over fare',
        value: '13px number · 10.5px fare · rows 34–48px',
        plain: 'The day’s number on top and its fare in smaller type under it, both centered in the cell.',
      },
      {
        kind: 'behavior',
        term: 'Hover ring',
        value: { light: '1px ring · #9aa0aa', dark: '1px ring · #80848c' },
        plain: 'The day under the pointer gets a thin ring, so it’s clear which one a click would pick.',
      },
      {
        kind: 'behavior',
        term: 'Days out of reach',
        value: { light: 'color: #b4b7bd · no fare', dark: 'color: #5c5f66 · no fare' },
        plain: 'Once the departure is set, the days before it fade and lose their fares: the return can’t come first.',
      },
    ],
  },
  {
    id: 'fare-calendar-low',
    name: 'Low fare',
    htmlTag: '<td role="gridcell">',
    variant: 'Green · semibold',
    summary: 'A day whose fare is among the lowest shown, set in green, so the cheap days stand out across the month.',
    aliases: ['cheapest day', 'green price', 'cheap date', 'best price day'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Green for low',
        value: { light: 'color: #13803b · font-weight: 600', dark: 'color: #74d395 · font-weight: 600' },
        plain: 'Only the low fares get color; the rest stay gray, so green reads as cheap without a legend.',
      },
      {
        kind: 'behavior',
        term: 'Low among what’s shown',
        value: 'up to $385 a week trip · up to $372 a return',
        plain:
          'What counts as low depends on the fares on screen: the cheap week trips first, then the cheap returns once the departure is set.',
      },
    ],
  },
  {
    id: 'fare-calendar-endpoint',
    name: 'Departure and return',
    htmlTag: '<td aria-selected="true">',
    variant: 'Tue, Dec 8 → Wed, Dec 16',
    summary: 'The trip’s two ends as filled blue circles: the first click makes the departure, the second the return.',
    aliases: ['selected dates', 'start and end date', 'the blue circles'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Filled circle',
        value: {
          light: 'background: #3157d5 · color: #ffffff · 30px',
          dark: 'background: #a3b9ff · color: #10204f · 30px',
        },
        plain: 'The strongest mark in the calendar, so the two ends of the trip are found first.',
      },
      {
        kind: 'behavior',
        term: 'Pops in',
        value: 'scale: 0.6 → 1 · 260ms',
        plain: 'A pick grows into place, so the click is plainly taken.',
      },
    ],
  },
  {
    id: 'fare-calendar-range',
    name: 'Trip range',
    htmlTag: '<td role="gridcell">',
    variant: 'Band between the two ends',
    summary: 'The days between the departure and the return, joined by a light blue band: the trip’s length at a glance.',
    aliases: ['date range', 'selected range', 'highlighted days', 'the band between the dates'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Band',
        value: { light: 'background: #e8edfc', dark: 'background: rgb(163 185 255 / 0.17)' },
        plain:
          'A tint behind whole cells, from the middle of one circle to the middle of the other; at the end of a week it stops square and goes on in the next row.',
      },
      {
        kind: 'behavior',
        term: 'Preview while picking',
        value: { light: 'background: #f1f4fd', dark: 'background: rgb(163 185 255 / 0.09)' },
        plain:
          'Before the second click, a lighter band follows the pointer, so the trip each return day would make shows before it’s picked.',
      },
    ],
  },
  {
    id: 'fare-calendar-summary',
    name: 'Trip summary',
    htmlTag: '<output>',
    variant: 'Round trip · 8 days · $358',
    summary: 'Once both days are picked, the footer sums up the trip, its length and its price, next to Done.',
    aliases: ['total price', 'trip length', 'price summary'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Price in bold',
        value: '16px · font-weight: 600',
        plain: 'The total in bold, with the trip’s length in small gray type above it.',
      },
      {
        kind: 'behavior',
        term: 'Takes the note’s place',
        value: 'Prices in USD for 7-day trips → Round trip · 8 days',
        plain: 'Until both days are picked, the footer says what the fares mean; then it shows what the picked trip costs.',
      },
    ],
  },
];
