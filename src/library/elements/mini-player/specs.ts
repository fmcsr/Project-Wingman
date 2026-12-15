import type { UiElementSpec } from '../../../catalog';

/** Parts of the Mini player element, in the order they appear. `value` fields are the actual values from MiniPlayer. */
export const miniPlayerSpecs: UiElementSpec[] = [
  {
    id: 'mini-player',
    name: 'Mini player',
    htmlTag: '<section>',
    variant: 'Glass capsule · above the tab bar',
    summary:
      'The song that’s playing, kept in a small bar at the bottom of every screen, so you can pause or skip without leaving what you’re doing. A tap opens the full player.',
    aliases: [
      'now playing bar',
      'music bar at the bottom',
      'player bar',
      'persistent player',
      'collapsed player',
      'docked player',
      'the little player above the tabs',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Stays docked',
        value: '8px above the tab bar, on every tab',
        plain:
          'It sits over the content and stays put while the page scrolls under it, so the music is always one tap away.',
      },
      {
        kind: 'appearance',
        term: 'Glass capsule',
        value: {
          light: 'height: 48px · border-radius: 24px · background: rgb(255 255 255 / 0.72) · blur(16px) saturate(180%)',
          dark: 'height: 48px · border-radius: 24px · background: rgb(44 44 46 / 0.72) · blur(16px) saturate(180%)',
        },
        plain: 'A see-through bar that blurs what passes under it, in the same material as the tab bar below.',
      },
      {
        kind: 'behavior',
        term: 'Expands to Now Playing',
        value: 'clip grows to the full screen · 560ms cubic-bezier(0.32, 0.72, 0, 1)',
        plain: 'A tap on the bar grows it into the full player, and the cover flies from the bar to its big place at the top.',
      },
      {
        kind: 'behavior',
        term: 'Swipe down to collapse',
        value: 'follows the finger, then shrinks back into the bar',
        plain: 'Dragging the full player down shrinks it back into the bar, the cover landing where it came from.',
      },
    ],
    platforms: {
      ios: { name: 'Tab bar accessory', api: 'SwiftUI TabView with .tabViewBottomAccessory (iOS 26)' },
      android: { name: 'Mini player', api: 'Custom view; no built-in component' },
      web: { name: 'Player bar', api: 'Custom; no built-in component (an <audio> element plays the sound)' },
    },
    useInstead: [
      {
        element: 'dynamic-island',
        when: 'To keep something that’s running in view outside the app, like a timer or a delivery.',
      },
      { element: 'bottom-sheet', when: 'For content that opens from the bottom and rests at set heights.' },
    ],
  },
  {
    id: 'mini-player-artwork',
    name: 'Artwork',
    htmlTag: '<img>',
    variant: '32px · border-radius: 7px',
    summary:
      'The cover of what’s playing, small. It’s the same picture that grows into the big cover when the player opens.',
    aliases: ['album art', 'cover thumbnail', 'song picture'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Rounded square',
        value: '32 × 32px · border-radius: 7px · object-fit: cover',
        plain: 'The cover keeps its square shape with soft corners, so it reads as an album at a glance.',
      },
      {
        kind: 'behavior',
        term: 'Shared element',
        value: 'flies between the bar and Now Playing',
        plain: 'When the player opens, this picture moves and grows into the big cover, so you see where it went.',
      },
    ],
  },
  {
    id: 'mini-player-track',
    name: 'Song and artist',
    htmlTag: '<div>',
    variant: 'Two lines · cut with an ellipsis',
    summary: 'The song’s title, and the artist under it, each on one line.',
    aliases: ['song title', 'track name', 'now playing text'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Title over subtitle',
        value: { light: '14px semibold · 12px rgb(60 60 67 / 0.6)', dark: '14px semibold · 12px rgb(235 235 245 / 0.6)' },
        plain: 'The title in bold, the artist smaller and in gray.',
      },
      {
        kind: 'behavior',
        term: 'Truncation',
        value: 'text-overflow: ellipsis',
        plain: 'A long title is cut with an ellipsis so the buttons keep their place; the full player shows more of it.',
      },
    ],
  },
  {
    id: 'mini-player-controls',
    name: 'Play/pause and next',
    htmlTag: '<button>',
    variant: 'Filled symbols · 34px targets',
    summary: 'Pause or play the song, or skip to the next one, without opening the player.',
    aliases: ['pause button', 'skip button', 'playback controls'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Toggle',
        value: 'pause ⇄ play',
        plain: 'The same button pauses and plays; its symbol shows what a tap will do.',
      },
      {
        kind: 'appearance',
        term: 'Touch highlight',
        value: { light: 'background: rgb(0 0 0 / 0.08)', dark: 'background: rgb(255 255 255 / 0.14)' },
        plain: 'A gray circle shows under the finger while the button is pressed.',
      },
    ],
  },
  {
    id: 'mini-player-progress',
    name: 'Progress line',
    htmlTag: '<div role="progressbar">',
    variant: '2px · along the bottom',
    summary: 'How far into the song you are: a thin line along the bottom of the bar that grows as it plays.',
    aliases: ['song progress', 'playback position', 'time bar'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Thin line',
        value: { light: 'height: 2px · #000 on rgb(0 0 0 / 0.1)', dark: 'height: 2px · #fff on rgb(255 255 255 / 0.16)' },
        plain: 'A hairline, quiet enough to sit under the title, that still reads at a glance.',
      },
      {
        kind: 'behavior',
        term: 'Read only',
        value: 'moves a second at a time; stops when paused',
        plain: 'You can’t drag it here: to jump to another part of the song, open the player and use its scrubber.',
      },
    ],
  },
  {
    id: 'mini-player-tab-bar',
    name: 'Tab bar',
    htmlTag: '<nav>',
    variant: 'Glass capsule · four tabs · search on its own',
    summary: 'The app’s main sections at the bottom of the screen. The mini player rides just above it on every tab.',
    aliases: ['bottom navigation', 'bottom tabs', 'tab menu'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Floating tab bar',
        value: 'height: 54px · border-radius: 27px · search as a 54px circle',
        plain: 'In iOS 26 the tabs float over the content in a glass capsule, with search on its own at the end.',
      },
      {
        kind: 'appearance',
        term: 'Selected tab',
        value: {
          light: 'color: #c2410c · background: rgb(118 118 128 / 0.12)',
          dark: 'color: #ff8a4c · background: rgb(118 118 128 / 0.24)',
        },
        plain: 'The open tab sits on a gray lozenge, in the app’s accent color.',
      },
    ],
  },
];
