import type { UiElementSpec } from '../../../catalog';

/** Parts of the Pagination element, in the order they appear. `value` fields are the actual values from Pagination. */
export const paginationSpecs: UiElementSpec[] = [
  {
    id: 'pagination',
    name: 'Pagination',
    htmlTag: '<nav aria-label="Pagination">',
    variant: 'Numbered · first and last page always shown',
    summary:
      'Page links at the foot of a long list split into pages. They show where you are in it, take you a page on or back, or jump to any page, with an ellipsis standing in for the pages between.',
    aliases: [
      'page numbers',
      'pager',
      'paging',
      'paginator',
      'page navigation',
      'next page buttons',
      'the 1 2 3 … at the bottom',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Seven slots',
        value: '1 … 4 5 6 … 25 · 30px each',
        plain:
          'The first and last page always show, then the current page with one on each side, and an ellipsis for each run of pages left out. There are always seven, so the pager keeps its width from page to page.',
      },
      {
        kind: 'behavior',
        term: 'A page per address',
        value: '?page=5',
        plain:
          'Every page has its own address, so Back returns to it, a link to it can be shared, and search engines reach every page. That’s what endless scrolling gives up.',
      },
      {
        kind: 'behavior',
        term: 'Swaps the list',
        value: 'ten new rows · back to the top of the list',
        plain:
          'Going to another page replaces the list rather than adding to it, and shows the new page from its first row.',
      },
      {
        kind: 'behavior',
        term: 'Read as links',
        value: '<a> in a <nav> · aria-current="page"',
        plain:
          'Every number is a real link inside a labeled navigation area, and the current one is marked, so a screen reader says “page 5, current page”.',
      },
      {
        kind: 'appearance',
        term: 'Tighter on narrow screens',
        value: 'arrows only below 440px · count beside the pager from 680px',
        plain:
          'With room to spare the count sits beside the pager; with less it moves above it, and on a phone Previous and Next shrink to their arrows.',
      },
    ],
    platforms: {
      web: { name: 'Pagination', api: 'shadcn/ui Pagination' },
    },
    useInstead: [
      {
        element: 'infinite-scroll',
        when: 'For a feed people browse rather than search, where there’s no particular page to come back to.',
      },
      { element: 'search-bar', when: 'When people look for one item they can name: a search finds it faster than paging.' },
      { element: 'carousel', when: 'For a handful of items seen one at a time, like photos, rather than pages of a list.' },
    ],
  },
  {
    id: 'pagination-results',
    name: 'Page of results',
    htmlTag: '<ul>',
    variant: 'Issues 41–50 · the last four',
    summary:
      'This page’s share of the list: ten issues, newest first. The page links swap them for another ten; the rest of the list never loads here.',
    aliases: ['results', 'list page', 'the items on this page'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Same number a page',
        value: '10 a page · 25 pages for 248',
        plain:
          'Every page holds the same number of items, so the count and the page numbers add up. Many lists let people choose 25 or 50 instead.',
      },
      {
        kind: 'behavior',
        term: 'Fade in',
        value: 'opacity 0 → 1, rising 4px, in 260ms',
        plain: 'A new page’s rows fade in together, so it’s clear the list has changed even when its rows look alike.',
      },
    ],
  },
  {
    id: 'pagination-summary',
    name: 'Result count',
    htmlTag: '<p>',
    variant: 'Showing 41–50 of 248',
    summary:
      'Which items this page shows and how many there are in all, so people know how far along they are and how much is left.',
    aliases: ['showing x of y', 'results count', 'item range'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Numbers in bold',
        value: {
          light: '12.5px · #5f6670 · numbers 600 in #1c2128',
          dark: '12.5px · #9aa1ab · numbers 600 in #e6e8eb',
        },
        plain: 'Muted words with the numbers picked out in the text color, so the range reads at a glance.',
      },
      {
        kind: 'behavior',
        term: 'Follows the page',
        value: 'first = (page − 1) × 10 + 1',
        plain:
          'It changes with each page: 1–10, then 11–20, on to 241–248 on the last page, which holds only what’s left.',
      },
    ],
  },
  {
    id: 'pagination-previous',
    name: 'Previous',
    htmlTag: '<a rel="prev">',
    variant: 'Active from page 2 on',
    summary:
      'Goes back one page. On the first page there’s nothing to go back to, so it grays out but keeps its place.',
    aliases: ['back button', 'previous page', 'left arrow'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Accent while it leads somewhere',
        value: { light: 'color: #4f46e5', dark: 'color: #a5b4fc' },
        plain:
          'Previous and Next take the accent, so the two ways to step through the list stand out from the numbers.',
      },
      {
        kind: 'appearance',
        term: 'Gray on page 1',
        value: {
          light: 'color: #a9afb7 · aria-disabled="true"',
          dark: 'color: #555c66 · aria-disabled="true"',
        },
        plain:
          'It stays where it is, grayed out, instead of disappearing, so the numbers don’t jump sideways when it comes back.',
      },
    ],
  },
  {
    id: 'pagination-page',
    name: 'Page link',
    htmlTag: '<a href="?page=6">',
    variant: 'A page number',
    summary: 'A link straight to one page: a plain number that gets a gray ground under the pointer.',
    aliases: ['page number', 'numbered button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Square target',
        value: 'min-width: 30px · height: 30px · border-radius: 6px',
        plain: 'Even a single digit gets a whole square to hit, so a number is easy to click.',
      },
      {
        kind: 'behavior',
        term: 'Hover and press',
        value: {
          light: 'background: #eceef1, #e2e5e9 while pressed',
          dark: 'background: #262a31, #2f343c while pressed',
        },
        plain: 'A light gray ground under the pointer, a shade darker while it’s pressed.',
      },
    ],
  },
  {
    id: 'pagination-ellipsis',
    name: 'Ellipsis',
    htmlTag: '<span aria-hidden="true">',
    variant: 'Pages 2–3 left out',
    summary:
      'Stands in for a run of pages too long to show. It isn’t a link: those pages come into view as people move toward them.',
    aliases: ['dots', 'three dots', 'skipped pages'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Two pages or more',
        value: '1 2 3 4 5 … 25 on pages 1 to 4',
        plain:
          'An ellipsis never hides a single page: that page’s own number takes the same room. Near either end, the numbers simply run on to it.',
      },
      {
        kind: 'appearance',
        term: 'Muted',
        value: { light: 'color: #5f6670', dark: 'color: #9aa1ab' },
        plain: 'Grayer than the numbers and without a hover ground, so it doesn’t read as something to click.',
      },
    ],
  },
  {
    id: 'pagination-current',
    name: 'Current page',
    htmlTag: '<a aria-current="page">',
    variant: 'Page 5 · filled',
    summary: 'The page on screen, filled with the accent so it stands out from the numbers around it.',
    aliases: ['active page', 'selected page', 'the highlighted number'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Filled',
        value: {
          light: 'background: #4f46e5 · color: #ffffff · font-weight: 600',
          dark: 'background: #5a52f0 · color: #ffffff · font-weight: 600',
        },
        plain: 'The one filled square in the row: wherever the window of numbers has moved, this is where you are.',
      },
      {
        kind: 'behavior',
        term: 'A page on each side',
        value: 'current − 1 and current + 1',
        plain: 'The pages just before and after it always show, since they’re the ones people go to most.',
      },
    ],
  },
  {
    id: 'pagination-next',
    name: 'Next',
    htmlTag: '<a rel="next">',
    variant: '“Next” with its arrow',
    summary: 'Goes on one page: the link people use most, so it’s spelled out wherever there’s room.',
    aliases: ['next page', 'forward button', 'right arrow', 'more results'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Word and arrow',
        value: '13px “Next” and a 16px chevron · arrow only below 440px',
        plain: 'The word makes it unmistakable; the arrow says the same thing when there’s only room for that.',
      },
      {
        kind: 'behavior',
        term: 'Gray on the last page',
        value: 'aria-disabled="true" on page 25',
        plain: 'Like Previous on page 1, it grays out on the last page and stays in its place.',
      },
    ],
  },
];
