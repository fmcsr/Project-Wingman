import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Progress indicator element, in the order they appear. `value` fields are the actual values from
 * ProgressIndicator.
 */
export const progressIndicatorSpecs: UiElementSpec[] = [
  {
    id: 'progress-indicator',
    name: 'Progress indicator',
    htmlTag: '<div role="progressbar" aria-valuenow="58">',
    variant: 'Linear · determinate',
    summary:
      'A bar that fills as work gets done, so people can see how far along it is and roughly how long is left. This one counts every megabyte of the three photos.',
    aliases: [
      'progress bar',
      'loading bar',
      'loader',
      'spinner',
      'loading spinner',
      'upload progress',
      'percentage bar',
      'the bar that fills up',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Bar, gap and track',
        value: {
          light: 'height: 4px · round ends · #415f91 filled · 4px gap · #dae2f9 track',
          dark: 'height: 4px · round ends · #aac7ff filled · 4px gap · #3e4759 track',
        },
        plain:
          'The filled part in the primary color, a small gap, then the rest of the track in a pale tint: Material 3’s newer look.',
      },
      {
        kind: 'appearance',
        term: 'Stop dot',
        value: '4px dot in the primary color at the end of the track',
        plain: 'Marks where full is, so the end of the bar stays clear even where the pale track is hard to see.',
      },
      {
        kind: 'behavior',
        term: 'Determinate',
        value: 'width = megabytes sent ÷ all megabytes · linear between updates',
        plain:
          'It fills in proportion to the work done, here the megabytes sent, so a big photo moves it further than a small one. Between updates it glides rather than jumps.',
      },
      {
        kind: 'behavior',
        term: 'Only forward',
        value: 'never shrinks',
        plain:
          'If the work turns out bigger than expected, it slows down rather than moving back. A bar that goes backwards feels broken.',
      },
      {
        kind: 'behavior',
        term: 'Read out',
        value: 'role="progressbar" · aria-valuenow',
        plain: 'Screen readers announce it as a progress bar with its percentage, and say when it changes.',
      },
    ],
    platforms: {
      ios: { name: 'Progress view', api: 'SwiftUI ProgressView · UIKit UIProgressView and UIActivityIndicatorView' },
      android: {
        name: 'Progress indicator',
        api: 'Jetpack Compose Material 3 LinearProgressIndicator and CircularProgressIndicator',
      },
      web: { name: 'Progress bar', api: 'HTML <progress> · shadcn/ui Progress (Radix)' },
    },
    useInstead: [
      {
        element: 'skeleton-screen',
        when: 'While a page’s content loads: show the shape of what’s coming instead of a bar or a spinner.',
      },
      {
        element: 'progress-button',
        when: 'When the progress belongs to one button, like a download, and the button itself can show it.',
      },
      {
        element: 'progress-stepper',
        when: 'For steps people go through themselves, like a checkout, rather than work the app does.',
      },
    ],
  },
  {
    id: 'progress-indicator-label',
    name: 'Progress label',
    htmlTag: '<div>',
    variant: 'Title and percentage',
    summary:
      'What’s going on and how far it’s got, in words and a number, for people who want more than the bar’s length.',
    aliases: ['percentage', 'percent complete', 'status text'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Figures that hold still',
        value: {
          light: '13px · #44474e · tabular figures',
          dark: '13px · #c4c6d0 · tabular figures',
        },
        plain: 'Every digit is as wide as the others, so the number doesn’t jitter sideways as it counts up.',
      },
      {
        kind: 'behavior',
        term: 'Says when it’s done',
        value: '“Uploading 3 photos” → “3 photos uploaded”',
        plain: 'The title changes at the end, so the finish is clear in words as well as from the full bar.',
      },
    ],
  },
  {
    id: 'progress-indicator-done',
    name: 'Done check',
    htmlTag: '<svg>',
    variant: 'Filled circle',
    summary: 'What a ring turns into when its photo is up: a check, so finished rows can be told apart at a glance.',
    aliases: ['checkmark', 'tick', 'success icon'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Check on primary',
        value: {
          light: '24px circle #415f91 · check #ffffff, 2.2px',
          dark: '24px circle #aac7ff · check #0a305f, 2.2px',
        },
        plain: 'A white check on a filled circle in the indicators’ color: the ring, finished.',
      },
      {
        kind: 'behavior',
        term: 'Pops in',
        value: 'scale 0.5 → 1 in 350ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        plain: 'It springs into the ring’s place with a slight overshoot, a small reward for the finished upload.',
      },
    ],
  },
  {
    id: 'progress-indicator-ring',
    name: 'Circular progress',
    htmlTag: '<svg role="progressbar">',
    variant: 'Determinate · one photo',
    summary:
      'The same measure as the bar, drawn as a ring that fills clockwise. Small enough to sit at the end of a row, one per photo.',
    aliases: ['progress circle', 'progress ring', 'loading circle', 'pie loader'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Arc, gaps and track',
        value: {
          light: '24px · 3px stroke · #415f91 arc · #dae2f9 track',
          dark: '24px · 3px stroke · #aac7ff arc · #3e4759 track',
        },
        plain: 'The filled arc from 12 o’clock, a small gap at each end, and the pale track for what’s left.',
      },
      {
        kind: 'behavior',
        term: 'Fills with the file',
        value: 'stroke-dasharray follows the photo’s megabytes',
        plain: 'It fills as its photo goes up, in uneven steps as uploads do, and turns into a check when it’s done.',
      },
      {
        kind: 'behavior',
        term: 'A drawn ring on iOS',
        value: 'ProgressView draws the bar and the spinner',
        plain:
          'Android’s CircularProgressIndicator fills like this. On iPhone, ProgressView’s circular style shows a spinner instead, so a filling ring is usually drawn by hand.',
      },
    ],
  },
  {
    id: 'progress-indicator-spinner',
    name: 'Spinner',
    htmlTag: '<svg role="progressbar">',
    variant: 'Indeterminate · waiting',
    summary:
      'An arc that keeps turning while there’s nothing to measure yet: here, a photo waiting for the one before it.',
    aliases: ['loading spinner', 'loading wheel', 'throbber', 'activity indicator', 'busy indicator'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Indeterminate',
        value: 'no value · aria-valuenow left out',
        plain:
          'It says “working on it” without saying how long. Once there’s a measure, it hands over to a ring or a bar.',
      },
      {
        kind: 'behavior',
        term: 'Grows and turns',
        value: 'turns in 1.6s · the arc grows and shrinks every 1.4s',
        plain: 'The arc keeps turning and changes length as it goes, so it never looks stuck.',
      },
      {
        kind: 'appearance',
        term: 'Same size as the ring',
        value: { light: '24px · 3px stroke · #415f91', dark: '24px · 3px stroke · #aac7ff' },
        plain: 'It takes exactly the ring’s place, so the row doesn’t shift when the photo starts going up.',
      },
    ],
  },
];
