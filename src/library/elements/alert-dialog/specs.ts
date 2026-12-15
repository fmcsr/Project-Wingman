import type { UiElementSpec } from '../../../catalog';

/** Parts of the Alert dialog element, in the order they appear. `value` fields are the actual values from AlertDialog. */
export const alertDialogSpecs: UiElementSpec[] = [
  {
    id: 'alert-dialog',
    name: 'Alert dialog',
    htmlTag: '<dialog role="alertdialog">',
    variant: 'iOS 26 · Cancel and a destructive Delete',
    summary:
      'A small window in the middle of the screen that stops everything until it’s answered. It asks one question, here whether to delete a list and its reminders, and offers just two answers.',
    aliases: [
      'confirmation dialog',
      'are you sure popup',
      'confirm box',
      'delete confirmation',
      'warning message box',
      'the popup that asks if you’re sure',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Glass panel',
        value: 'width: min(326px, 100% − 32px) · border-radius: 36px · backdrop-filter: blur(30px) saturate(180%)',
        plain:
          'A frosted, see-through card with big round corners, floating in the middle of the screen over everything else.',
      },
      {
        kind: 'behavior',
        term: 'Springs in',
        value: 'scale: 1.12 → 1 · 520ms spring · fades out in 200ms',
        plain:
          'It drops into place from a little bigger with a tiny bounce, which makes it feel urgent, and leaves with a quick fade.',
      },
      {
        kind: 'behavior',
        term: 'Blocks everything else',
        value: 'modal · no tap outside closes it',
        plain:
          'Nothing behind it responds, and a tap beside it does nothing: only one of its buttons closes it, so the question can’t be skipped by accident.',
      },
      {
        kind: 'behavior',
        term: 'Kept for what matters',
        plain:
          'An alert interrupts, so it’s saved for what can’t easily be undone, like losing a whole list. Ask too often and people tap through without reading.',
      },
    ],
    platforms: {
      ios: {
        name: 'Alert',
        api: 'SwiftUI .alert(_:isPresented:actions:message:) with Button(role: .destructive) · UIKit UIAlertController',
      },
      android: { name: 'Alert dialog', api: 'Jetpack Compose Material 3 AlertDialog' },
      web: {
        name: 'Alert dialog',
        api: 'role="alertdialog" on a <dialog> opened with showModal() · shadcn/ui Alert Dialog (Radix)',
      },
    },
    useInstead: [
      {
        element: 'action-sheet',
        when: 'When the choice follows a button just tapped and there are more answers than yes or no, like Delete Draft or Save Draft.',
      },
      { element: 'toast-stack', when: 'When the action can be undone: do it right away and offer Undo in a toast.' },
      {
        element: 'hold-to-confirm',
        when: 'When a deliberate press and hold should stand in for the question, for something done often.',
      },
      { element: 'modal', when: 'When the window needs a form or more than a question and two answers.' },
    ],
  },
  {
    id: 'alert-dialog-trigger',
    name: 'Delete action',
    htmlTag: '<button aria-label="Delete">',
    variant: 'Swipe action · trash',
    summary:
      'The red trash a swipe reveals on the list. A list takes its reminders with it, so this asks first instead of deleting right away.',
    aliases: ['trash can icon', 'red trash button', 'delete swipe button'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Swipe action',
        value: 'swipe left · 74px · trash on systemRed',
        plain: 'Swiping the row to the left slides it aside and shows a red Delete button under it.',
      },
      {
        kind: 'behavior',
        term: 'Closes on Cancel',
        plain: 'Answering Cancel slides the row back as it was, so nothing on the screen hints that anything changed.',
      },
    ],
  },
  {
    id: 'alert-dialog-dimming',
    name: 'Dimming view',
    htmlTag: '::backdrop',
    variant: 'Black over the whole screen',
    summary:
      'A dark veil over everything behind the alert. It shows the app is on hold and takes every tap until the alert is answered.',
    aliases: ['darkened screen', 'gray veil', 'shade behind the alert'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Dim',
        value: { light: 'rgb(0 0 0 / 0.2)', dark: 'rgb(0 0 0 / 0.48)' },
        plain: 'Black at a fifth in light mode, about half in dark mode, enough to push the app back without hiding it.',
      },
      {
        kind: 'behavior',
        term: 'Fade',
        value: 'opacity · 250ms',
        plain: 'It fades in as the alert springs in, and out as it goes.',
      },
    ],
  },
  {
    id: 'alert-dialog-title',
    name: 'Alert title',
    htmlTag: '<h2>',
    variant: 'A question that names the list',
    summary: 'The question the alert asks, naming the list, so the answer is clear before anything else is read.',
    aliases: ['alert heading', 'question text'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Bold, set left',
        value: '17px · 600 · text-align: left',
        plain: 'iOS 26 sets the title and the message to the left, like the rest of its text, rather than centered.',
      },
      {
        kind: 'behavior',
        term: 'Title as a question',
        value: 'Delete list “Book club”?',
        plain: 'Says exactly what will happen and to what, so the buttons can answer it in one word.',
      },
      {
        kind: 'behavior',
        term: 'aria-labelledby',
        plain: 'On the web, ties the dialog to its title, so a screen reader announces the question as the alert opens.',
      },
    ],
  },
  {
    id: 'alert-dialog-message',
    name: 'Message',
    htmlTag: '<p>',
    variant: 'What deleting means',
    summary:
      'A line under the title on the consequence: every reminder in the list goes too. It adds what the title can’t say, or the alert goes without one.',
    aliases: ['body text', 'explanation'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Secondary text',
        value: {
          light: '15px · rgb(60 60 67 / 0.85)',
          dark: '15px · rgb(235 235 245 / 0.8)',
        },
        plain: 'A size smaller than the title and a little grayer, so the question still reads first.',
      },
      {
        kind: 'behavior',
        term: 'aria-describedby',
        plain: 'On the web, ties the message to the dialog, so a screen reader reads it right after the title.',
      },
    ],
  },
  {
    id: 'alert-dialog-cancel',
    name: 'Cancel button',
    htmlTag: '<button autofocus>',
    variant: 'The safe action · leading',
    summary:
      'The way out that changes nothing. It comes first, on the left, and on the web keyboard focus starts on it, so a hurried Enter never deletes anything.',
    aliases: ['keep button', 'no thanks button', 'back out'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Capsule button',
        value: {
          light: 'height: 44px · border-radius: 22px · background: rgb(120 120 128 / 0.16)',
          dark: 'height: 44px · border-radius: 22px · background: rgb(118 118 128 / 0.26)',
        },
        plain: 'A gray pill, half the alert wide, with its label in the usual text color.',
      },
      {
        kind: 'behavior',
        term: 'Safe action as the default',
        value: 'autofocus on Cancel · Esc cancels',
        plain:
          'Focus starts on Cancel and Esc means Cancel, so a reflex on the keyboard never destroys anything. On iOS, Cancel takes the cancel role.',
      },
      {
        kind: 'behavior',
        term: 'Button order',
        value: 'Cancel, then Delete',
        plain:
          'With two buttons, iOS puts Cancel on the left and the action on the right; Android’s Material dialogs also end with the action.',
      },
    ],
  },
  {
    id: 'alert-dialog-destructive',
    name: 'Destructive button',
    htmlTag: '<button>',
    variant: 'Delete · systemRed',
    summary:
      'The button that does the thing that can’t be undone: in red, so it’s never tapped by habit, and named with its verb instead of OK or Yes.',
    aliases: ['red delete button', 'danger button', 'yes delete button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Destructive style',
        value: { light: 'color: #ff3b30', dark: 'color: #ff453a' },
        plain:
          'Red text marks the action that destroys something. On iOS it comes with the button’s destructive role, not a color picked by hand.',
      },
      {
        kind: 'behavior',
        term: 'A verb, not OK',
        value: '“Delete”, not “OK” or “Yes”',
        plain: 'The label says what the button does, so it answers the question without the title being read again.',
      },
      {
        kind: 'behavior',
        term: 'Pressed',
        value: 'scale: 0.97 · a darker gray',
        plain: 'The capsule shrinks a touch and darkens under the finger, so the tap is felt before the alert goes.',
      },
    ],
  },
];
