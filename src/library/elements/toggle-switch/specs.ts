import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Toggle switch element, in the order they appear. `value` fields are the actual values from
 * ToggleSwitch.
 */
export const toggleSwitchSpecs: UiElementSpec[] = [
  {
    id: 'toggle-switch',
    name: 'Toggle switch',
    htmlTag: '<button role="switch" aria-checked="true">',
    variant: 'iOS · Reminders, turned on',
    summary:
      'A small sliding control that turns one setting on or off the moment it’s tapped, with no Save button. The knob on the right over a green track means on; on the left over gray, off.',
    aliases: [
      'toggle',
      'on off button',
      'on/off switch',
      'toggle button',
      'switch button',
      'slide toggle',
      'the green switch',
      'iOS switch',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Track',
        value: {
          light: 'on #34c759 · off rgb(120 120 128 / 0.16)',
          dark: 'on #30d158 · off rgb(120 120 128 / 0.32)',
        },
        plain:
          'The pill itself: green while the setting is on, a light gray while it’s off, so the state shows at a glance down the list.',
      },
      {
        kind: 'appearance',
        term: 'Size',
        value: '51 × 31px · border-radius: 15.5px',
        plain: 'The same thumb-sized pill in every row, lined up along the right edge.',
      },
      {
        kind: 'behavior',
        term: 'Takes effect at once',
        value: 'no Save button',
        plain:
          'Tapping it changes the setting right away. That’s why switches belong in settings, and checkboxes in forms that are sent with a button.',
      },
      {
        kind: 'behavior',
        term: 'Color fade',
        value: 'background-color 250ms',
        plain: 'The track’s color crossfades while the knob slides, instead of jumping.',
      },
      {
        kind: 'behavior',
        term: 'role="switch"',
        value: 'aria-checked="true" · "false"',
        plain: 'Screen readers announce it as a switch that’s on or off, rather than a box that’s checked.',
      },
    ],
    platforms: {
      ios: { name: 'Toggle', api: 'SwiftUI Toggle, or UIKit UISwitch' },
      android: { name: 'Switch', api: 'Jetpack Compose Material 3 Switch' },
      web: { name: 'Switch', api: 'HTML <input type="checkbox" role="switch"> · shadcn/ui Switch (Radix)' },
    },
    useInstead: [
      {
        element: 'indeterminate-checkbox',
        when: 'In a form that’s saved with a button, or to pick several items from a list: a checkbox waits for Save.',
      },
      {
        element: 'segmented-control',
        when: 'For a choice between named options that aren’t on and off, like Day and Week.',
      },
      {
        element: 'follow-button',
        when: 'When on and off is something done to someone, like following an account, rather than a setting.',
      },
    ],
  },
  {
    id: 'toggle-switch-row',
    name: 'Settings row',
    htmlTag: '<li>',
    variant: 'Label left · switch right · 44px',
    summary:
      'One setting on one line: what it does on the left, its switch on the right, in a rounded group with the settings that belong with it.',
    aliases: ['setting', 'preference row', 'list item', 'the line with the switch'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Grouped list',
        value: {
          light: 'background: #ffffff on #f2f2f7 · border-radius: 10px',
          dark: 'background: #1c1c1e on #000000 · border-radius: 10px',
        },
        plain: 'Rows sit in white rounded groups on a gray page, as in Settings, so settings that belong together read as one block.',
      },
      {
        kind: 'appearance',
        term: 'Row height',
        value: '44px · 17px label',
        plain: 'Tall enough for a fingertip. A hairline separates the rows and stops short of the left edge.',
      },
      {
        kind: 'behavior',
        term: 'What a tap hits',
        plain:
          'On iOS only the switch itself responds. On Android and the web the whole row usually flips it too, which gives a bigger target.',
      },
    ],
  },
  {
    id: 'toggle-switch-thumb',
    name: 'Thumb',
    htmlTag: '<span>',
    variant: '27px knob · slides 20px',
    summary: 'The white knob that slides from one end of the track to the other. Its side tells the state: right is on.',
    aliases: ['knob', 'handle', 'the white circle', 'toggle dot'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Raised knob',
        value: '27px · #ffffff · box-shadow: 0 3px 8px rgb(0 0 0 / 0.15), 0 3px 1px rgb(0 0 0 / 0.06)',
        plain: 'A white circle with a soft shadow, as if it sat on top of the track.',
      },
      {
        kind: 'behavior',
        term: 'Stretches under the finger',
        value: 'width: 27px → 33px while pressed',
        plain:
          'While the finger is down, the knob widens toward the side it’s about to go to, as if squeezed; when the finger lifts, it slides over.',
      },
      {
        kind: 'behavior',
        term: 'Slides over',
        value: 'translateX(20px) · 300ms cubic-bezier(0.32, 0.72, 0, 1)',
        plain: 'A quick glide that slows into place. The knob can also be dragged across and let go.',
      },
    ],
  },
  {
    id: 'toggle-switch-dependent',
    name: 'Dependent setting',
    htmlTag: '<li aria-disabled="true">',
    variant: 'Time · gray while Reminders is off',
    summary:
      'A setting that only means something while the switch above it is on: grayed out and out of reach while it’s off, ready the moment it’s on.',
    aliases: ['disabled row', 'grayed out option', 'child setting', 'sub-setting'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Grayed out',
        value: { light: 'color: rgb(60 60 67 / 0.3)', dark: 'color: rgb(235 235 245 / 0.3)' },
        plain:
          'Its label and value fade to a light gray while it can’t be used, but stay in place, so people see what turning the switch on will offer.',
      },
      {
        kind: 'behavior',
        term: 'Follows its switch',
        value: 'color 200ms',
        plain: 'It comes alive as soon as the switch above it is on, and goes gray again when it’s turned off.',
      },
      {
        kind: 'appearance',
        term: 'Compact time picker',
        value: {
          light: 'background: rgb(118 118 128 / 0.12) · border-radius: 6px',
          dark: 'background: rgb(118 118 128 / 0.24) · border-radius: 6px',
        },
        plain: 'The time sits in a gray rounded button, as iOS shows it in settings; a tap opens the wheels to change it.',
      },
    ],
  },
];
