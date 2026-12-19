import type { UiElementSpec } from '../../../catalog';
import { IOS_SPRINGS } from '../../../motion';
import { FADE_FROM, FLIGHT_MS, PIECES } from './burst';

/** SwiftUI's springs as the specs quote them: the response in seconds and the bounce. */
const spring = ({ duration, bounce }: { duration: number; bounce: number }) =>
  `spring, ${duration}s, bounce ${bounce}`;

const SMOOTH = `${spring(IOS_SPRINGS.smooth)} (SwiftUI .smooth)`;
const BOUNCY = `${spring(IOS_SPRINGS.bouncy)} (SwiftUI .bouncy)`;

const spins = PIECES.map((piece) => piece.spin);

/**
 * Parts of the Celebration element, in the order they appear. `value` fields are the actual values from Celebration
 * and its burst, and its springs are the ones the demo runs.
 */
export const celebrationSpecs: UiElementSpec[] = [
  {
    id: 'celebration',
    name: 'Celebration',
    htmlTag: '<div aria-hidden="true">',
    variant: 'Confetti burst · last task of a project',
    summary:
      'A short, earned moment when something big is finished: checking off a project’s last task sets off a handful of confetti from its box, the progress pie closes and All done takes the due date’s place. It’s over in about a second and a half, then the screen is calm, with the finished project left to look at. It’s kept for rare moments, so it still means something when it comes.',
    aliases: [
      'confetti burst',
      'project complete',
      'reward animation',
      'finish line moment',
      'delight moment',
      'all tasks done',
      'lesson complete',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Burst',
        value: `${PIECES.length} pieces · ${FLIGHT_MS}ms · launch (1 − e^(−5t)) / (1 − e^(−5)), fall under gravity · tumble ${Math.min(...spins)}–${Math.max(...spins)}° · fade over the last ${Math.round((1 - FADE_FROM) * 100)}%`,
        plain:
          'The pieces leave the box fast, slow in the air and drift down as they tumble, the way paper does, each on its own arc and a few milliseconds apart. They fade before they land, so nothing is left to clear away.',
      },
      {
        kind: 'behavior',
        term: 'Only when it’s earned',
        value: 'once per project, lesson or goal · never for a single task',
        plain:
          'A celebration marks the end of something that took effort. Set off by every checked task or every save, it slows people down, gets in the way of the next thing and soon means nothing.',
      },
      {
        kind: 'behavior',
        term: 'Then calm',
        value: `the pie closes on ${SMOOTH} and pops on ${BOUNCY} · All done fades and rises 6px, 250ms after the tap · nothing moves after 1.4s`,
        plain:
          'The progress finishes as the confetti flies and the line under the title changes to All done; then everything holds still, and the result is what stays on screen.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'no burst · the box, the pie and All done change in place',
        plain:
          'The confetti doesn’t fly: the box fills, the pie completes and All done appears with a short fade, so the finish still shows without anything sweeping across the screen.',
      },
      {
        kind: 'appearance',
        term: 'Confetti',
        value: {
          light: 'chips 6×10px · dots 7px · strips 3.5×13px · #2463eb, #a9c2f7, #aeaeb2, #3a3a3c',
          dark: 'chips 6×10px · dots 7px · strips 3.5×13px · #5e95ff, #2f4f8f, #636366, #d1d1d6',
        },
        plain:
          'Three small shapes of paper in the app’s accent, a tint of it and two grays: it reads as the app’s own moment, not a party in every color, and nothing glows.',
      },
      {
        kind: 'behavior',
        term: 'Success haptic',
        value: '.sensoryFeedback(.success, trigger:) · HapticFeedbackConstants.CONFIRM',
        plain:
          'One short success haptic as the box fills, the system’s own, so the moment can be felt too; the confetti doesn’t get a buzz of its own.',
      },
    ],
    platforms: {
      ios: {
        name: 'Celebration',
        api: 'Custom view; no built-in component (.sensoryFeedback(.success, trigger:) for the haptic)',
      },
      android: {
        name: 'Celebration',
        api: 'Custom view; no built-in component (HapticFeedbackConstants.CONFIRM for the haptic)',
      },
      web: { name: 'Celebration', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      {
        element: 'task-completion',
        when: 'For every other task: the box fills and the row goes, quietly, so the tenth one is as quick as the first.',
      },
      {
        element: 'success-animation',
        when: 'When a single action went through, like a payment: a check says it worked without making an occasion of it.',
      },
      {
        element: 'streak',
        when: 'When the reward is for coming back day after day rather than finishing something: the count grows instead.',
      },
      {
        element: 'toast-stack',
        when: 'When it’s worth saying but not worth stopping for, like an export finishing in the background.',
      },
    ],
  },
  {
    id: 'celebration-progress',
    name: 'Progress pie',
    htmlTag: '<svg role="img">',
    variant: '7 of 8 → complete · check',
    summary:
      'The project’s progress beside its title: a ring with a wedge for the share of tasks done. The last task closes it into a full disc, and a check cuts into it.',
    aliases: ['project progress pie', 'pie chart progress', 'completion pie'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Closing',
        value: `wedge 7/8 → 8/8 on ${SMOOTH}, 120ms after the tap · scale 1.18 → 1 on ${BOUNCY} · check draws 520ms after`,
        plain:
          'The last slice fills in, the pie swells a little as it closes and springs back, and the check draws itself once the disc is full.',
      },
      {
        kind: 'appearance',
        term: 'Pie',
        value: { light: '24px · ring 1.5px · #2463eb · check #fff', dark: '24px · ring 1.5px · #5e95ff · check #000' },
        plain: 'A thin ring around a solid wedge in the accent, at the size of the title’s first letter.',
      },
    ],
  },
  {
    id: 'celebration-message',
    name: 'All done',
    htmlTag: '<p role="status">',
    variant: 'Replaces “1 to go · Due Friday”',
    summary:
      'One short line under the title that says it’s finished, in place of what was left and when it was due: no banner, no sheet to close.',
    aliases: ['all done message', 'completion message', 'finished label'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Swap',
        value: `due date fades out in 150ms · All done fades in over 250ms and rises 6px on ${SMOOTH}`,
        plain: 'The new line comes up into the old one’s place as the confetti flies, and then stays.',
      },
      {
        kind: 'appearance',
        term: 'Line',
        value: { light: '15px semibold · #2463eb', dark: '15px semibold · #5e95ff' },
        plain: 'In the accent with a small check, where the due date was in gray.',
      },
    ],
  },
  {
    id: 'celebration-check',
    name: 'Last task’s checkbox',
    htmlTag: '<input type="checkbox">',
    variant: 'Rounded square · checked',
    summary:
      'The box of the project’s last open task, where the burst starts: it fills with the accent and its check draws as the confetti leaves it.',
    aliases: ['rounded square checkbox', 'last task', 'final to-do'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Fill',
        value: `scale 0.86 under the finger · fill grows from 60% on ${SMOOTH} · springs back on ${BOUNCY}`,
        plain: 'The box gives under the finger, fills from its middle out and springs back as the check draws.',
      },
      {
        kind: 'appearance',
        term: 'Box',
        value: {
          light: '20px · border-radius: 6px · outline 1.5px #c7c7cc → fill #2463eb',
          dark: '20px · border-radius: 6px · outline 1.5px #48484a → fill #5e95ff',
        },
        plain: 'A rounded square, gray until it’s checked; the tasks already done have gray filled boxes.',
      },
    ],
  },
];
