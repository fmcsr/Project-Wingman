import type { UiElementSpec } from '../../../catalog';

/** Parts of the Temperature range bars element, in the order they appear. `value` fields are the actual values from RangeBars. */
export const rangeBarsSpecs: UiElementSpec[] = [
  {
    id: 'range-bars',
    name: 'Temperature range bars',
    htmlTag: '<ul>',
    variant: 'Ten days · one shared scale',
    summary:
      'A forecast where each day’s low and high make a bar on a scale the whole week shares, so the warmer days, the colder ones and how much each swings show at a glance.',
    aliases: [
      'temperature bars',
      'forecast bars',
      'high and low bars',
      'min max bars',
      'floating bar chart',
      'range chart',
      'the colored bars in the weather app',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Shared scale',
        value: 'Lisbon 10°–21° · Oslo −7°–5°',
        plain:
          'Every bar sits on the same line, from the week’s lowest low to its highest high, so a bar further right is a warmer day and a longer one a day that swings more.',
      },
      {
        kind: 'appearance',
        term: 'Color carries the temperature',
        value: 'violet −12° · blue −3° · teal 6° · green 13° · yellow 19° · orange 25° · red 32°',
        plain:
          'The bars are slices of one gradient pinned to real temperatures, so a cold week looks blue and a mild one green to yellow, whatever its scale.',
      },
      {
        kind: 'behavior',
        term: 'Grows from the middle',
        value: 'clip-path: inset() · 640ms · 55ms between rows',
        plain:
          'Each bar opens out both ways from the middle of its range, row after row, so the eye follows the week from top to bottom.',
      },
    ],
    platforms: {
      ios: { name: 'Range bar chart', api: 'Swift Charts BarMark(xStart:xEnd:y:)' },
      android: { name: 'Range bars', api: 'Custom view; no built-in component' },
      web: { name: 'Range bars', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      {
        element: 'candlestick',
        when: 'For prices, where the open and the close matter as much as the low and the high.',
      },
      { element: 'gantt-chart', when: 'When the bars are stretches of time, like tasks across weeks.' },
      { element: 'range-slider', when: 'When people set a range themselves, like the prices a search should show.' },
    ],
  },
  {
    id: 'range-bars-header',
    name: 'Card header',
    htmlTag: '<h2>',
    variant: '10-Day Forecast · small capitals',
    summary: 'The card’s small heading, in gray capitals beside an icon, as the app labels each of its cards.',
    aliases: ['card title', 'section label', 'the small title on top'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Small capitals',
        value: '11px · font-weight: 600 · uppercase · rgb(255 255 255 / 0.62)',
        plain: 'Quiet enough to step back behind the days, clear enough to say what the card holds.',
      },
    ],
  },
  {
    id: 'range-bars-sky',
    name: 'Weather symbol',
    htmlTag: '<img>',
    variant: 'Sun · clouds · rain with its chance',
    summary:
      'The day’s sky as a small colored symbol; on a day of rain or snow, the chance of it sits under the symbol in light blue.',
    aliases: ['weather icon', 'condition icon', 'chance of rain'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Multicolor symbols',
        value: 'sun #ffd23f · clouds #ffffff · drops #7fd4ff',
        plain: 'Each part of the symbol keeps its own color, so sun, cloud and rain read even at 21px.',
      },
      {
        kind: 'appearance',
        term: 'Chance under the symbol',
        value: '10px · font-weight: 700 · #7fd4ff',
        plain: 'Only shown when it’s worth knowing, so a dry week stays uncluttered.',
      },
    ],
  },
  {
    id: 'range-bars-low',
    name: 'Low',
    htmlTag: '<span>',
    variant: 'Dimmed · before the bar',
    summary: 'The day’s lowest temperature, dimmed and on the left, on the cold side where the bar starts.',
    aliases: ['minimum', 'overnight low', 'min temperature'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Dimmed',
        value: 'color: rgb(255 255 255 / 0.62)',
        plain: 'Softer than the high, so the eye goes to the bar and the warmest part of the day first.',
      },
      {
        kind: 'appearance',
        term: 'Tabular figures',
        value: 'font-variant-numeric: tabular-nums · right-aligned',
        plain: 'Every digit the same width, so the numbers stand in a straight column down the week.',
      },
    ],
  },
  {
    id: 'range-bars-track',
    name: 'Scale track',
    htmlTag: '<div>',
    variant: 'The week’s lowest to highest',
    summary:
      'The dim capsule behind each bar: the whole week’s range, the same in every row, so a bar’s place on it compares with the others.',
    aliases: ['track', 'background bar', 'the gray line behind'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Dim capsule',
        value: { light: 'height: 5px · rgb(0 24 64 / 0.24)', dark: 'height: 5px · rgb(0 0 0 / 0.32)' },
        plain: 'A darker line in the card, there to give each bar its place rather than to be read.',
      },
      {
        kind: 'behavior',
        term: 'Same ends in every row',
        value: '10° at the left · 21° at the right',
        plain: 'Its ends are the week’s coldest and warmest temperatures, not the day’s, so the bars line up across the week.',
      },
    ],
  },
  {
    id: 'range-bars-bar',
    name: 'Range bar',
    htmlTag: '<div>',
    variant: 'Low to high · gradient',
    summary: 'The day’s span from low to high, colored by the temperatures it covers: cooler on the left, warmer on the right.',
    aliases: ['temperature bar', 'floating bar', 'the colored bar'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Slice of one gradient',
        value: 'linear-gradient across the track · clipped to the low and the high',
        plain:
          'The gradient runs the whole track and each bar shows only its own stretch of it, so a temperature has the same color in every row.',
      },
      {
        kind: 'appearance',
        term: 'Capsule',
        value: 'height: 5px · border-radius: 3px',
        plain: 'A thin bar with round ends, light enough for ten of them to stack in a small card.',
      },
    ],
  },
  {
    id: 'range-bars-now',
    name: 'Current temperature',
    htmlTag: '<span>',
    variant: '16° on today’s bar',
    summary: 'A white dot on today’s bar at the temperature right now, between the day’s low and its high.',
    aliases: ['now marker', 'current temp dot', 'the white dot'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Ringed dot',
        value: {
          light: '7px · #ffffff · 2px ring in #336db6',
          dark: '7px · #ffffff · 2px ring in #212b3f',
        },
        plain: 'A ring in the card’s own color cuts the dot out of the bar under it.',
      },
      {
        kind: 'behavior',
        term: 'Lands last',
        value: 'scale: 0 → 1 · 320ms, after the bars',
        plain: 'It pops in once the bars are in, so it reads as a mark on the bar rather than a part of it.',
      },
    ],
  },
  {
    id: 'range-bars-high',
    name: 'High',
    htmlTag: '<span>',
    variant: 'White · after the bar',
    summary: 'The day’s highest temperature in full white, at the bar’s warm end.',
    aliases: ['maximum', 'daytime high', 'max temperature'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Full white',
        value: '15px · font-weight: 500 · #ffffff',
        plain: 'The brighter of the two numbers: the high is what most people look for.',
      },
    ],
  },
  {
    id: 'range-bars-pages',
    name: 'Page dots',
    htmlTag: '<div role="tablist">',
    variant: 'Location arrow · a dot per city',
    summary:
      'One mark per saved place along the bottom, an arrow for where you are and a dot for each other city. A swipe moves between them, and each place gets its own scale.',
    aliases: ['page control', 'page indicator', 'the dots at the bottom'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Swipe between places',
        value: '480ms · cubic-bezier(0.32, 0.72, 0, 1)',
        plain: 'The page follows the finger and settles on the next place, whose bars then grow in on their own scale.',
      },
      {
        kind: 'appearance',
        term: 'Current in white',
        value: 'the others rgb(255 255 255 / 0.45)',
        plain: 'The place on screen is the bright mark; the rest are dimmed.',
      },
    ],
  },
];
