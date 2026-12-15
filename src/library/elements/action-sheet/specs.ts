import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Action sheet element, in the order they appear. `value` fields are the actual values from ActionSheet.
 */
export const actionSheetSpecs: UiElementSpec[] = [
  {
    id: 'action-sheet',
    name: 'Action sheet',
    htmlTag: '<div role="dialog">',
    variant: 'Message · two actions · Cancel',
    summary:
      'A short set of choices that rises from the bottom of the screen after a tap, here what to do with a photo. The screen dims behind it, and nothing else responds until you pick one or cancel.',
    aliases: [
      'options popup',
      'the menu that slides up from the bottom',
      'choice sheet',
      'confirmation sheet',
      'bottom options menu',
      'iOS delete prompt',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Asks before acting',
        value: 'opened by a tap on the trash',
        plain:
          'The button that would delete opens the sheet instead, so the choice is made on purpose and a slip doesn’t lose a photo.',
      },
      {
        kind: 'behavior',
        term: 'Modal choice',
        value: 'one of the actions, or Cancel',
        plain:
          'While it’s open, the app behind can’t be used: you either choose an action or cancel. It closes on its own once you’ve picked.',
      },
      {
        kind: 'appearance',
        term: 'Grouped buttons',
        value: 'inset 8px · border-radius: 13px · 57px buttons · 20px text',
        plain:
          'Full-width buttons stacked in one rounded group, big enough for a thumb, with their labels centered in the system blue.',
      },
      {
        kind: 'appearance',
        term: 'Frosted material',
        value: {
          light: 'rgb(246 246 246 / 0.82) · backdrop-filter: blur(20px) saturate(180%)',
          dark: 'rgb(36 36 38 / 0.82) · backdrop-filter: blur(20px) saturate(180%)',
        },
        plain: 'The group is see-through and blurred, so the photo’s colors glow faintly through it.',
      },
      {
        kind: 'behavior',
        term: 'Slides up from the bottom',
        value: 'translateY(100%) → 0 · 450ms cubic-bezier(0.32, 0.72, 0, 1)',
        plain:
          'It rises from below the screen and settles softly; once a choice is made it drops away a little faster.',
      },
    ],
    platforms: {
      ios: { name: 'Action sheet', api: 'SwiftUI .confirmationDialog, or UIKit UIAlertController with .actionSheet' },
      android: { name: 'Modal bottom sheet with a list of actions', api: 'Jetpack Compose ModalBottomSheet' },
      web: { name: 'Action sheet', api: 'Custom; no built-in component (shadcn/ui Drawer can hold one)' },
    },
    useInstead: [
      { element: 'alert-dialog', when: 'To confirm one risky action in the middle of the screen, or on a large screen.' },
      { element: 'context-menu', when: 'For actions on one item, opened right where it is with a long press or a right-click.' },
      { element: 'bottom-sheet', when: 'When people need to read or scroll through content, not just pick an action.' },
    ],
  },
  {
    id: 'action-sheet-message',
    name: 'Message',
    htmlTag: '<p>',
    variant: 'Gray · 13px · centered',
    summary:
      'An optional line at the top of the sheet that says what the choices are about, or what happens next, before anyone picks one.',
    aliases: ['sheet title', 'explanation text', 'the gray text at the top'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Secondary label',
        value: {
          light: '13px · rgb(60 60 67 / 0.6) · padding: 14px 16px',
          dark: '13px · rgb(235 235 245 / 0.6) · padding: 14px 16px',
        },
        plain: 'Small, gray and centered, so it reads as context and the buttons stay the thing to look at.',
      },
      {
        kind: 'behavior',
        term: 'Not tappable',
        plain: 'It only explains: here, that a deleted photo stays in Recently Deleted for 30 days.',
      },
    ],
  },
  {
    id: 'action-sheet-action',
    name: 'Action button',
    htmlTag: '<button>',
    variant: 'Default · Remove from Album',
    summary: 'One of the choices, as a full-width button with a centered label. A tap runs it and closes the sheet.',
    aliases: ['option', 'sheet button', 'choice'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Tint color',
        value: { light: 'color: #007aff · 20px', dark: 'color: #0a84ff · 20px' },
        plain: 'Labels in the system blue say they can be tapped; a hairline separates each button from the next.',
      },
      {
        kind: 'behavior',
        term: 'Highlight on touch',
        value: { light: 'background: rgb(0 0 0 / 0.1)', dark: 'background: rgb(255 255 255 / 0.12)' },
        plain: 'The button darkens under the finger, so you can see which one you’re about to choose.',
      },
    ],
  },
  {
    id: 'action-sheet-destructive',
    name: 'Destructive action',
    htmlTag: '<button>',
    variant: 'Delete Photo · red',
    summary: 'The choice that removes something, in red, so it stands apart from the safe ones.',
    aliases: ['danger option', 'delete button', 'the red option'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Destructive style',
        value: { light: 'color: #ff3b30', dark: 'color: #ff453a' },
        plain: 'The system red, the same as for every action that can’t be taken back.',
      },
      {
        kind: 'behavior',
        term: 'Away from Cancel',
        plain:
          'Cancel sits on its own button below the group, so a thumb reaching for the bottom lands on the safe choice.',
      },
    ],
  },
  {
    id: 'action-sheet-cancel',
    name: 'Cancel button',
    htmlTag: '<button>',
    variant: 'Separate · bold',
    summary: 'Closes the sheet without doing anything. It always sits apart at the bottom, on a solid button.',
    aliases: ['dismiss button', 'close option', 'never mind'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Separate button',
        value: {
          light: 'margin-top: 8px · background: #ffffff · font-weight: 600',
          dark: 'margin-top: 8px · background: #2c2c2e · font-weight: 600',
        },
        plain: 'An 8px gap and a solid background set it apart from the choices; bold says it’s the way out.',
      },
      {
        kind: 'behavior',
        term: 'Cancel role',
        value: 'also a tap on the dimmed screen',
        plain: 'Tapping anywhere outside the sheet does the same thing, so it’s always easy to back out.',
      },
    ],
  },
  {
    id: 'action-sheet-dimming',
    name: 'Dimming layer',
    htmlTag: '<div>',
    variant: 'Black 20% · 48% in dark mode',
    summary:
      'A see-through dark layer over the app while the sheet is open. It shows the screen behind is on hold until a choice is made.',
    aliases: ['scrim', 'dim overlay', 'the gray over the screen'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Scrim color',
        value: { light: 'rgb(0 0 0 / 0.2)', dark: 'rgb(0 0 0 / 0.48)' },
        plain: 'Just enough black to push the app back; dark mode needs more, as the page is black already.',
      },
      {
        kind: 'behavior',
        term: 'Fades with the sheet',
        value: 'opacity 0 → 1 · 300ms',
        plain: 'It fades in as the sheet rises and out as it leaves.',
      },
    ],
  },
];
