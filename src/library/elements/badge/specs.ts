import type { UiElementSpec } from '../../../catalog';

/** Parts of the Badge element, in the order they appear. `value` fields are the actual values from Badge. */
export const badgeSpecs: UiElementSpec[] = [
  {
    id: 'badge',
    name: 'Badge',
    htmlTag: '<span>',
    variant: 'Count · on a tab icon',
    summary:
      'A small red count on the corner of an icon: how many new things are waiting behind it. It goes away once they’ve been seen.',
    aliases: [
      'notification count',
      'unread count',
      'red number',
      'counter bubble',
      'notification bubble',
      'number on the icon',
      'the red circle with a number',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'System red',
        value: {
          light: 'background: #ff3b30 · color: #ffffff · 12px semibold',
          dark: 'background: #ff453a · color: #ffffff · 12px semibold',
        },
        plain:
          'The only red on the screen, so it’s found at a glance. Kept for things waiting on the person, it keeps its pull.',
      },
      {
        kind: 'appearance',
        term: 'Circle that stretches',
        value: 'height: 18px · min-width: 18px · padding: 0 5px · border-radius: 9px',
        plain:
          'One digit makes a circle; more digits stretch it sideways into a pill, never taller. It grows to the right, away from the icon.',
      },
      {
        kind: 'appearance',
        term: 'On the icon’s corner',
        value: 'top: −5px · left: 13px of the 24px icon',
        plain: 'It overlaps the icon’s top right corner, so it clearly belongs to that tab without hiding what it is.',
      },
      {
        kind: 'behavior',
        term: 'Stops at 99+',
        value: '“99+” from 100 on',
        plain: 'Past 99 the exact number stops mattering and stops fitting, so it shows 99+ instead.',
      },
      {
        kind: 'behavior',
        term: 'Bounce on change',
        value: 'scale 1 → 1.24 → 0.95 → 1 in 420ms; from 0 when it first appears',
        plain: 'Each new number gives a small bounce, enough to catch the eye without making the bar jump about.',
      },
      {
        kind: 'behavior',
        term: 'Clears when seen',
        value: 'gone once the chats are opened',
        plain:
          'Opening what it counts takes it away. A badge that never clears soon gets ignored. The same count can sit on the app’s icon on the Home Screen.',
      },
    ],
    platforms: {
      ios: { name: 'Badge', api: 'SwiftUI .badge(_:) · UIKit UITabBarItem.badgeValue' },
      android: { name: 'Badge', api: 'Jetpack Compose Material 3 BadgedBox with Badge' },
      web: { name: 'Badge', api: 'shadcn/ui Badge' },
    },
    useInstead: [
      {
        element: 'toast-stack',
        when: 'When something new needs a sentence, not just a number: a toast says what happened, then goes.',
      },
      { element: 'inline-alert', when: 'When people must read it before they go on, like a failed payment.' },
      {
        element: 'coach-marks',
        when: 'To explain a new feature, with a word on what it does, rather than mark it with a label alone.',
      },
    ],
  },
  {
    id: 'badge-label',
    name: 'Label badge',
    htmlTag: '<span>',
    variant: '“New” · accent tint',
    summary:
      'A short word next to an item, here marking a feature that’s just arrived. It describes the item rather than counting anything.',
    aliases: ['new tag', 'tag', 'pill', 'status label', 'chip'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Tinted pill',
        value: {
          light: 'background: rgb(11 122 117 / 0.12) · color: #0b7a75 · 11px semibold · height: 18px',
          dark: 'background: rgb(60 194 182 / 0.18) · color: #3cc2b6 · 11px semibold · height: 18px',
        },
        plain:
          'The app’s accent on a pale tint of it, not red: it invites a look instead of asking for action.',
      },
      {
        kind: 'behavior',
        term: 'Comes off',
        value: 'once opened, or after a few weeks',
        plain: 'It goes once people have tried the feature, or after a while, so “New” stays true.',
      },
    ],
  },
  {
    id: 'badge-tab-bar',
    name: 'Tab bar',
    htmlTag: '<nav>',
    variant: 'iOS 26 · floating glass',
    summary:
      'The app’s main sections, always at the bottom. Badges live on its icons, so people see where something new is waiting from any tab.',
    aliases: ['bottom navigation', 'bottom tabs', 'the icons at the bottom'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Glass capsule',
        value: {
          light: 'height: 54px · border-radius: 27px · background: rgb(255 255 255 / 0.72) · blur(16px) saturate(180%)',
          dark: 'height: 54px · border-radius: 27px · background: rgb(44 44 46 / 0.72) · blur(16px) saturate(180%)',
        },
        plain: 'A see-through bar floating over the screen, blurring the list that runs on under it.',
      },
      {
        kind: 'appearance',
        term: 'Open tab',
        value: {
          light: 'color: #0b7a75 · background: rgb(118 118 128 / 0.12)',
          dark: 'color: #3cc2b6 · background: rgb(118 118 128 / 0.24)',
        },
        plain: 'The tab on screen is in the accent on a gray lozenge; the others stay in the text color.',
      },
    ],
  },
  {
    id: 'badge-dot',
    name: 'Dot badge',
    htmlTag: '<span>',
    variant: 'No number',
    summary:
      'Just a red dot: something new is there, but how much doesn’t matter, like new posts in a feed.',
    aliases: ['red dot', 'notification dot', 'unread dot'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Small red dot',
        value: { light: '10px circle · #ff3b30', dark: '10px circle · #ff453a' },
        plain: 'Smaller than a count and without figures, so it nudges rather than nags.',
      },
      {
        kind: 'behavior',
        term: 'Pops in',
        value: 'scale 0 → 1 in 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        plain:
          'It grows from nothing with a slight overshoot, so its arrival is noticed even out of the corner of the eye.',
      },
    ],
  },
];
