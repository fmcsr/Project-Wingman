import type { UiElementSpec } from '../../../catalog';

/** Parts of the Chapter seek bar element, in the order they appear. `value` fields are the actual values from ChapterSeekBar. */
export const chapterSeekBarSpecs: UiElementSpec[] = [
  {
    id: 'chapter-seek-bar',
    name: 'Chapter seek bar',
    htmlTag: '<div role="slider">',
    variant: 'Split into chapters · swells on hover',
    summary:
      'A video’s progress bar cut into one segment per chapter. Hovering shows where you are and what’s there; a click jumps to that moment.',
    aliases: [
      'video timeline',
      'seek bar',
      'scrubber',
      'progress bar with chapters',
      'chapter markers',
      'video scrubber',
      'timeline segments',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'One segment per chapter',
        value: 'a 2px gap between chapters · each as long as its chapter',
        plain: 'The gaps show where each chapter starts, so you can skip to a part without guessing.',
      },
      {
        kind: 'behavior',
        term: 'Swells under the pointer',
        value: '3px → 5px on the bar · 8px for the chapter under the pointer · 100ms',
        plain: 'The bar grows when the pointer reaches it, and the chapter a click would land in grows most.',
      },
      {
        kind: 'appearance',
        term: 'Layered fills',
        value:
          'played #3d66ff · up to the pointer rgb(255 255 255 / 0.5) · loaded rgb(255 255 255 / 0.4) · rest rgb(255 255 255 / 0.2)',
        plain: 'What you’ve watched, how far a click would jump and what’s already loaded, in one thin line.',
      },
      {
        kind: 'behavior',
        term: 'Chapters from timestamps',
        value: 'web: a <track kind="chapters"> WebVTT file',
        plain:
          'The creator lists start times and titles, often in the video’s description; the player splits the bar at those times.',
      },
      {
        kind: 'behavior',
        term: 'Click to jump',
        value: 'seeks to the time under the pointer',
        plain: 'The video cuts straight to that moment, and the time and chapter title follow.',
      },
    ],
    platforms: {
      ios: {
        name: 'Seek bar with chapters',
        api: 'Custom view; no built-in component (AVAsset’s loadChapterMetadataGroups reads the chapters)',
      },
      android: { name: 'Seek bar with chapters', api: 'Custom view; no built-in component' },
      web: {
        name: 'Seek bar with chapters',
        api: 'Custom; no built-in component (a <track kind="chapters"> WebVTT file lists the chapters)',
      },
    },
    useInstead: [
      {
        element: 'reading-progress',
        when: 'To show how far through a page someone has read, with nothing to jump to.',
      },
      { element: 'progress-stepper', when: 'To show the named steps of a task and which one you’re on.' },
      { element: 'range-slider', when: 'To pick a value or a range that isn’t a moment in a video.' },
    ],
  },
  {
    id: 'chapter-seek-bar-heatmap',
    name: 'Most replayed graph',
    htmlTag: '<svg>',
    variant: 'Area over the bar · on hover',
    summary: 'A soft graph over the bar, tallest where people watched again, so the best part is easy to find.',
    aliases: ['heatmap', 'replay graph', 'engagement graph'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Smoothed area',
        value: '34px tall · fill: rgb(255 255 255 / 0.3) · top edge 1.5px, rgb(255 255 255 / 0.75)',
        plain: 'A faint white hill along the bar; light enough that the picture shows through.',
      },
      {
        kind: 'behavior',
        term: 'Rises on hover',
        value: 'scaleY(0.2) → none, 200ms, from the bar',
        plain: 'It shows only while the pointer is on the bar, so it never covers the video while you watch.',
      },
    ],
  },
  {
    id: 'chapter-seek-bar-preview',
    name: 'Seek preview',
    htmlTag: '<div>',
    variant: 'Frame · chapter · time',
    summary:
      'Follows the pointer along the bar: the frame at that moment, the chapter’s title and the time, with “Most replayed” at the peak.',
    aliases: ['thumbnail preview', 'hover preview', 'trick play thumbnail'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Frame',
        value: '112 × 63px · 2px white border · border-radius: 8px',
        plain: 'A small picture of that moment, so you can see where a click would land before you click.',
      },
      {
        kind: 'appearance',
        term: 'Text over the picture',
        value: '12.5px · text-shadow: 0 0 4px rgb(0 0 0 / 0.75)',
        plain: 'White text with a soft dark halo reads over any frame without a box behind it.',
      },
      {
        kind: 'behavior',
        term: 'Stays inside the player',
        value: 'left: clamp() · 4px from the edges',
        plain: 'Near either end the preview stops at the edge instead of hanging out of the player.',
      },
    ],
  },
  {
    id: 'chapter-seek-bar-playhead',
    name: 'Playhead',
    htmlTag: '<span>',
    variant: 'Knob on the played part',
    summary: 'Where the video is now, on the end of the played part. It shows while the pointer is on the bar.',
    aliases: ['scrubber knob', 'seek handle', 'thumb'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Knob',
        value: '13px circle · #3d66ff · scale(0) → 1, 100ms',
        plain: 'A round handle you can grab and drag, hidden while you only watch.',
      },
    ],
  },
  {
    id: 'chapter-seek-bar-chapter',
    name: 'Chapter title',
    htmlTag: '<button>',
    variant: '• title › after the time',
    summary: 'The chapter that’s playing, next to the time. It changes as the video moves on, and opens the list of chapters.',
    aliases: ['current chapter', 'chapter list button', 'chapter name'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Opens the chapter list',
        value: 'the chevron › says there’s more',
        plain: 'A click shows every chapter with its frame and start time, for jumping without hovering the bar.',
      },
    ],
  },
];
