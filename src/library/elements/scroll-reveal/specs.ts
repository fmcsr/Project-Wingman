import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Scroll reveal element, in the order they appear. `value` fields are the actual values from ScrollReveal,
 * which works out by script the progress that a CSS scroll-driven animation would get from the scroll.
 */
export const scrollRevealSpecs: UiElementSpec[] = [
  {
    id: 'scroll-reveal',
    name: 'Scroll reveal',
    htmlTag: '<p>',
    variant: 'Word by word · gray to full color',
    summary:
      'A paragraph whose words light up one after another, from gray to full color, as the page scrolls it up the window. The scroll drives it, not a clock: stop and it stops, scroll back and the words go gray again.',
    aliases: [
      'text reveal on scroll',
      'scroll-linked text',
      'scrollytelling',
      'words that light up as you scroll',
      'highlight text on scroll',
      'text that fills in as you scroll',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Scroll-driven animation',
        value: 'animation-timeline: view() · animation-range: cover 30% cover 60%',
        plain:
          'The animation’s progress is how far the paragraph has moved through the window rather than time. It starts once the paragraph is well in view and is done a little past the middle, before anyone reads it near the top.',
      },
      {
        kind: 'behavior',
        term: 'Follows the scroll both ways',
        value: 'scrolling back up dims the words again',
        plain:
          'Since the scroll position is the progress, stopping holds it mid-sentence and scrolling back undoes it. Nothing plays by itself, and someone who scrolls fast just sees the text lit.',
      },
      {
        kind: 'appearance',
        term: 'Unlit and lit color',
        value: { light: 'color: #d2d2d7 → #1d1d1f', dark: 'color: #3a3a3c → #f5f5f7' },
        plain:
          'Only the color changes, so the text never moves or reflows while it’s being read. The gray is faint on purpose, a “not yet”, so nothing that must be read should wait in it for the scroll.',
      },
      {
        kind: 'appearance',
        term: 'Statement type',
        value: 'font-size: clamp(19px, 4.4cqw, 30px) · weight 600 · line-height: 1.2',
        plain:
          'Large semibold text, a few lines long: big enough to follow the light word by word, short enough to light up within one screen.',
      },
      {
        kind: 'behavior',
        term: 'Reduced motion',
        value: '@media (prefers-reduced-motion: reduce) · the next block: translate: none',
        plain:
          'A color change moves nothing, so with Reduce Motion on the words can still light up with the scroll; only the next block’s rise goes, and it simply fades in. The picture here holds still at one point of the scroll.',
      },
    ],
    platforms: {
      ios: {
        name: 'Scroll reveal',
        api: 'Custom view; no built-in component. Color each word from the scroll position, read with SwiftUI .onScrollGeometryChange',
      },
      android: {
        name: 'Scroll reveal',
        api: 'Custom view; no built-in component. Color each word of an AnnotatedString from ScrollState.value in Jetpack Compose',
      },
      web: {
        name: 'Scroll-driven animation',
        api: 'CSS animation-timeline: view() with animation-range; no HTML element, shadcn/ui or Radix component',
      },
    },
    useInstead: [
      {
        element: 'reading-progress',
        when: 'To show how far through a long article someone is, rather than to stage one statement.',
      },
      {
        element: 'scrollspy',
        when: 'On a long page of sections, to show which one is being read and jump between them.',
      },
      {
        element: 'rolling-number',
        when: 'When the statement is a figure: let the number count up as it comes into view.',
      },
      {
        element: 'stagger',
        when: 'When items come in as a screen opens or a tab changes, rather than as they scroll into view.',
      },
    ],
  },
  {
    id: 'scroll-reveal-word',
    name: 'Word',
    htmlTag: '<span>',
    variant: 'On the lit edge · half lit',
    summary:
      'One word of the paragraph. Each word takes its own share of the paragraph’s progress in reading order, so the light runs along the lines the way the eye does, not a whole line at a time.',
    aliases: ['lit word', 'highlighted word', 'current word'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Progress per word',
        value: '--lit: clamp(0, (progress × (32 + 3) − index) / 3, 1)',
        plain:
          'The paragraph’s progress, from 0 to 1, is spread over its 32 words: each word starts to light when the progress reaches its place and is fully lit three words later.',
      },
      {
        kind: 'appearance',
        term: 'color-mix()',
        value: {
          light: 'color: color-mix(in srgb, #1d1d1f calc(--lit × 100%), #d2d2d7)',
          dark: 'color: color-mix(in srgb, #f5f5f7 calc(--lit × 100%), #3a3a3c)',
        },
        plain:
          'Each word’s color is the lit and unlit colors mixed by its share. The three words on the edge are in between, so the light seems to move smoothly instead of jumping from word to word.',
      },
    ],
  },
  {
    id: 'scroll-reveal-next',
    name: 'Next block',
    htmlTag: '<section>',
    variant: 'Slides up 56px and fades in',
    summary:
      'What comes after the paragraph: here the headphones on their stage with the price and a Buy button. It rises into place as it comes into the window, tied to the scroll like the words.',
    aliases: ['next section', 'fade-in on scroll', 'slide-up section'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Entry range',
        value: 'animation-timeline: view() · animation-range: entry 0% entry 40%',
        plain:
          'It starts as its top edge comes up into the window and is in place once 40% of it is in view, so it’s settled before it’s looked at.',
      },
      {
        kind: 'behavior',
        term: 'Slide and fade',
        value: 'translate: 0 56px → 0 · opacity: 0 → 1',
        plain: 'A short rise with a fade reads as the next thing arriving. It stays short so it never runs into the text above.',
      },
    ],
  },
  {
    id: 'scroll-reveal-scrollbar',
    name: 'Scrollbar',
    variant: 'Overlay · shows while scrolling',
    summary:
      'The page’s overlay scrollbar, drawn here because the picture can’t really scroll. Its thumb shows how far down the whole page is; it appears while the page moves and fades soon after it stops.',
    aliases: ['scroll thumb', 'overlay scrollbar', 'scroll handle'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Scroll progress timeline',
        value: 'animation-timeline: scroll()',
        plain:
          'Where the thumb sits is the whole page’s progress, from top to end. scroll() gives a CSS animation that progress, as for a reading progress bar, while view() follows one element through the window.',
      },
      {
        kind: 'appearance',
        term: 'Overlay thumb',
        value: { light: '7px wide · rgb(0 0 0 / 0.42)', dark: '7px wide · rgb(255 255 255 / 0.45)' },
        plain: 'A thin rounded thumb over the page, with no track beside it, as on a Mac or a phone.',
      },
      {
        kind: 'behavior',
        term: 'Fades when still',
        value: 'in over 150ms · out over 500ms, 0.7s after the scroll stops',
        plain: 'It only shows while the page is moving, so it never sits over the content when nobody is scrolling.',
      },
    ],
  },
];
