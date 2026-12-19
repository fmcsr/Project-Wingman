import type { UiElementSpec } from '../../../catalog';
import { LAST_STEP, LIST_MS, OUT_MS, RISE, ROW_EASING, ROW_MS, STAGGER_MS } from './timing';

/**
 * Parts of the Staggered animation element, in the order they appear. `value` fields are the actual values from
 * Stagger: its timing comes from timing.ts (the default motion tone's stagger and Material's curves), as here.
 */
export const staggerSpecs: UiElementSpec[] = [
  {
    id: 'stagger',
    name: 'Staggered animation',
    variant: `Issue rows · ${STAGGER_MS}ms apart`,
    summary:
      'A list that arrives row by row instead of all at once: each item fades in and rises a few pixels a moment after the one above, so the eye runs down the list in order and the new content reads as one sweep. It’s quick, the whole list is in within a third of a second, and it plays when the list appears, not as people scroll.',
    aliases: [
      'staggered list',
      'cascade animation',
      'items appear one by one',
      'sequential fade in',
      'list entrance animation',
      'domino effect',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'One after another',
        value: `${STAGGER_MS}ms apart · each fades in and rises ${RISE}px over ${ROW_MS}ms · ${ROW_EASING}`,
        plain:
          'Every row makes the same small move; only its start is pushed back by its place in the list. Thirty to fifty milliseconds apart reads as a sweep; more and people wait for the list.',
      },
      {
        kind: 'behavior',
        term: 'Only what’s on screen',
        value: `rows ${LAST_STEP + 1} and on arrive with row ${LAST_STEP + 1} · the list in within ${LIST_MS}ms`,
        plain:
          'Only the first screenful steps; anything further down arrives with the last of them, so a long list never keeps people waiting, and rows scrolled into view later just appear.',
      },
      {
        kind: 'behavior',
        term: 'The old list leaves at once',
        value: `${OUT_MS}ms fade, every row together`,
        plain:
          'What’s being replaced doesn’t stagger: it fades out together, quickly, and the new rows start once it has gone, so the two never mix.',
      },
      {
        kind: 'behavior',
        term: 'All at once',
        value: `the same fade and rise, every row at ${OUT_MS}ms`,
        plain:
          'The first pass: the same move with no steps between the rows. The list lands as a block, fine for a short list or one that changes often, but the eye has no order to follow.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'no rise, no steps · the list fades in at once',
        plain:
          'When people turn motion down, the rows don’t rise or follow each other; the new list fades in as one, which still shows that the content has changed.',
      },
    ],
    platforms: {
      ios: {
        name: 'Staggered animation',
        api: 'No built-in stagger (SwiftUI Animation.delay(_:) on each item)',
      },
      android: {
        name: 'Staggered animation',
        api: 'No built-in stagger (Jetpack Compose tween(delayMillis =) on each item)',
      },
      web: {
        name: 'Staggered animation',
        api: 'No built-in stagger (CSS animation-delay on each item, or sibling-index())',
      },
    },
    useInstead: [
      {
        element: 'skeleton-screen',
        when: 'When the list takes a while to load: gray shapes hold its place until the rows are there.',
      },
      {
        element: 'scroll-reveal',
        when: 'When content should appear as people scroll down to it, not when the list first loads.',
      },
      {
        element: 'reduce-motion',
        when: 'When people have turned motion down: the list fades in as one.',
      },
    ],
  },
  {
    id: 'stagger-mode',
    name: 'Caption',
    variant: 'All at once · one by one',
    summary:
      'Says how the next list arrives, so the two passes can be told apart: first every row at once, then one by one.',
    aliases: ['comparison label'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Two passes',
        value: `Backlog all at once · Active one by one, ${STAGGER_MS}ms apart`,
        plain: 'The same rows and the same move each time; only the steps between them differ.',
      },
    ],
  },
  {
    id: 'stagger-tabs',
    name: 'View tabs',
    variant: 'Active · Backlog · Done',
    summary:
      'What makes a new list appear here: picking another view. The pill slides to the tab at once, and the rows follow.',
    aliases: ['view switcher', 'filter tabs'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Chosen tab',
        value: { light: 'pill #ececf0 · 8px corners', dark: 'pill #2a2a2e · 8px corners' },
        plain: 'A gray pill under the chosen view’s name, which turns from gray to the text color.',
      },
      {
        kind: 'behavior',
        term: 'Slide',
        value: '300ms · cubic-bezier(0.32, 0.72, 0, 1)',
        plain: 'The pill slides to the tapped tab on iOS’s own curve while the old rows fade.',
      },
    ],
  },
];
