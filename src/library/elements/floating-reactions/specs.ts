import type { UiElementSpec } from '../../../catalog';

/** Parts of the Floating reactions element, in the order they appear. `value` fields are the actual values from FloatingReactions. */
export const floatingReactionsSpecs: UiElementSpec[] = [
  {
    id: 'floating-reactions',
    name: 'Floating reactions',
    htmlTag: '<div aria-hidden="true">',
    variant: 'Hearts and emoji rising over a live video',
    summary:
      'Every tap on the heart sends one floating up the side of the screen, wobbling as it rises and fading out, alongside the reactions other viewers send.',
    aliases: [
      'flying hearts',
      'live reactions',
      'floating hearts',
      'heart stream',
      'reaction bubbles',
      'emoji rain',
      'the hearts on a live stream',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'One per tap',
        value: 'each tap launches a heart · as fast as you can tap',
        plain: 'Tapping is cheap and immediate, so people cheer as often as they like without typing.',
      },
      {
        kind: 'appearance',
        term: 'Wavy path',
        value: 'rises 62% to 86% of the room in 2.7–3s · sways 9–19px · tilts with the sway',
        plain: 'Each one drifts side to side like a balloon, so a burst reads as many separate reactions, not a line.',
      },
      {
        kind: 'behavior',
        term: 'Fade as they rise',
        value: 'pops to 115% then settles · fades from halfway up',
        plain: 'They arrive with a little bounce and are gone before the top, so they never pile up over the video.',
      },
      {
        kind: 'appearance',
        term: 'Yours stand out',
        value: 'yours: #00a67e · everyone else’s: white hearts and emoji',
        plain: 'Your own hearts are in the brand color, so you can follow them among everyone else’s.',
      },
      {
        kind: 'behavior',
        term: 'A small fixed pool',
        value: '15 elements reused for 24 reactions a loop · transform and opacity only',
        plain:
          'The same few elements are moved around again and again instead of adding new ones, so a busy stream stays smooth.',
      },
    ],
    platforms: {
      ios: { name: 'Floating reactions', api: 'Custom view; no built-in component' },
      android: { name: 'Floating reactions', api: 'Custom view; no built-in component' },
      web: { name: 'Floating reactions', api: 'Custom; no built-in component' },
    },
    useInstead: [
      { element: 'like-animation', when: 'When one like should burst once, on the post itself.' },
      { element: 'live-cursors', when: 'To show who else is here and where, in a shared document.' },
      { element: 'toast-stack', when: 'For messages people need to read, not a passing mood.' },
    ],
  },
  {
    id: 'floating-reactions-live',
    name: 'Live badge',
    htmlTag: '<span>',
    variant: 'Live · viewer count',
    summary: 'Says the video is happening now, and how many people are watching with you.',
    aliases: ['live indicator', 'viewer count', 'on air badge'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Live in jade',
        value: '20px tall · #00a67e · 11px bold uppercase',
        plain: 'A small solid label in the brand color, the first thing that says this isn’t a recording.',
      },
      {
        kind: 'appearance',
        term: 'Viewer count',
        value: 'an eye and the number · rgb(0 0 0 / 0.4) behind it',
        plain: 'How many are watching right now, on a dark pill so it reads over the video.',
      },
    ],
  },
  {
    id: 'floating-reactions-comments',
    name: 'Live comments',
    htmlTag: '<ol>',
    variant: 'Newest at the bottom',
    summary: 'Viewers’ comments as they come in, each with a picture and a name. The list slides up a row for each new one.',
    aliases: ['live chat', 'comment stream', 'chat overlay'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Slides up',
        value: 'a new comment every 1.6s · the list moves up a row in 380ms',
        plain: 'New comments come in at the bottom, near your thumb, and push older ones up and away.',
      },
      {
        kind: 'appearance',
        term: 'Fades at the top',
        value: 'mask-image: linear-gradient(180deg, transparent, #000 38%)',
        plain: 'Old comments fade out instead of being cut off, so the video stays the main thing.',
      },
    ],
  },
  {
    id: 'floating-reactions-like',
    name: 'Heart button',
    htmlTag: '<button>',
    variant: 'Outline heart · bottom right',
    summary: 'Tap it to send a heart. It stays an outline: the hearts it sends do the talking.',
    aliases: ['like button', 'react button', 'send a heart'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Squeeze on tap',
        value: 'scale 0.82 while pressed · springs back in 260ms',
        plain: 'A quick squeeze under the thumb says the tap counted, as the heart leaves.',
      },
    ],
  },
];
