import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Notification stack element, in the order they appear. `value` fields are the actual values from
 * NotificationStack.
 */
export const notificationStackSpecs: UiElementSpec[] = [
  {
    id: 'notification-stack',
    name: 'Notification stack',
    htmlTag: '<ul>',
    variant: 'Lock Screen · grouped',
    summary:
      'Notifications at the bottom of the Lock Screen, grouped by app or by conversation. Each group shows its newest notification with the older ones tucked behind it; a tap opens a group into a list, and a swipe clears one.',
    aliases: [
      'grouped notifications',
      'lock screen notifications',
      'stacked alerts',
      'notifications piling up',
      'collapsed notifications',
      'messages on the lock screen',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Grouped by app or thread',
        value: 'newest in front · each older one 8px lower at scale(0.94)',
        plain:
          'Notifications from the same app, or the same conversation, collect into one group, so a busy chat takes one place on the screen instead of filling it.',
      },
      {
        kind: 'behavior',
        term: 'Tap to expand',
        value: 'rows 6px apart · 480ms cubic-bezier(0.32, 0.72, 0, 1)',
        plain: 'A tap on a group spreads it into a list, newest at the top, under a header with the app’s name.',
      },
      {
        kind: 'appearance',
        term: 'Bottom of the Lock Screen',
        value: 'the list grows upward from above the flashlight and camera buttons',
        plain:
          'New notifications come in at the bottom, within reach of a thumb, and leave the clock and the wallpaper clear.',
      },
    ],
    platforms: {
      ios: { name: 'Notification groups', api: 'UserNotifications UNNotificationContent threadIdentifier' },
      android: { name: 'Notification groups', api: 'NotificationCompat.Builder setGroup with setGroupSummary' },
    },
    useInstead: [
      { element: 'toast-stack', when: 'Inside an app, for short messages about what the person just did.' },
      { element: 'dynamic-island', when: 'For one thing in progress, like a ride or a timer, that updates until it ends.' },
      { element: 'badge', when: 'To show only how many new things are waiting, on an app’s icon or a tab.' },
    ],
  },
  {
    id: 'notification-stack-header',
    name: 'Group header',
    htmlTag: '<header>',
    variant: 'Show Less and Clear',
    summary:
      'Over an open group: the app’s name, a Show Less button that stacks the group again, and an × that clears the whole group.',
    aliases: ['show less button', 'clear all notifications', 'app name above notifications'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Show Less',
        value: '28px capsule · 13px semibold · chevron up · frosted',
        plain: 'Folds the open group back into its stack, so the list gets short again.',
      },
      {
        kind: 'behavior',
        term: 'Clear the group',
        value: '28px circle with an ×',
        plain: 'Clears every notification in the group at once; a swipe on one clears only that one.',
      },
    ],
  },
  {
    id: 'notification-stack-notification',
    name: 'Notification',
    htmlTag: '<li>',
    variant: 'Message with the sender’s photo',
    summary:
      'One notification: a frosted platter with an icon, a bold title, when it came, and the message. A message from a person shows their photo, with the app’s icon on its corner.',
    aliases: ['notification banner', 'push alert', 'text preview on the lock screen'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Frosted platter',
        value: {
          light: 'background: rgb(246 246 246 / 0.78) · backdrop-filter: blur(24px) saturate(180%) · border-radius: 20px',
          dark: 'background: rgb(30 30 32 / 0.66) · backdrop-filter: blur(24px) saturate(180%) · border-radius: 20px',
        },
        plain: 'The wallpaper shows through, blurred, so the notifications sit on the Lock Screen without hiding it.',
      },
      {
        kind: 'appearance',
        term: 'Communication notification',
        value: 'sender’s photo 34px · app icon 16px on its corner',
        plain:
          'A message from a person leads with their face, which is what people look for first; the small icon says which app it came through.',
      },
      {
        kind: 'behavior',
        term: 'Grows in',
        value: 'opacity 0 → 1 · scale(0.92) → 1 · 300ms',
        plain: 'A new notification fades and grows in at its place, and the list makes room for it from the bottom up.',
      },
    ],
  },
  {
    id: 'notification-stack-actions',
    name: 'Swipe actions',
    htmlTag: '<div>',
    variant: 'Options and Clear',
    summary:
      'The buttons a swipe to the left uncovers beside a notification: Options, to mute the app or the conversation for a while, and Clear. Swiping all the way clears it at once.',
    aliases: ['swipe to clear', 'dismiss a notification', 'notification options'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Swipe to reveal',
        value: 'the notification moves 160px left · two 72px buttons, 8px apart',
        plain: 'A short swipe stops with the buttons showing, so people can choose; nothing is cleared yet.',
      },
      {
        kind: 'behavior',
        term: 'Full swipe',
        value: 'slides off in 340ms · the rest close up in 480ms',
        plain: 'Carrying the swipe on past the buttons clears the notification without a tap.',
      },
    ],
  },
  {
    id: 'notification-stack-stacked',
    name: 'Stacked notifications',
    htmlTag: '<li>',
    variant: 'Peeking edges',
    summary:
      'A group’s older notifications, tucked behind the newest. Only their bottom edges show, each a little narrower than the one in front, which says there’s more without taking up room.',
    aliases: ['notifications behind each other', 'more notifications', 'pile of alerts'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Peek',
        value: '8px of each one shows · scale(0.94) · its content hidden',
        plain: 'The edges are enough to count what’s waiting; the content stays hidden until the group opens.',
      },
    ],
  },
];
