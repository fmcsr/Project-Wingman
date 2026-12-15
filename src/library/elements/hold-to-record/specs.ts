import type { UiElementSpec } from '../../../catalog';

/** Parts of the Hold to record element, in the order they appear. `value` fields are the actual values from HoldToRecord. */
export const holdToRecordSpecs: UiElementSpec[] = [
  {
    id: 'hold-to-record',
    name: 'Hold to record',
    htmlTag: '<button>',
    variant: 'Mic button · press and hold',
    summary:
      'The mic in a chat’s message bar. Hold it to record a voice message, let go to send it, slide left to throw it away or up to keep recording hands-free.',
    aliases: [
      'voice message button',
      'push to talk',
      'press and hold to record',
      'walkie-talkie button',
      'voice note recorder',
      'audio message button',
      'the mic button in chat',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Press and hold',
        value: 'records while held · sends on release',
        plain:
          'Recording lasts exactly as long as the finger stays down, so a quick message takes one gesture and no extra taps.',
      },
      {
        kind: 'appearance',
        term: 'Grows under the finger',
        value: {
          light: '64px circle · background: #0b7a75 · scale(0.4) → scale(1), 320ms with a slight overshoot',
          dark: '64px circle · background: #3cc6bd · scale(0.4) → scale(1), 320ms with a slight overshoot',
        },
        plain: 'The small mic turns into a big round button, so you can see it’s on even with your thumb over it.',
      },
      {
        kind: 'behavior',
        term: 'Gesture to cancel or lock',
        value: 'slide left to cancel · slide up to lock',
        plain:
          'While holding, the finger has two ways out besides letting go: left throws the take away, up keeps it recording without holding.',
      },
      {
        kind: 'behavior',
        term: 'Too short to send',
        value: 'under about a second: a hint, nothing sent',
        plain: 'A quick tap doesn’t send an empty message; the app says to hold the button instead.',
      },
    ],
    platforms: {
      ios: { name: 'Hold to record', api: 'Custom view; no built-in component (AVAudioRecorder records the sound)' },
      android: { name: 'Hold to record', api: 'Custom view; no built-in component (MediaRecorder records the sound)' },
      web: { name: 'Hold to record', api: 'Custom; no built-in component (getUserMedia and MediaRecorder record the sound)' },
    },
    useInstead: [
      { element: 'hold-to-confirm', when: 'To make someone hold a button before a risky action goes through.' },
      { element: 'slide-to-confirm', when: 'When a deliberate drag should confirm one action, like a payment.' },
    ],
  },
  {
    id: 'hold-to-record-message',
    name: 'Voice message',
    htmlTag: '<div>',
    variant: 'Play · waveform · length',
    summary:
      'What letting go sends: a bubble with a play button, the take’s waveform and how long it is, with the time and the delivery ticks.',
    aliases: ['voice note', 'audio bubble', 'voice clip'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Waveform',
        value: '3px bars, 2px apart · height follows the loudness',
        plain: 'Bars as tall as the voice was loud, so you can see pauses and emphasis before you play it.',
      },
      {
        kind: 'behavior',
        term: 'Arrives in place',
        value: 'the row opens in 380ms and the chat moves up',
        plain: 'The bubble slides in at the bottom of the chat, like a typed message.',
      },
    ],
  },
  {
    id: 'hold-to-record-lock',
    name: 'Lock',
    htmlTag: '<div>',
    variant: 'Pill above the finger · padlock and arrow',
    summary:
      'Slide up to the padlock and the recording carries on without holding the button; then it’s sent with a tap.',
    aliases: ['lock recording', 'hands-free recording', 'slide up to lock'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Floating pill',
        value: '36 × 76px · border-radius: 18px · 14px above the button',
        plain: 'A small rounded tab with a padlock over an arrow pointing up to it.',
      },
      {
        kind: 'behavior',
        term: 'Appears on press',
        value: 'rises 18px and fades in, 420ms after a 120ms wait',
        plain: 'It shows up only once recording starts, and leaves when the finger slides off to cancel.',
      },
    ],
  },
  {
    id: 'hold-to-record-timer',
    name: 'Recording timer',
    htmlTag: '<span role="timer">',
    variant: 'Blinking red dot · m:ss',
    summary: 'A red dot that blinks while the mic is on, and how long the take is so far.',
    aliases: ['recording indicator', 'red recording dot', 'elapsed time'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Recording red',
        value: { light: '10px dot · #ff3b30 · blinks every second', dark: '10px dot · #ff453a · blinks every second' },
        plain: 'Red means the mic is on, everywhere on a phone; the slow blink says it’s live.',
      },
      {
        kind: 'appearance',
        term: 'Tabular figures',
        value: 'font-variant-numeric: tabular-nums',
        plain: 'Every digit is the same width, so the time doesn’t jiggle as it counts up.',
      },
    ],
  },
  {
    id: 'hold-to-record-waveform',
    name: 'Live waveform',
    htmlTag: '<canvas>',
    variant: 'Levels coming in from the right',
    summary:
      'The voice as it’s being recorded: a bar for each moment, coming in at the right edge and sliding left.',
    aliases: ['audio levels', 'sound meter', 'recording waves'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Live levels',
        value: 'a 2px bar every 4px · 24px a second',
        plain: 'Bars as tall as you’re loud, so you can see the mic is hearing you.',
      },
      {
        kind: 'appearance',
        term: 'Fade at the edge',
        value: 'mask-image: linear-gradient(to right, transparent, #000 20px)',
        plain: 'Older levels fade out at the left instead of being cut off.',
      },
    ],
  },
  {
    id: 'hold-to-record-cancel',
    name: 'Slide to cancel',
    htmlTag: '<span>',
    variant: '‹ arrow nudging left',
    summary: 'The hint that says how to throw the take away: slide the finger left, off the button.',
    aliases: ['cancel recording', 'swipe to cancel', 'discard voice message'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Drag threshold',
        value: 'about 110px to the left',
        plain: 'Past a set distance the take is thrown in the trash with a short animation; slide back before it and nothing’s lost.',
      },
      {
        kind: 'appearance',
        term: 'Follows the finger',
        value: 'moves left and fades as the finger slides',
        plain: 'The hint moves the same way as the finger, so you can feel how close you are to cancelling.',
      },
    ],
  },
];
