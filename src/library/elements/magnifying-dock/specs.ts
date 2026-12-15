import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Magnifying dock element, in the order they appear. `value` fields are the actual values from
 * MagnifyingDock.
 */
export const magnifyingDockSpecs: UiElementSpec[] = [
  {
    id: 'magnifying-dock',
    name: 'Magnifying dock',
    htmlTag: '<nav>',
    variant: 'Magnification · frosted shelf',
    summary:
      'A shelf of app icons along the bottom of the screen whose icons swell as the pointer passes over them, the one under the pointer most and its neighbors less, so the row reads like a lens sliding along it.',
    aliases: [
      'mac dock',
      'app dock',
      'fisheye menu',
      'icon bar that grows on hover',
      'the bar of app icons at the bottom',
      'launcher bar',
      'taskbar',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Magnification',
        value: '1.8× under the pointer · icons 32–42px at rest',
        plain:
          'The icon right under the pointer grows to almost twice its size, so the one you’re about to click is the biggest thing on the shelf.',
      },
      {
        kind: 'behavior',
        term: 'Falloff',
        value: 'cos² of the distance · 3 icons on each side',
        plain:
          'Neighbors grow less the further they are from the pointer, three icons out on each side, so the sizes form a smooth hill instead of one icon jumping.',
      },
      {
        kind: 'behavior',
        term: 'Anchored at the pointer',
        value: 'the spot under the pointer stays put',
        plain:
          'As the icons grow, the shelf widens outward on both sides of the pointer, so the icon you’re pointing at never slides away from under it.',
      },
      {
        kind: 'appearance',
        term: 'Dock material',
        value: {
          light: 'rgb(255 255 255 / 0.34) · blur(24px) saturate(180%)',
          dark: 'rgb(30 30 32 / 0.46) · blur(24px) saturate(180%)',
        },
        plain:
          'A translucent, frosted shelf with a hairline edge and a soft shadow; the wallpaper shows through it, blurred.',
      },
      {
        kind: 'behavior',
        term: 'Ease in and out',
        value: 'in 180ms · out 240ms',
        plain:
          'While the pointer is on the dock the sizes follow it exactly; coming onto the dock they swell in quickly, and leaving it they settle back a little slower.',
      },
    ],
    platforms: {
      web: { name: 'Dock', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      { element: 'command-palette', when: 'When there are more places to go than fit in a row: type to find one.' },
      {
        element: 'collapsible-sidebar',
        when: 'For an app’s own sections, with their names always in view rather than on hover.',
      },
    ],
  },
  {
    id: 'magnifying-dock-icon',
    name: 'App icon',
    htmlTag: '<button>',
    variant: 'Rounded square · bounces on launch',
    summary:
      'One app on the dock: its icon, which grows as the pointer comes near. A click opens the app, and the icon hops while it starts up.',
    aliases: ['dock icon', 'app shortcut', 'launcher icon'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Continuous corners',
        value: 'superellipse, n = 5',
        plain:
          'A rounded square whose curves ease into the straight edges instead of meeting them at a point, the shape every desktop app icon shares.',
      },
      {
        kind: 'behavior',
        term: 'Grows from its base',
        value: 'transform-origin: bottom · rises 10% of its growth',
        plain:
          'An icon grows upward from the shelf and lifts a little as it does, so the shelf’s edge stays where it is and the icons rise out of it.',
      },
      {
        kind: 'behavior',
        term: 'Launch bounce',
        value: '2 hops · 46% and 36% of its height · 440ms + 400ms',
        plain:
          'After a click the icon hops off the shelf like a ball while the app starts, so you know the click landed even before a window opens.',
      },
      {
        kind: 'behavior',
        term: 'Pressed',
        value: 'filter: brightness(0.62)',
        plain: 'While the button is down the icon darkens, the feedback that it’s being pressed.',
      },
    ],
  },
  {
    id: 'magnifying-dock-indicator',
    name: 'Running indicator',
    variant: 'Dot under the icon',
    summary: 'A small dot under the icon of every app that is open, so you can see at a glance what’s running.',
    aliases: ['running dot', 'open app dot', 'the little dot under the icon'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Indicator dot',
        value: { light: '4px · rgb(0 0 0 / 0.62)', dark: '4px · rgb(255 255 255 / 0.82)' },
        plain:
          'A tiny dot in the shelf’s bottom edge, centered under the icon; it keeps its size and place while the icon above it grows.',
      },
      {
        kind: 'behavior',
        term: 'Shows while open',
        value: 'fades in over 300ms',
        plain: 'It appears as soon as the app starts to launch and goes away when the app quits.',
      },
    ],
  },
  {
    id: 'magnifying-dock-separator',
    name: 'Separator',
    htmlTag: '<span role="separator">',
    variant: 'Before Trash',
    summary: 'A thin vertical line that sets the apps apart from Trash, at the end of the shelf.',
    aliases: ['dock divider', 'the line before the trash'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Hairline',
        value: {
          light: '1px · 80% of an icon’s height · rgb(0 0 0 / 0.16)',
          dark: '1px · 80% of an icon’s height · rgb(255 255 255 / 0.22)',
        },
        plain: 'A faint line with a little extra room on each side, so the two groups read apart.',
      },
      {
        kind: 'behavior',
        term: 'Moves with the icons',
        plain: 'It isn’t magnified itself, but rides along as the icons beside it grow and push it over.',
      },
    ],
  },
  {
    id: 'magnifying-dock-label',
    name: 'Name label',
    htmlTag: '<span role="tooltip">',
    variant: 'Over the icon under the pointer',
    summary:
      'The name of the app under the pointer, in a small rounded label just above its icon; it moves from icon to icon as the pointer glides along.',
    aliases: ['app name', 'hover label', 'name tooltip'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Tooltip with a point',
        value: {
          light: 'rgb(246 246 246 / 0.94) · 12px · radius 6px · 12 × 6px point',
          dark: 'rgb(48 48 50 / 0.94) · 12px · radius 6px · 12 × 6px point',
        },
        plain: 'A small pale (or dark) label with a point toward the icon, set 8px above the icon’s top as it grows.',
      },
      {
        kind: 'behavior',
        term: 'No delay',
        value: 'opacity in 120ms · hidden on click',
        plain:
          'Unlike most tooltips it shows right away, since the dock is all icons, and it switches as fast as the pointer moves; a click puts it away.',
      },
    ],
  },
];
