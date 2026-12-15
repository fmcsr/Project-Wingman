import type { UiElementSpec } from '../../../catalog';

/** Parts of the Masonry grid element, in the order they appear. `value` fields are the actual values from MasonryGrid. */
export const masonryGridSpecs: UiElementSpec[] = [
  {
    id: 'masonry-grid',
    name: 'Masonry grid',
    htmlTag: '<section>',
    variant: 'Photo feed · shortest column first',
    summary:
      'Columns of cards as tall as their photos, packed so there are no gaps: each new card goes into whichever column is shortest so far. Photos keep their shapes, and the columns grow evenly.',
    aliases: [
      'pinterest layout',
      'waterfall layout',
      'staggered grid',
      'photo wall',
      'brick layout',
      'pin board',
      'the grid with different heights',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Shortest column first',
        value: 'heights.indexOf(Math.min(...heights))',
        plain:
          'Cards are placed in order, each in the column that is shortest at that moment, so no column runs far ahead of the others. The order reads roughly left to right, top to bottom.',
      },
      {
        kind: 'appearance',
        term: 'Columns by width',
        value: '2 under 400px · 3 under 520px · 4 under 760px · 5 wider',
        plain:
          'Columns keep about the same width and their number changes with the window, so photos stay big enough to see on a phone and don’t turn huge on a desktop.',
      },
      {
        kind: 'appearance',
        term: 'Round corners, narrow gaps',
        value: 'border-radius: 16px · gap: 8px',
        plain: 'Soft corners and thin gaps make the photos the content: no borders, captions or shadows.',
      },
      {
        kind: 'behavior',
        term: 'Color first',
        value: 'background: the photo’s main color',
        plain:
          'Each card shows its photo’s main color until the photo arrives, so the grid has its shape at once and photos don’t pop into empty holes.',
      },
      {
        kind: 'behavior',
        term: 'More as you scroll',
        plain:
          'Cards below the screen load as the feed scrolls toward them, each still going to the shortest column, so the bottom edge fills in evenly.',
      },
    ],
    platforms: {
      ios: {
        name: 'Waterfall layout',
        api: 'Custom view; no built-in component (a SwiftUI Layout, or a UICollectionViewLayout subclass)',
      },
      android: { name: 'Staggered grid', api: 'Jetpack Compose LazyVerticalStaggeredGrid' },
      web: {
        name: 'Masonry layout',
        api: 'Custom; no built-in component (CSS columns, or a script that places each card in the shortest column)',
      },
    },
    useInstead: [
      {
        element: 'lightbox',
        when: 'To look at one photo large, with the others a swipe away.',
      },
    ],
  },
  {
    id: 'masonry-grid-card',
    name: 'Card',
    htmlTag: '<a>',
    variant: 'Photo · its own height',
    summary:
      'One photo, as wide as its column and as tall as the photo’s shape needs. On hover it darkens and shows what can be done with it.',
    aliases: ['pin', 'tile', 'photo card', 'thumbnail'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Natural height',
        value: 'aspect-ratio: 3 / 5 to 1 / 1',
        plain: 'Tall photos make tall cards and square ones square cards; nothing is cropped to fit a row.',
      },
      {
        kind: 'behavior',
        term: 'Fades in',
        value: 'opacity 0 → 1 in 450ms · translate 10px → 0 in 550ms',
        plain: 'The first screen comes in column by column; cards further down fade in as they’re reached.',
      },
      {
        kind: 'behavior',
        term: 'Hover scrim',
        value: 'background: rgb(0 0 0 / 0.38) · 150ms',
        plain: 'A dark layer over the photo keeps the white buttons readable on any picture.',
      },
    ],
  },
  {
    id: 'masonry-grid-board',
    name: 'Board picker',
    htmlTag: '<button>',
    variant: 'Board name · chevron',
    summary: 'The board the photo will be saved to, shown on hover. A click opens a list of boards to pick another.',
    aliases: ['collection picker', 'folder picker', 'save to board'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Name and chevron',
        value: 'color: #fff · 13px 600',
        plain: 'White words with a small chevron, on the scrim at the top left.',
      },
      {
        kind: 'behavior',
        term: 'Last board used',
        value: '“Ideas”',
        plain: 'It names the board used last, so Save puts the photo where the person most likely wants it.',
      },
    ],
  },
  {
    id: 'masonry-grid-save',
    name: 'Save button',
    htmlTag: '<button>',
    variant: 'Save → Saved',
    summary: 'Saves the photo to the board named beside it in one click. Once it’s saved, it says Saved.',
    aliases: ['bookmark', 'pin it', 'add to collection', 'the save button on the picture'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Accent pill',
        value: {
          light: 'height: 32px · border-radius: 16px · background: #1f5eff',
          dark: 'height: 32px · border-radius: 16px · background: #3d7bff',
        },
        plain: 'The one colored thing over the photo, at the top right where the pointer finds it.',
      },
      {
        kind: 'behavior',
        term: 'Saved',
        value: 'background: #111111 · “Saved”',
        plain: 'After a click it turns black and says Saved, so the person sees it worked without leaving the feed.',
      },
    ],
  },
  {
    id: 'masonry-grid-menu',
    name: 'More menu',
    htmlTag: '<button aria-label="More options">',
    variant: 'Three dots · white circle',
    summary: 'Opens what else can be done with the photo, such as download, hide or report, next to the share button.',
    aliases: ['three dots', 'more options', 'overflow menu', 'the dots button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'White circles',
        value: '30px · background: rgb(255 255 255 / 0.92)',
        plain: 'Share and More sit at the bottom right as small white circles with dark icons.',
      },
      {
        kind: 'behavior',
        term: 'Only on hover',
        plain:
          'Kept off the photos until the pointer is on one, so the grid stays calm. On touch screens a long press shows them instead.',
      },
    ],
  },
];
