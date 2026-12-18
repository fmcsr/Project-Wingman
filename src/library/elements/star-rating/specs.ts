import type { UiElementSpec } from '../../../catalog';

/** Parts of the Star rating element, in the order they appear. `value` fields are the actual values from StarRating. */
export const starRatingSpecs: UiElementSpec[] = [
  {
    id: 'star-rating',
    name: 'Star rating',
    htmlTag: '<fieldset>',
    variant: 'Five stars · whole stars · word for the score',
    summary:
      'Five stars in a row to give a score from one to five. They fill up to the star under the pointer, and a click sets the score.',
    aliases: [
      'rating stars',
      'five stars',
      'review stars',
      'rate this',
      'score input',
      'the stars you click to rate',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Hover preview',
        plain:
          'Moving across the stars fills them up to the one under the pointer and names that score, before anything is set. Moving off shows the score that is set again.',
      },
      {
        kind: 'appearance',
        term: 'Star size',
        value: '30px · 4px apart',
        plain: 'Big enough to hit one star and not its neighbor; on a touch screen they’re usually bigger still.',
      },
      {
        kind: 'behavior',
        term: 'Five radio buttons',
        value: '<fieldset> · 5 × <input type="radio">',
        plain:
          'On the web it’s usually five radio buttons dressed as stars, so the arrow keys move between scores and a screen reader hears “4 stars, 4 of 5”.',
      },
      {
        kind: 'behavior',
        term: 'No Jetpack Compose component',
        plain: 'Android’s older views have a RatingBar; Compose apps draw their own row of stars.',
      },
    ],
    platforms: {
      ios: { name: 'Star rating', api: 'Custom view; no built-in component' },
      android: { name: 'Rating bar', api: 'RatingBar (Android Views)' },
      web: { name: 'Star rating', api: 'Custom view; no built-in component' },
    },
    useInstead: [
      { element: 'like-animation', when: 'For a quick “I like this” rather than a score.' },
      { element: 'range-slider', when: 'For a score on a finer scale, such as 0 to 10.' },
      {
        element: 'segmented-control',
        when: 'For a few labeled answers, such as Too easy, Just right, Too hard, where stars would hide what each means.',
      },
    ],
  },
  {
    id: 'star-rating-average',
    name: 'Average rating',
    htmlTag: '<p>',
    variant: 'Number · stars · count',
    summary:
      'Everyone’s ratings so far, in one number with one decimal, over small stars that show the same and how many ratings it’s based on.',
    aliases: ['overall rating', 'average score', 'rating summary'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Big number',
        value: '40px bold · one decimal',
        plain: 'The first thing people look for, so it’s the largest text in the panel.',
      },
      {
        kind: 'appearance',
        term: 'Rating count',
        value: '2,318 ratings',
        plain: 'A 4.6 from thousands of people means more than a 5.0 from three, so the count sits right under it.',
      },
    ],
  },
  {
    id: 'star-rating-partial',
    name: 'Partial star',
    htmlTag: '<svg>',
    variant: 'Filled 60%',
    summary: 'The last star of the average, filled only as far as the decimal: 4.6 fills the fifth star 60% of the way.',
    aliases: ['half star', 'part-filled star', 'fractional star'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Clipped fill',
        value: 'clip-path: inset(0 40% 0 0)',
        plain: 'An empty star with a filled star over it, cut off at the decimal. Some shops round to the nearest half instead.',
      },
    ],
  },
  {
    id: 'star-rating-histogram',
    name: 'Rating bars',
    htmlTag: '<table>',
    variant: '5 to 1 · share of ratings',
    summary:
      'A bar for each score, from five stars down to one, as long as its share of the ratings: how they spread behind the average.',
    aliases: ['rating breakdown', 'star histogram', 'distribution bars'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Spread',
        value: '74% · 16% · 5% · 2% · 3%',
        plain:
          'Two products can both average 4.6: one mostly fives with a few angry ones, the other all fours and fives. The bars tell them apart.',
      },
      {
        kind: 'appearance',
        term: 'Gray bars',
        value: { light: '#5d5d68 on #ececf0', dark: '#b4b4bd on #2c2c31' },
        plain: 'Kept gray so the stars stay the only color in the panel.',
      },
    ],
  },
  {
    id: 'star-rating-star',
    name: 'Star',
    htmlTag: '<input type="radio" aria-label="4 stars">',
    variant: 'Empty outline · filled amber',
    summary: 'One of the five: clicking it sets the score to its place in the row, the third star for three.',
    aliases: ['rating star', 'star button', 'star icon'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Filled and empty',
        value: { light: 'fill #f2a20c · outline #c4c4cc', dark: 'fill #f7b32b · outline #5a5a63' },
        plain: 'Empty stars are only an outline, so it’s clear at a glance how many are lit.',
      },
      {
        kind: 'behavior',
        term: 'Pop',
        value: 'scale 1 → 1.3 → 1 · 380ms · 45ms apart',
        plain: 'Set, the lit stars swell one after another, a small reward that says the score was taken.',
      },
    ],
  },
  {
    id: 'star-rating-word',
    name: 'Score word',
    htmlTag: '<output>',
    variant: 'Terrible · Poor · Okay · Great · Excellent',
    summary:
      'A word for the score under the pointer, then for the one set, so people know what a three means before they give it.',
    aliases: ['rating label', 'score text', 'rating caption'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Preview, then set',
        value: { light: 'gray · then #1b1b1f 600', dark: 'gray · then #f1f1f3 600' },
        plain: 'Gray while the pointer is only passing over, darker and bolder once the score is set.',
      },
    ],
  },
];
