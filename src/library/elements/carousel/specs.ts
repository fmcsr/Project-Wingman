import type { UiElementSpec } from '../../../catalog';

/** Parts of the Carousel element, in the order they appear. `value` fields are the actual values from Carousel. */
export const carouselSpecs: UiElementSpec[] = [
  {
    id: 'carousel',
    name: 'Carousel',
    htmlTag: '<div role="region" aria-roledescription="carousel">',
    variant: 'Cards in a row · next one peeking · snaps',
    summary:
      'A row of cards you swipe sideways, one card at a time. The next card peeks in at the edge, so it’s clear there’s more.',
    aliases: [
      'card slider',
      'horizontal scroll',
      'card row',
      'swipeable cards',
      'paging row',
      'shelf',
      'the row you swipe sideways',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Peek',
        value: 'cards 42% of the width, 200–260px · 12px apart · the next one cut off at the edge',
        plain: 'A sliver of the next card is the hint to swipe, with no arrow or label needed.',
      },
      {
        kind: 'behavior',
        term: 'Follows the finger',
        value: 'the row moves with the drag, 1:1',
        plain: 'While you drag, the cards stay under your finger, as if you were sliding them by hand.',
      },
      {
        kind: 'behavior',
        term: 'Snaps to a card',
        value: 'on release: one card on per swipe · 460ms, easing out',
        plain: 'However hard you flick, it moves one card and settles with it lined up, never halfway between two.',
      },
      {
        kind: 'appearance',
        term: 'Lines up with the page',
        value: '16px inset · the snapped card starts at the margin',
        plain: 'The leading card sits where the heading above it starts, so the row looks part of the page.',
      },
    ],
    platforms: {
      ios: {
        name: 'Horizontal scroll view',
        api: 'SwiftUI ScrollView(.horizontal) with .scrollTargetBehavior(.viewAligned)',
      },
      android: {
        name: 'Uncontained carousel',
        api: 'Jetpack Compose Material 3 HorizontalUncontainedCarousel with CarouselDefaults.singleAdvanceFlingBehavior',
      },
      web: { name: 'Carousel', api: 'shadcn/ui Carousel (Embla)' },
    },
    useInstead: [
      { element: 'masonry-grid', when: 'To show many items at once, in columns, without swiping.' },
      { element: 'lightbox', when: 'To look at one photo at a time, bigger, from a grid.' },
      { element: 'infinite-scroll', when: 'For a long list that keeps loading as you scroll down.' },
    ],
  },
  {
    id: 'carousel-see-all',
    name: 'See All',
    htmlTag: '<a>',
    variant: 'Link beside the heading',
    summary: 'Opens every item of the row as a list, for when swiping one at a time is too slow.',
    aliases: ['show all', 'view all', 'more link'],
    concepts: [
      {
        kind: 'appearance',
        term: 'The one accent',
        value: { light: '#c8402f · 14px', dark: '#ff7f6e · 14px' },
        plain: 'The only colored text on the page, so it reads as the way out of the row.',
      },
    ],
  },
  {
    id: 'carousel-card',
    name: 'Card',
    htmlTag: '<div role="group" aria-roledescription="slide">',
    variant: 'Photo · label · title · app band',
    summary: 'One story: a photo with a label and a title over it, and the app it’s about on a frosted band at the foot.',
    aliases: ['story card', 'feature card', 'slide'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Type over the photo',
        value: 'white · a dark fade behind the top 62% of the card',
        plain: 'The fade keeps the label and title readable on a bright sky as well as a dark street.',
      },
      {
        kind: 'appearance',
        term: 'Frosted band',
        value: '44px · rgb(0 0 0 / 0.28) · backdrop-filter: blur(14px) saturate(1.4)',
        plain: 'The app’s icon, name and Get button sit on a blurred strip of the photo, part of the card but easy to read.',
      },
    ],
  },
  {
    id: 'carousel-dots',
    name: 'Page dots',
    htmlTag: '<div role="tablist">',
    variant: 'One per card · current solid',
    summary: 'How many cards there are and which one leads the row. The solid dot moves as the row snaps.',
    aliases: ['page indicator', 'page control', 'pagination dots'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Dots',
        value: {
          light: '7px · 8px apart · current #000, others rgb(0 0 0 / 0.22)',
          dark: '7px · 8px apart · current #fff, others rgb(255 255 255 / 0.28)',
        },
        plain: 'Small and quiet under the row: a sense of how far along you are, not something to aim for.',
      },
    ],
  },
];
