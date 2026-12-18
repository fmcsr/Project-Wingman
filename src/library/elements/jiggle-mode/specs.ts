import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Jiggle mode element, in the order they appear. `value` fields are the actual values from JiggleMode.
 */
export const jiggleModeSpecs: UiElementSpec[] = [
  {
    id: 'jiggle-mode',
    name: 'Jiggle mode',
    htmlTag: '<ul>',
    variant: 'Home Screen edit mode',
    summary:
      'An edit mode for a grid of icons: after a long press every icon starts to jiggle and shows a badge to remove it, so it’s clear they can now be moved. Icons can be dragged to new places while the others make room, and Done ends it.',
    aliases: [
      'wiggle mode',
      'edit mode',
      'shaking app icons',
      'rearrange apps',
      'move icons on the home screen',
      'icons wobble',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Long press to start',
        value: 'press and hold 0.7s · the icon darkens, then lifts',
        plain: 'Edit mode starts only from a long press, so a quick tap still opens the app.',
      },
      {
        kind: 'behavior',
        term: 'Jiggle',
        value: 'rotate ±1.8deg · 260ms a swing · each icon out of step',
        plain: 'The rocking says the icons have come loose: they can be moved or removed until you’re done.',
      },
      {
        kind: 'behavior',
        term: 'Make room',
        value: 'the icons between slide one place along · 420ms, after 420ms',
        plain:
          'While an icon is dragged, the ones between its old and new place move along, so the grid always shows where it will land.',
      },
      {
        kind: 'behavior',
        term: 'Done',
        value: 'icons stop · badges shrink away in 260ms',
        plain: 'A tap on Done stills every icon and keeps the new arrangement.',
      },
    ],
    platforms: {
      ios: { name: 'Home Screen edit mode', api: 'Custom view; no built-in component (UIKit UICollectionView interactive movement)' },
      android: { name: 'Home screen edit mode', api: 'Custom view; no built-in component' },
    },
    useInstead: [
      {
        element: 'drag-and-drop',
        when: 'To move one item at a time in a list or a board, without a separate mode for editing.',
      },
      { element: 'swipe-actions', when: 'To remove items from a list one by one with a swipe.' },
      { element: 'context-menu', when: 'For a few actions on one item at a time, such as Remove or Share.' },
    ],
  },
  {
    id: 'jiggle-mode-controls',
    name: 'Edit and Done',
    htmlTag: '<button>',
    variant: 'Glass pills',
    summary:
      'Two buttons that take the status bar’s place while editing: Edit, for adding widgets and editing pages, and Done, which ends edit mode.',
    aliases: ['finish editing button', 'exit edit mode', 'add widget button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'In the status bar’s place',
        value: '32pt pills · 15pt semibold · 16pt from the screen’s sides',
        plain: 'The time and battery give way, so the way out of edit mode sits where the eye starts.',
      },
      {
        kind: 'appearance',
        term: 'Glass',
        value: {
          light: 'background: rgb(255 255 255 / 0.72) · backdrop-filter: blur(16px) saturate(180%)',
          dark: 'background: rgb(44 44 46 / 0.72) · backdrop-filter: blur(16px) saturate(180%)',
        },
        plain: 'A translucent pill that blurs the wallpaper behind it, so the text reads on any photo.',
      },
    ],
  },
  {
    id: 'jiggle-mode-icon',
    name: 'App icon',
    htmlTag: '<li>',
    variant: 'Jiggling',
    summary:
      'An app on the Home Screen, its icon with its name under it. In edit mode it rocks back and forth with the others, a sign that it can be moved.',
    aliases: ['app tile', 'home screen icon', 'shortcut on the phone'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Icon grid',
        value: '62pt icons · four to a row · columns 95⅓pt apart, rows 100pt',
        plain: 'A fixed grid, filled from the top left, so every app has a place and an empty place shows at the end.',
      },
      {
        kind: 'behavior',
        term: 'Out of step',
        value: 'animation-delay: −47ms per icon · every other one turning the other way',
        plain: 'No two neighbors swing together, which makes it look like loose icons rather than one shaking picture.',
      },
    ],
  },
  {
    id: 'jiggle-mode-badge',
    name: 'Remove badge',
    htmlTag: '<button>',
    variant: 'Minus',
    summary:
      'A small minus on each icon’s top-left corner in edit mode. A tap on it asks whether to remove the app from the Home Screen or delete it.',
    aliases: ['minus on the icon', 'delete an app', 'remove icon'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Minus badge',
        value: {
          light: '22pt circle · background: rgb(229 229 234 / 0.94) · black minus',
          dark: '22pt circle · background: rgb(72 72 74 / 0.94) · white minus',
        },
        plain: 'A gray disc over the corner, out of the way of the icon but easy to hit.',
      },
      {
        kind: 'behavior',
        term: 'Pops in',
        value: 'scale(0.4) → 1 · 260ms cubic-bezier(0.32, 0.72, 0, 1)',
        plain: 'The badges appear with the jiggle, and only then, so nothing gets removed by accident.',
      },
    ],
  },
  {
    id: 'jiggle-mode-dragged',
    name: 'Dragged icon',
    htmlTag: '<li>',
    variant: 'Lifted',
    summary:
      'The icon under the finger: lifted a little bigger, without its name or badge, it follows the finger while the others move along to open a place for it.',
    aliases: ['icon being moved', 'picked up app', 'drag an app'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Lift',
        value: 'scale(1.12) · stops jiggling · name and badge hidden',
        plain: 'The held icon stands out from the rest, so it’s clear which one is moving.',
      },
      {
        kind: 'behavior',
        term: 'Follows the finger',
        value: '900ms cubic-bezier(0.45, 0, 0.25, 1) to its new place',
        plain: 'It stays under the finger the whole way and drops into the place that opened for it.',
      },
    ],
  },
  {
    id: 'jiggle-mode-pages',
    name: 'Page dots',
    htmlTag: '<button>',
    variant: 'In place of Search',
    summary:
      'In edit mode the search pill above the dock shows a dot for each Home Screen page; a tap on it shows all the pages, to hide or reorder them.',
    aliases: ['which home screen page', 'home screen pages', 'dots above the dock'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Page dots',
        value: '7pt dots, 8pt apart · this page white, the others at 45%',
        plain: 'How many pages there are, and which one is showing.',
      },
    ],
  },
];
