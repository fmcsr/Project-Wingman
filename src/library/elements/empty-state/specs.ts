import type { UiElementSpec } from '../../../catalog';

/** Parts of the Empty state element, in the order they appear. `value` fields are the actual values from EmptyState. */
export const emptyStateSpecs: UiElementSpec[] = [
  {
    id: 'empty-state',
    name: 'Empty state',
    htmlTag: '<section>',
    variant: 'All done · in place of the list',
    summary:
      'What a list shows when there’s nothing in it: a small drawing, a headline, a line on what goes here and the next step, so an empty screen never looks broken.',
    aliases: [
      'zero state',
      'blank state',
      'blank slate',
      'nothing here screen',
      'no data message',
      'empty list message',
      'the screen when the list is empty',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Three kinds',
        value: 'first use · no results · all done',
        plain:
          'First use invites people to make their first item. No results says a search or filter found nothing and offers to clear it. All done, as here, says the work is finished.',
      },
      {
        kind: 'behavior',
        term: 'Takes the list’s place',
        value: 'fades in 140ms after the last row leaves · 220ms',
        plain:
          'It appears only once the list is really empty, right where the rows were, while the header and its tabs stay put.',
      },
      {
        kind: 'appearance',
        term: 'Centered block',
        value: 'text-align: center · 140px tall',
        plain: 'A short stack in the middle of the empty space, small enough to take in at a glance.',
      },
      {
        kind: 'behavior',
        term: 'Only after loading',
        value: 'a skeleton while loading',
        plain:
          'It shows only when the list has loaded and come back empty. While it loads, placeholders stand in, so it never says “nothing here” by mistake.',
      },
    ],
    platforms: {
      ios: { name: 'Content unavailable view', api: 'SwiftUI ContentUnavailableView' },
      android: { name: 'Empty state', api: 'Custom view; no built-in component' },
      web: { name: 'Empty state', api: 'shadcn/ui Empty' },
    },
    useInstead: [
      {
        element: 'skeleton-screen',
        when: 'While the list is still loading, so the page doesn’t say there’s nothing before it knows.',
      },
      {
        element: 'coach-marks',
        when: 'To show a new user around a screen that already has content in it.',
      },
      {
        element: 'file-dropzone',
        when: 'When the list fills up with uploads: the drop area itself can be the empty state.',
      },
    ],
  },
  {
    id: 'empty-state-illustration',
    name: 'Illustration',
    htmlTag: '<svg aria-hidden="true">',
    variant: 'Line drawing · 64 × 44px',
    summary:
      'A small drawing that hints at what belongs here, two task cards with one checked off, in the same thin gray lines as the app’s icons.',
    aliases: ['spot illustration', 'empty state image', 'the little drawing'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Line art',
        value: { light: 'stroke: #a1a3aa · 1.25px', dark: 'stroke: #5f626b · 1.25px' },
        plain:
          'Thin gray outlines with no color of their own, so the drawing stays quiet and the headline and the button lead.',
      },
      {
        kind: 'appearance',
        term: 'Small size',
        value: 'width: 64px · height: 44px',
        plain: 'About the size of a large icon: a hint, not a poster.',
      },
      {
        kind: 'behavior',
        term: 'Decorative',
        value: 'aria-hidden="true"',
        plain: 'Screen readers skip it; the headline already says everything it does.',
      },
    ],
  },
  {
    id: 'empty-state-headline',
    name: 'Headline',
    htmlTag: '<h2>',
    variant: 'All done for today',
    summary: 'A few words that say why the list is empty, here as a small win rather than a problem.',
    aliases: ['empty state title', 'heading', 'the bold line'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Short and bold',
        value: 'font-size: 14px · font-weight: 600',
        plain: 'A little larger and heavier than the text around it, and short enough to read at a glance.',
      },
      {
        kind: 'behavior',
        term: 'Tone',
        value: 'All done → a small win',
        plain:
          'The words match the reason: “All done” after finishing everything, “No results” after a search, a welcome on first use. Never an error message.',
      },
    ],
  },
  {
    id: 'empty-state-description',
    name: 'Description',
    htmlTag: '<p>',
    variant: 'One line · what goes here',
    summary: 'One line under the headline that says what will fill this space, so people know where tasks come from.',
    aliases: ['body text', 'helper text', 'explanation', 'the gray line'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Muted body text',
        value: { light: '13px · color: #5d5f67', dark: '13px · color: #a4a7af' },
        plain: 'Gray and regular weight, a step below the headline.',
      },
      {
        kind: 'behavior',
        term: 'What goes here',
        value: 'Tasks due today show up here.',
        plain: 'It explains the list rather than repeating the headline: here, which tasks land on this view.',
      },
    ],
  },
  {
    id: 'empty-state-primary',
    name: 'Primary action',
    htmlTag: '<button>',
    variant: 'New task · filled',
    summary:
      'The one obvious next step, as the only filled button on the screen: here it adds a task right in the list.',
    aliases: ['call to action', 'CTA', 'main button', 'the colored button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Filled button',
        value: {
          light: 'background: #5b57d1 · color: #ffffff · height: 28px · border-radius: 6px',
          dark: 'background: #6764e0 · color: #ffffff · height: 28px · border-radius: 6px',
        },
        plain: 'Solid in the accent with white text and a plus, the strongest thing in the empty space.',
      },
      {
        kind: 'behavior',
        term: 'Creates in place',
        value: 'a new row at the top · name field focused',
        plain:
          'Clicking it adds the task where it belongs, ready to be named, and the empty state steps aside at once.',
      },
    ],
  },
  {
    id: 'empty-state-secondary',
    name: 'Secondary link',
    htmlTag: '<a href>',
    variant: 'View completed · text link',
    summary: 'A quieter way forward beside the button: here, the tasks that were just finished.',
    aliases: ['secondary action', 'text link', 'the other option'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Text link',
        value: { light: 'color: #4f4bc4 · font-weight: 500', dark: 'color: #a29fff · font-weight: 500' },
        plain: 'Just colored text, no box, so it never competes with the button.',
      },
      {
        kind: 'behavior',
        term: 'Somewhere useful',
        value: 'View completed',
        plain:
          'It leads somewhere that helps from an empty list: finished work, a guide, or clearing filters when nothing matched.',
      },
    ],
  },
];
