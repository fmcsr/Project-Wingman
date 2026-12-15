import type { UiElementSpec } from '../../../catalog';

/** Parts of the Infinite scroll element, in the order they appear. `value` fields are the actual values from InfiniteScroll. */
export const infiniteScrollSpecs: UiElementSpec[] = [
  {
    id: 'infinite-scroll',
    name: 'Infinite scroll',
    htmlTag: '<section aria-busy="false">',
    variant: 'Loads by itself, then Load more',
    summary:
      'A feed that loads its next page as you reach the end, so reading never stops for a click. After a few pages it stops loading by itself and offers Load more instead.',
    aliases: [
      'endless scroll',
      'endless feed',
      'lazy loading',
      'continuous scrolling',
      'load on scroll',
      'never-ending page',
      'the feed that keeps going',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Keep the scroll position',
        value: 'appended below · no jump',
        plain:
          'New posts join under the ones you’re reading, and nothing above them moves. Going back from a post should land on the same spot, not the top.',
      },
      {
        kind: 'behavior',
        term: 'The footer you can’t reach',
        plain:
          'While the feed keeps loading, whatever is under it (links, contact, terms) slides away each time you get near. Stopping after a few pages, as here, lets people reach it.',
      },
      {
        kind: 'behavior',
        term: 'Pagination instead',
        value: '‹ 1 2 3 › · ?page=2',
        plain:
          'Numbered pages suit lists people search and come back to, such as results or a shop: each page has its own address and a known end. A feed people browse suits infinite scroll.',
      },
      {
        kind: 'appearance',
        term: 'Hairline feed',
        value: {
          light: 'border-bottom: 1px solid rgb(0 0 0 / 0.12)',
          dark: 'border-bottom: 1px solid rgb(255 255 255 / 0.12)',
        },
        plain: 'Posts one after another, separated by thin lines, two lines of text each.',
      },
    ],
    platforms: {
      ios: {
        name: 'Infinite list',
        api: 'Custom view; no built-in component (SwiftUI List, loading the next page from the last row’s onAppear)',
      },
      android: {
        name: 'Endless list',
        api: 'Custom; no built-in component (Jetpack Compose LazyColumn, loading the next page near its end)',
      },
      web: {
        name: 'Infinite scroll',
        api: 'Custom; no built-in component (an IntersectionObserver on a sentinel under the list)',
      },
    },
    useInstead: [
      {
        element: 'pull-to-refresh',
        when: 'To check for what’s new at the top of a feed, rather than load older posts at the bottom.',
      },
      {
        element: 'skeleton-screen',
        when: 'For a feed’s first page: gray shapes where the posts will be, so the layout is there before them.',
      },
    ],
  },
  {
    id: 'infinite-scroll-sentinel',
    name: 'Sentinel',
    htmlTag: '<div aria-hidden="true">',
    variant: 'Invisible · under the last post',
    summary:
      'An empty element after the last post that the page watches. When it scrolls into view, or near it, the next page starts loading.',
    aliases: ['trigger', 'scroll trigger', 'load trigger', 'the invisible line at the bottom'],
    concepts: [
      {
        kind: 'behavior',
        term: 'IntersectionObserver',
        value: 'new IntersectionObserver(load, { rootMargin: "800px" })',
        plain:
          'The browser says when the sentinel comes into view, so the page doesn’t have to check the scroll position on every frame.',
      },
      {
        kind: 'behavior',
        term: 'Load early',
        value: 'rootMargin: 800px',
        plain:
          'A margin makes it fire a screen or so before the end, so the next posts are often there before anyone sees a spinner.',
      },
      {
        kind: 'behavior',
        term: 'Stop at the end',
        value: 'observer.disconnect()',
        plain: 'When there’s nothing more, or Load more takes over, the page stops watching it.',
      },
    ],
  },
  {
    id: 'infinite-scroll-loader',
    name: 'Loader',
    htmlTag: '<div role="status">',
    variant: 'Spinner · end of the list or in the button',
    summary:
      'A spinner where the next posts will appear, while they load: in a row at the end of the list, or in the Load more button after a click.',
    aliases: ['spinner', 'loading indicator', 'loading row', 'the circle that spins'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Ring spinner',
        value: {
          light: '20px · 2px rgb(0 0 0 / 0.12), top #737373 · 800ms a turn',
          dark: '20px · 2px rgb(255 255 255 / 0.12), top #8f8f8f · 800ms a turn',
        },
        plain: 'A gray ring with a darker arc that turns, quiet enough to sit at the end of a list.',
      },
      {
        kind: 'behavior',
        term: 'Posts fade in',
        value: 'opacity 0 → 1 · translate 8px → 0 · 400ms',
        plain: 'The new posts take the spinner’s place and fade up into view, so it’s clear where they start.',
      },
      {
        kind: 'behavior',
        term: 'Announced',
        value: 'aria-busy="true" on the feed',
        plain: 'Screen readers hear that more is loading, and the new posts are read when they arrive.',
      },
    ],
  },
  {
    id: 'infinite-scroll-end',
    name: 'End marker',
    htmlTag: '<div role="status">',
    variant: 'You’re all caught up',
    summary:
      'Says there are no more new posts: a check and a line of text where the feed would otherwise go on with older ones.',
    aliases: ['caught up message', 'end of feed', 'no more posts', 'the you’re all caught up message'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Check in a ring',
        value: { light: '36px · stroke: #d6246e', dark: '36px · stroke: #ff4d8d' },
        plain: 'An accent check in a circle over a bold line and a gray one, centered across the feed.',
      },
      {
        kind: 'behavior',
        term: 'A place to stop',
        plain:
          'A feed without an end keeps people scrolling past what they came for. A marker gives them a natural point to stop.',
      },
    ],
  },
  {
    id: 'infinite-scroll-load-more',
    name: 'Load more',
    htmlTag: '<button>',
    variant: 'Outlined · spinner while loading',
    summary:
      'Loads the next page when clicked, where the feed has stopped loading by itself. Its spinner shows while the posts load, and the posts join above it.',
    aliases: ['show more button', 'see more', 'more results', 'the button at the bottom of the list'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Hybrid',
        value: '3 pages by themselves, then a button',
        plain:
          'Loading the first few pages without a click keeps reading easy; after that, a button gives people control and lets them reach the footer.',
      },
      {
        kind: 'appearance',
        term: 'Outlined button',
        value: {
          light: 'height: 34px · border-radius: 10px · inset 0 0 0 1px rgb(0 0 0 / 0.12)',
          dark: 'height: 34px · border-radius: 10px · inset 0 0 0 1px rgb(255 255 255 / 0.12)',
        },
        plain: 'A quiet button as wide as its words, centered under the list.',
      },
      {
        kind: 'behavior',
        term: 'Keeps its place',
        plain:
          'The new posts join above the button and the page doesn’t jump, so the next click is where the last one was after scrolling down.',
      },
    ],
  },
  {
    id: 'infinite-scroll-footer',
    name: 'Footer',
    htmlTag: '<footer>',
    variant: 'Links · under Load more',
    summary: 'The page’s links and copyright under the feed, which people can reach only because the feed stopped.',
    aliases: ['page footer', 'bottom links', 'site footer'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Small gray links',
        value: { light: '12px/16px · #737373', dark: '12px/16px · #8f8f8f' },
        plain: 'Two short centered lines, quieter than the posts.',
      },
      {
        kind: 'behavior',
        term: 'Somewhere else too',
        plain: 'If a feed never stops, put these links in a sidebar or menu, since a footer under it can’t be clicked.',
      },
    ],
  },
  {
    id: 'infinite-scroll-scrollbar',
    name: 'Scrollbar',
    htmlTag: '::-webkit-scrollbar',
    variant: 'Overlay · thumb shrinks as pages join',
    summary:
      'Shows where you are in what has loaded so far. Each new page makes the content longer, so the thumb gets shorter and moves up.',
    aliases: ['scroll thumb', 'scroll indicator', 'the bar on the right'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Overlay thumb',
        value: {
          light: 'width: 5px · border-radius: 3px · rgb(0 0 0 / 0.36)',
          dark: 'width: 5px · border-radius: 3px · rgb(255 255 255 / 0.36)',
        },
        plain: 'A thin rounded thumb over the content’s right edge, as macOS and phones draw it.',
      },
      {
        kind: 'behavior',
        term: 'A moving target',
        value: 'thumb = window ÷ content',
        plain:
          'The thumb measures what has loaded, not the whole feed, so it can’t say how much is left. That’s one reason people lose track in endless feeds.',
      },
    ],
  },
];
