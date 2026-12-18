import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Segmented control element, in the order they appear. `value` fields are the actual values from
 * SegmentedControl.
 */
export const segmentedControlSpecs: UiElementSpec[] = [
  {
    id: 'segmented-control',
    name: 'Segmented control',
    htmlTag: '<div role="radiogroup">',
    variant: 'Four segments · iOS 26 capsule',
    summary:
      'A row of two to five options joined in one track, exactly one of them picked. Picking another changes what’s right below it at once: here, the range the chart shows.',
    aliases: [
      'toggle buttons',
      'button group',
      'tabs',
      'pill switcher',
      'range picker',
      'day week month toggle',
      'the pill with options in it',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Capsule track',
        value: {
          light: 'height: 32px · border-radius: 16px · background: rgb(118 118 128 / 0.12)',
          dark: 'height: 32px · border-radius: 16px · background: rgb(118 118 128 / 0.24)',
        },
        plain:
          'One rounded gray track holds every option, so they read as a single set of choices of which only one can be on.',
      },
      {
        kind: 'appearance',
        term: 'Equal segments',
        value: 'width: calc((100% − 4px) / 4) · 13px labels',
        plain:
          'Every option gets the same width whatever its label, so the control looks calm and each one is as easy to hit.',
      },
      {
        kind: 'behavior',
        term: 'Single choice',
        value: 'one always picked · role="radio" · arrow keys',
        plain:
          'Like radio buttons in a row: one is always picked, and picking another unpicks it. On a keyboard, the arrow keys move between them.',
      },
      {
        kind: 'behavior',
        term: 'Applies at once',
        value: 'no Apply button',
        plain: 'What’s below changes the moment a segment is tapped; there’s nothing to confirm or save.',
      },
      {
        kind: 'behavior',
        term: 'Two to five options',
        value: '2–5 segments',
        plain:
          'More than five won’t fit with readable labels on a phone. A longer list of choices belongs in a menu or a picker.',
      },
    ],
    platforms: {
      ios: {
        name: 'Segmented control',
        api: 'SwiftUI Picker with .pickerStyle(.segmented) · UIKit UISegmentedControl',
      },
      android: {
        name: 'Segmented button',
        api: 'Jetpack Compose Material 3 SingleChoiceSegmentedButtonRow with SegmentedButton',
      },
      web: { name: 'Segmented control', api: 'shadcn/ui Toggle Group with type="single" · shadcn/ui Tabs' },
    },
    useInstead: [
      {
        element: 'animated-tabs',
        when: 'For whole sections of a page, each with its own address, rather than one view shown different ways.',
      },
      { element: 'toggle-switch', when: 'For a single setting that’s either on or off.' },
      { element: 'selectable-cards', when: 'When each option needs a description or a price, like choosing a plan.' },
    ],
  },
  {
    id: 'segmented-control-thumb',
    name: 'Selected segment',
    htmlTag: '<span>',
    variant: 'Week · raised capsule',
    summary:
      'The raised capsule behind the picked option. When the choice changes it slides over to the new segment, so the eye follows it there.',
    aliases: ['thumb', 'selection pill', 'sliding highlight', 'the white pill that moves'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Raised capsule',
        value: {
          light: 'background: #ffffff · box-shadow: 0 3px 8px rgb(0 0 0 / 0.12)',
          dark: 'background: #636366 · box-shadow: 0 3px 8px rgb(0 0 0 / 0.12)',
        },
        plain:
          'A lighter capsule with a soft shadow, sitting up out of the gray track, so the picked option stands out without a color of its own.',
      },
      {
        kind: 'behavior',
        term: 'Slide with a spring',
        value: 'translate · 420ms cubic-bezier(0.3, 1.15, 0.5, 1)',
        plain:
          'It travels to the new segment and settles with a slight overshoot, as iOS controls do, instead of blinking from one place to another.',
      },
      {
        kind: 'appearance',
        term: 'Bolder label',
        value: 'font-weight: 500 → 600',
        plain:
          'The picked option’s word turns semibold as well, so the choice still reads where the capsule is hard to see.',
      },
    ],
  },
  {
    id: 'segmented-control-segment',
    name: 'Segment',
    htmlTag: '<button role="radio" aria-checked="false">',
    variant: 'Day · not picked',
    summary:
      'One of the options. A tap picks it; while the finger is down its label dims, the sign that the tap landed.',
    aliases: ['option', 'choice', 'segment button', 'one of the pills'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Pressed state',
        value: 'opacity: 0.4 while pressed',
        plain: 'The label fades under the finger and the capsule moves over when it lifts.',
      },
      {
        kind: 'appearance',
        term: 'Short labels',
        value: '13px · one word, a number or an icon',
        plain: 'A label has to fit its equal share of the track, so it’s a word or a symbol, never a sentence.',
      },
      {
        kind: 'behavior',
        term: 'Whole segment answers',
        value: 'the full segment, not just its word',
        plain: 'A tap anywhere in the segment picks it, so it’s easy to hit with a thumb.',
      },
    ],
  },
  {
    id: 'segmented-control-content',
    name: 'Filtered view',
    htmlTag: '<div>',
    variant: 'Average · seven days of steps',
    summary:
      'The figure and the chart the control drives. The screen stays where it is and only the range changes: a day in hours, a week or a month in days.',
    aliases: ['chart', 'results', 'what changes when I tap', 'the data underneath'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Fade and grow',
        value: 'opacity 120ms out, 200ms in · bars scaleY from 0 in 450ms, 12ms apart',
        plain:
          'The old chart fades out quickly, then the new one fades in with its bars growing up from the baseline one after another.',
      },
      {
        kind: 'behavior',
        term: 'Same screen, new range',
        value: 'no navigation',
        plain:
          'Unlike tabs that lead to other pages, nothing else moves: the title, the scroll position and the back button stay as they are.',
      },
      {
        kind: 'appearance',
        term: 'Summary figure',
        value: {
          light: 'AVERAGE 11px · 26px semibold · rgb(60 60 67 / 0.6) for the rest',
          dark: 'AVERAGE 11px · 26px semibold · rgb(235 235 245 / 0.6) for the rest',
        },
        plain:
          'What the figure is (the day’s total, or the average day), the figure itself and the dates it covers, all changing with the range.',
      },
      {
        kind: 'appearance',
        term: 'Bars',
        value: { light: '#5856d6 · 2px top corners', dark: '#5e5ce6 · 2px top corners' },
        plain: 'One bar per hour or per day in the system indigo, the one color on the screen, against gray gridlines.',
      },
    ],
  },
];
