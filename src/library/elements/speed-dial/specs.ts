import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Speed dial element, in the order they appear. `value` fields are the actual values from SpeedDial.
 */
export const speedDialSpecs: UiElementSpec[] = [
  {
    id: 'speed-dial',
    name: 'Speed dial',
    htmlTag: '<div role="menu">',
    variant: 'FAB menu · 4 actions',
    summary:
      'A floating action button that opens a short menu of related actions instead of doing one thing: the button turns into a close button and the actions come up above it with their names. Material 3 now calls it a FAB menu.',
    aliases: [
      'FAB menu',
      'floating action menu',
      'expanding FAB',
      'plus button menu',
      'new button',
      'the + button that opens more buttons',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'A few related actions',
        value: '2 to 6 actions · 4 here',
        plain:
          'Material allows two to six. One action needs no menu, and more than six belong in a sheet or a full menu where they can be read in a list.',
      },
      {
        kind: 'behavior',
        term: 'Toggle',
        value: 'tap + to open · tap × or the scrim to close',
        plain:
          'The same button opens and closes the menu, so the way out is right under the finger. Tapping anywhere outside closes it too.',
      },
      {
        kind: 'appearance',
        term: 'Right-aligned stack',
        value: '4px between actions · 8px above the button · 16px from the edges',
        plain:
          'The actions line up on the button’s right edge, close together, so they read as one group that grew out of it.',
      },
      {
        kind: 'behavior',
        term: 'Making way for a snackbar',
        value: 'translate: 0 −56px · 350ms',
        plain:
          'When a note comes in at the bottom, the button moves up above it instead of covering it or being covered, as Material buttons do.',
      },
    ],
    platforms: {
      ios: {
        name: 'Speed dial',
        api: 'Custom view; no built-in component. On iOS a + button usually opens a SwiftUI Menu instead',
      },
      android: {
        name: 'FAB menu',
        api: 'Jetpack Compose FloatingActionButtonMenu with ToggleFloatingActionButton and FloatingActionButtonMenuItem (Material 3 Expressive)',
      },
      web: { name: 'Speed dial', api: 'Custom component; no HTML element, shadcn/ui or Radix component' },
    },
    useInstead: [
      {
        element: 'bottom-sheet',
        when: 'For more than six actions, or ones that need a line of explanation: a sheet from the bottom.',
      },
      {
        element: 'action-sheet',
        when: 'On iOS, where a + button usually opens an action sheet or a menu instead of a stack of buttons.',
      },
      {
        element: 'radial-menu',
        when: 'When the actions belong to one item, like a photo: press and hold the item to act on it where it is.',
      },
      {
        element: 'glass-morph',
        when: 'On iOS 26, where the actions bud off the + button as drops of glass and flow back into it.',
      },
    ],
  },
  {
    id: 'speed-dial-scrim',
    name: 'Scrim',
    htmlTag: '<div aria-hidden="true">',
    variant: 'Black at 32%',
    summary:
      'A dim layer over the screen while the menu is open. It brings the actions to the front, and a tap on it closes the menu without doing anything.',
    aliases: ['dimmed background', 'shade', 'backdrop layer'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Scrim color',
        value: 'rgb(0 0 0 / 0.32)',
        plain:
          'Material’s scrim: the same black at 32% in light and dark, enough to push the screen back while it stays recognizable.',
      },
      {
        kind: 'behavior',
        term: 'Tap to dismiss',
        value: '250ms fade in and out',
        plain: 'A tap anywhere on it closes the menu, the way people expect any dimmed layer to go away.',
      },
    ],
  },
  {
    id: 'speed-dial-action',
    name: 'Action',
    htmlTag: '<button role="menuitem">',
    variant: 'Pill · icon and name',
    summary:
      'One action in the menu: Folder, Upload, Scan or Document. Each is a pill with an icon and a name, so it can be read rather than guessed, as a row of small round icons would have to be.',
    aliases: ['menu item', 'mini FAB', 'action pill'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Pill',
        value: {
          light: 'height: 56px · border-radius: 28px · #ffdbd1 · text #723523',
          dark: 'height: 56px · border-radius: 28px · #723523 · text #ffdbd1',
        },
        plain:
          'The primary container color with its matching text color: Material’s pairing for actions that sit next to the main one without competing with it.',
      },
      {
        kind: 'appearance',
        term: 'Icon and name',
        value: '16px · 500 · 24px padding · 24px icon, 8px from the name',
        plain: 'The name says what the action does; the icon helps the eye find it again next time.',
      },
      {
        kind: 'behavior',
        term: 'Staggered entrance',
        value: '380ms, with a little overshoot · 45ms apart, nearest first',
        plain:
          'The actions grow out of the button one after another, the nearest first, so the eye travels up the list. They leave the other way round.',
      },
      {
        kind: 'behavior',
        term: 'Pressed state',
        value: 'the text color at 10% over the pill',
        plain: 'The tapped action darkens slightly under the finger, so the tap shows before the menu closes and the action runs.',
      },
    ],
  },
  {
    id: 'speed-dial-button',
    name: 'Floating action button',
    htmlTag: '<button aria-expanded="true">',
    variant: 'Open · round close button',
    summary:
      'The button the menu belongs to. Closed, it’s a rounded square with a +; open, it becomes a round close button in the primary color, under the actions it opened.',
    aliases: ['FAB', 'plus button', 'add button', 'floating button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Shape change',
        value: '56 × 56px · border-radius: 16px → 28px · 350ms',
        plain: 'The squarish button rounds into a circle as it opens, so it reads as a different button now: one that closes.',
      },
      {
        kind: 'appearance',
        term: 'Container color',
        value: {
          light: '#ffdbd1 → #8f4c38 · icon #723523 → #ffffff',
          dark: '#723523 → #ffb5a0 · icon #ffdbd1 → #561f0f',
        },
        plain:
          'From the primary container color to the primary color itself, the strongest color on the screen while the menu is open.',
      },
      {
        kind: 'appearance',
        term: 'Elevation level 3',
        value: 'box-shadow: 0 1px 3px rgb(0 0 0 / 0.3), 0 4px 8px 3px rgb(0 0 0 / 0.15)',
        plain: 'A shadow lifts it above whatever it floats over, so it stays visible on any list.',
      },
    ],
  },
  {
    id: 'speed-dial-icon',
    name: 'Plus that turns into a close icon',
    htmlTag: '<svg aria-hidden="true">',
    variant: '+ turned 45°',
    summary: 'The button’s icon. The + turns 45° into an ×, so the same mark says add, then close.',
    aliases: ['plus icon', 'x icon', 'close icon'],
    concepts: [
      {
        kind: 'behavior',
        term: 'rotate: 45deg',
        value: '350ms cubic-bezier(0.2, 0, 0, 1) · scale: 0.85',
        plain:
          'One shape turning, rather than one icon swapped for another, shows that the button changed its job, not that a new button appeared.',
      },
    ],
  },
];
