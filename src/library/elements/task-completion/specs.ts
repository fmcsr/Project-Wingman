import type { UiElementSpec } from '../../../catalog';
import { IOS_SPRINGS } from '../../../motion';

/** SwiftUI's springs as the specs quote them: the response in seconds and the bounce. */
const spring = ({ duration, bounce }: { duration: number; bounce: number }) =>
  `spring, ${duration}s, bounce ${bounce}`;

const SMOOTH = `${spring(IOS_SPRINGS.smooth)} (SwiftUI .smooth)`;
const SNAPPY = `${spring(IOS_SPRINGS.snappy)} (SwiftUI .snappy)`;
const BOUNCY = `${spring(IOS_SPRINGS.bouncy)} (SwiftUI .bouncy)`;

/**
 * Parts of the Task completion element, in the order they appear. `value` fields are the actual values from
 * TaskCompletion, and its springs are the ones the demo runs.
 */
export const taskCompletionSpecs: UiElementSpec[] = [
  {
    id: 'task-completion',
    name: 'Task completion',
    htmlTag: '<input type="checkbox">',
    variant: 'Round checkbox · checked',
    summary:
      'Checking off a task, from the tap to the list closing up: the circle fills and a check draws itself, the title strikes through, and a beat later the row slides away. Each step confirms the last, and the beat leaves time to see it, or to undo a mistap.',
    aliases: [
      'check off a task',
      'complete a to-do',
      'mark as done',
      'done animation for a list',
      'task done',
      'checking off a to-do',
      'round checkbox',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Fill and check',
        value: `fill: opacity 150ms, scale 0.5 → 1 on ${SMOOTH} · the circle pops on ${BOUNCY} · the check draws on ${SMOOTH}`,
        plain:
          'The circle gives under the finger, fills with the accent from the middle out and springs back, and the check draws itself from the short stroke to the long one.',
      },
      {
        kind: 'behavior',
        term: 'A short beat',
        value: '800ms checked before the row leaves',
        plain:
          'The task stays in place, done, for a moment before it goes: long enough to see what was checked off, short enough that the list doesn’t fill with finished tasks.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'no slide · the row fades and the list closes up at once',
        plain: 'The circle still fills and the title still strikes through; the row just doesn’t travel.',
      },
      {
        kind: 'appearance',
        term: 'Circle',
        value: {
          light: '22px · ring 1.5px #8e8e93 → fill #d9480f · check #fff',
          dark: '22px · ring 1.5px #8d8d93 → fill #ff8a4c · check #1c1c1e',
        },
        plain: 'A gray ring until it’s checked, then a filled circle in the accent with the check cut into it.',
      },
      {
        kind: 'behavior',
        term: 'Success haptic',
        value: '.sensoryFeedback(.success, trigger:)',
        plain: 'A light tap in the hand as the circle fills, so finishing a task can be felt as well as seen.',
      },
    ],
    platforms: {
      ios: { name: 'Task completion', api: 'Custom view; no built-in component (iOS has no checkbox)' },
      android: {
        name: 'Checkbox',
        api: 'Jetpack Compose Material 3 Checkbox · LazyColumn with Modifier.animateItem()',
      },
      web: { name: 'Checkbox', api: 'HTML <input type="checkbox"> · shadcn/ui Checkbox · Radix Checkbox' },
    },
    useInstead: [
      {
        element: 'swipe-actions',
        when: 'When a row needs more than one way out, like snooze, move or delete: a swipe shows them all.',
      },
      {
        element: 'indeterminate-checkbox',
        when: 'For a checklist that stays put, like picking files, where checked rows keep their place.',
      },
      {
        element: 'hold-to-confirm',
        when: 'When finishing can’t be taken back, like submitting a timesheet, so a mistap shouldn’t count.',
      },
      {
        element: 'celebration',
        when: 'When the tick finishes a whole list or project: a bigger moment than one task done.',
      },
    ],
  },
  {
    id: 'task-completion-title',
    name: 'Struck-through title',
    htmlTag: '<s>',
    variant: 'Done · dimmed',
    summary:
      'The task’s title, struck through and grayed once it’s checked, so the row reads as done before it leaves.',
    aliases: ['strikethrough', 'crossed out task', 'completed text'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Strike',
        value: `a 1.5px line, scaleX 0 → 1 from the left · ${SMOOTH}, 100ms after the tap`,
        plain: 'The line draws across the words in reading order, as a pen would, rather than appearing all at once.',
      },
      {
        kind: 'appearance',
        term: 'Dimmed',
        value: 'opacity: 1 → 0.5 · 250ms',
        plain: 'The title and its line fade to half strength, stepping back from the tasks still to do.',
      },
    ],
  },
  {
    id: 'task-completion-list',
    name: 'Closing the gap',
    htmlTag: '<ul>',
    variant: 'Row slides away · rows below move up',
    summary:
      'The list around the task: the finished row slides out to the left, and the rows below move up into its place, so nothing jumps.',
    aliases: ['list removal animation', 'row slides away', 'list reflow'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Slide away',
        value: `translate 0 → -100% · opacity 1 → 0 · ${SMOOTH}`,
        plain: 'The row leaves sideways, the way it would be swiped, so it’s clear it was put away and not lost.',
      },
      {
        kind: 'behavior',
        term: 'Close the gap',
        value: `rows below move up 52px · ${SMOOTH}, 120ms after`,
        plain:
          'The rows below follow a moment later and slide up together, so the eye can track where everything went.',
      },
    ],
  },
  {
    id: 'task-completion-undo',
    name: 'Undo toast',
    htmlTag: '<div role="status">',
    variant: 'Task completed · Undo',
    summary:
      'A dark toast that comes up as the task is checked, with Undo for a while after: one tap puts the task back where it was, unchecked.',
    aliases: ['undo snackbar', 'undo toast', 'task completed message'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Comes up',
        value: `from below · ${SNAPPY} · leaves in 250ms ease-in`,
        plain: 'It rises with the check and sinks once Undo is tapped or its time runs out.',
      },
      {
        kind: 'appearance',
        term: 'Toast',
        value: {
          light: '46px · border-radius: 14px · background: #1c1c1e · Undo #ff9a62',
          dark: '46px · border-radius: 14px · background: #3a3a3c · Undo #ff9a62',
        },
        plain: 'Dark in both modes so it stands apart from the list, with Undo in the accent as its only button.',
      },
    ],
  },
];
