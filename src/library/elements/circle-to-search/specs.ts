import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Circle to Search element, in the order they appear. `value` fields are the actual values from
 * CircleToSearch.
 */
export const circleToSearchSpecs: UiElementSpec[] = [
  {
    id: 'circle-to-search',
    name: 'Circle to Search',
    variant: 'Android · sneakers circled in a post',
    summary:
      'Searching for something on the screen by drawing around it, in any app: hold the navigation handle, circle the thing you mean, and results for it come up without leaving the app.',
    aliases: [
      'search what’s on screen',
      'visual search',
      'draw to search',
      'highlight to search',
      'search by image',
      'reverse image search',
      'scribble to search',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Hold the handle',
        value: 'about half a second',
        plain:
          'Touching and holding the navigation handle freezes the screen and dims it. It works over any app, because the handle belongs to the system.',
      },
      {
        kind: 'appearance',
        term: 'Drawn line',
        value: 'white · 5px · round ends',
        plain: 'The line follows the finger as it draws; the dimmed screen under it keeps it visible on light photos.',
      },
      {
        kind: 'behavior',
        term: 'Circle, scribble or tap',
        plain:
          'Any mark around or over the thing will do: the system finds the object and draws the box around it itself.',
      },
      {
        kind: 'appearance',
        term: 'Selection',
        value: 'white corners · the rest rgb(0 0 0 / 0.5)',
        plain: 'The line turns into four corners around what was found, and everything else dims further.',
      },
    ],
    platforms: {
      android: { name: 'Circle to Search', api: 'System feature on many Android phones; apps can’t open it' },
      ios: { name: 'Visual intelligence', api: 'System feature, on a screenshot (highlight to search); apps can’t open it' },
      web: { name: 'Image search', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      {
        element: 'search-bar',
        when: 'When people can name what they’re looking for and would rather type it.',
      },
      {
        element: 'context-menu',
        when: 'For a few actions on one image, like Search for this image, from a long press or a right-click.',
      },
    ],
  },
  {
    id: 'circle-to-search-sheet',
    name: 'Results sheet',
    htmlTag: '<div role="dialog">',
    variant: 'Products for the sneakers',
    summary:
      'Slides up from the bottom with what the search found; the frozen screen moves up so the selection stays in sight above it.',
    aliases: ['results panel', 'search results', 'bottom sheet'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Corners',
        value: 'border-radius: 28px 28px 0 0',
        plain: 'Large rounded top corners and a grabber, so it reads as a sheet that can be dragged up for more.',
      },
      {
        kind: 'behavior',
        term: 'Leaves the selection in view',
        plain: 'It stops below the circled thing, so you can see what the results are for.',
      },
    ],
  },
  {
    id: 'circle-to-search-query',
    name: 'Search box',
    htmlTag: '<input type="search">',
    variant: 'With the circled sneakers',
    summary: 'What was circled, as a small picture, with room to add words: “in black”, “for trail running”.',
    aliases: ['add to your search', 'search field', 'query box'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Thumbnail',
        value: '30 × 30px · border-radius: 8px',
        plain: 'The circled part of the screen, so the picture is the first part of the search.',
      },
      {
        kind: 'behavior',
        term: 'Picture and words',
        plain: 'Typing or saying words adds them to the picture, to narrow the results.',
      },
    ],
  },
  {
    id: 'circle-to-search-chips',
    name: 'Filters',
    htmlTag: '<div role="tablist">',
    variant: 'Products, chosen',
    summary: 'What kind of results to show: things to buy, pictures that look the same, or what it is.',
    aliases: ['filter chips', 'result tabs', 'search filters'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Chosen',
        value: { light: 'background: #d6e3ff', dark: 'background: #284777' },
        plain: 'The chosen filter is filled with a soft blue; the others are outlined.',
      },
    ],
  },
  {
    id: 'circle-to-search-result',
    name: 'Product result',
    htmlTag: '<a>',
    variant: 'Photo, name, price and store',
    summary: 'One match: the product’s photo, its name, the price and the store selling it.',
    aliases: ['product card', 'shopping result', 'visual match'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Two across',
        value: '4:3 photos · border-radius: 12px',
        plain: 'Photos first in two columns, so the matches can be compared by eye.',
      },
      {
        kind: 'behavior',
        term: 'Same thing, many stores',
        plain: 'The same sneaker comes up from different stores and in its other colors.',
      },
    ],
  },
  {
    id: 'circle-to-search-handle',
    name: 'Navigation handle',
    variant: 'Gesture navigation',
    summary: 'The short bar at the bottom of the screen. Swipes on it go home or switch apps; holding it starts the search.',
    aliases: ['home bar', 'gesture bar', 'nav handle'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Always on top',
        value: '4px high · rounded',
        plain: 'The system draws it over every app and over the results, so it’s always there to hold.',
      },
    ],
  },
];
