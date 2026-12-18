import type { UiElementSpec } from '../../../catalog';

/** Parts of the Skip intro button element, in the order they appear. `value` fields are the actual values from SkipIntro. */
export const skipIntroSpecs: UiElementSpec[] = [
  {
    id: 'skip-intro',
    name: 'Skip intro button',
    htmlTag: '<button>',
    variant: 'Lower right · during the intro, and Next Episode at the end',
    summary:
      'A button that’s there only while the intro plays and jumps straight past it. At the end, the same corner offers the next episode and counts down to playing it.',
    aliases: [
      'skip button',
      'skip opening credits',
      'skip recap button',
      'next episode button',
      'autoplay countdown',
      'post-play',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Only during the intro',
        value: 'appears half a second in · gone at the intro’s end or on a click',
        plain: 'It shows up when there’s something to skip and leaves on its own, so it never sits on the picture for long.',
      },
      {
        kind: 'appearance',
        term: 'Quiet until pointed at',
        value: '32px tall · rgb(30 30 30 / 0.6) · 1.5px border, rgb(255 255 255 / 0.7) · white on hover',
        plain: 'See-through over the picture, so it doesn’t cover the show, and solid white once you’re about to press it.',
      },
      {
        kind: 'behavior',
        term: 'Jumps to the intro’s end',
        value: 'intro marked 0:40 to 1:52 · a click plays from 1:52',
        plain: 'The service marks where each episode’s intro starts and ends, and the button skips exactly that part.',
      },
      {
        kind: 'behavior',
        term: 'Moves above the controls',
        value: 'bottom: 16px → 66px while the controls show · 300ms',
        plain: 'When moving the pointer brings up the controls, the button rises so nothing overlaps.',
      },
      {
        kind: 'behavior',
        term: 'Next episode countdown',
        value: 'the credits move into the corner · white fills the button left to right over 4s, then it plays',
        plain:
          'The fill shows how long until the next episode starts by itself; pressing it starts it now, and doing nothing lets it run out.',
      },
      {
        kind: 'behavior',
        term: 'Built into Apple TV’s player',
        value: 'tvOS 15 and visionOS: AVPlayerViewController.contextualActions',
        plain: 'On Apple TV and Vision Pro the system’s player shows buttons like Skip Intro itself; elsewhere the app draws them.',
      },
    ],
    platforms: {
      ios: { name: 'Skip intro button', api: 'Custom view; no built-in component' },
      android: { name: 'Skip intro button', api: 'Custom view; no built-in component' },
      web: { name: 'Skip intro button', api: 'Custom; no built-in component' },
    },
    useInstead: [
      { element: 'chapter-seek-bar', when: 'To let people jump to any part of a video, not only past the intro.' },
      { element: 'progress-button', when: 'When the fill shows a task’s own progress, like an upload, not a countdown.' },
      { element: 'mini-player', when: 'To keep a video or a song playing in a corner while people browse.' },
    ],
  },
  {
    id: 'skip-intro-title',
    name: 'Opening titles',
    htmlTag: '<video>',
    variant: 'Title card, part of the picture',
    summary:
      'The intro itself: the show’s name over the first shot, the part of every episode that returning viewers have already seen.',
    aliases: ['title card', 'title sequence', 'main titles'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Title treatment',
        value: 'Didot · uppercase · #fbf6ec · letter-spacing 0.06em → 0.1em over 3s',
        plain: 'The name set like the show’s logo, spreading slowly as the intro plays.',
      },
    ],
  },
  {
    id: 'skip-intro-controls',
    name: 'Player controls',
    htmlTag: '<div>',
    variant: 'Timeline · buttons · what’s playing',
    summary:
      'The timeline with the time left, the playback buttons and the episode’s name. They come up when the pointer moves and hide when it rests.',
    aliases: ['control bar', 'transport controls', 'video controls'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Shows on movement',
        value: 'fades in over 180ms · hides after about 3 seconds without movement',
        plain: 'Out of the way while you watch, there as soon as you reach for the mouse.',
      },
      {
        kind: 'appearance',
        term: 'Timeline',
        value: '4px track · played #f6b12d · 12px knob · time left at the end',
        plain: 'How far into the episode you are, and how much is left rather than how much has passed.',
      },
    ],
  },
];
