import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Radial menu element, in the order they appear. `value` fields are the actual values from RadialMenu.
 */
export const radialMenuSpecs: UiElementSpec[] = [
  {
    id: 'radial-menu',
    name: 'Radial menu',
    htmlTag: '<div role="menu">',
    variant: 'Press and hold · 4 items in an arc',
    summary:
      'A menu that opens around the finger or the pointer, with its items in a ring or an arc. You pick one by moving toward it and letting go, so the hand soon learns each direction and picking takes a flick.',
    aliases: [
      'pie menu',
      'marking menu',
      'weapon wheel',
      'circular menu',
      'long-press menu',
      'quick action wheel',
      'the buttons that fan out around your finger',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Press and hold',
        value: '520ms hold · opens where the finger is',
        plain:
          'A tap still opens the photo; holding opens the menu instead, right under the finger, so every item is the same short move away.',
      },
      {
        kind: 'behavior',
        term: 'Direction picks',
        value: 'items at −150°, −110°, −70° and −30° from the finger',
        plain:
          'Only the direction from the middle counts, not how far the finger goes, so a quick flick toward an item is enough and the hand learns where each one lives.',
      },
      {
        kind: 'appearance',
        term: 'Arc above the finger',
        value: '40° apart · 27% of the screen’s width from the finger, 62–84px',
        plain:
          'On a phone the items fan out above the finger so the hand doesn’t cover them. With a mouse, as in Blender, they can go all the way round.',
      },
      {
        kind: 'behavior',
        term: 'Release to choose',
        value: 'letting go on a lit item runs it · inside the ring, nothing',
        plain:
          'Letting go is the click. Letting go in the middle cancels, so a menu opened by mistake costs nothing.',
      },
    ],
    platforms: {
      ios: {
        name: 'Radial menu',
        api: 'Custom view; no built-in component. iOS’s own long-press menu is a list (SwiftUI .contextMenu)',
      },
      android: { name: 'Radial menu', api: 'Custom view; no built-in component' },
      web: { name: 'Radial menu', api: 'Custom component; no HTML element, shadcn/ui or Radix component' },
    },
    useInstead: [
      {
        element: 'context-menu',
        when: 'With a mouse, or for more than six choices: a list is quicker to read than a ring.',
      },
      {
        element: 'action-sheet',
        when: 'When people won’t know to press and hold, or the choices need words: a sheet of labeled buttons.',
      },
      { element: 'swipe-actions', when: 'For one or two actions on the rows of a list.' },
      { element: 'speed-dial', when: 'For a few ways to create something, from a button that’s always in view.' },
    ],
  },
  {
    id: 'radial-menu-target',
    name: 'Pressed photo',
    htmlTag: '<a>',
    variant: 'Lifted over the scrim',
    summary:
      'The photo the menu acts on. It sinks a little under the finger, then rises above the scrim with a shadow as the menu opens, so it’s clear what Save or Share will apply to.',
    aliases: ['long-pressed item', 'selected photo', 'the photo that pops out'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Lift',
        value: 'scale: 1.04 · box-shadow: 0 14px 30px rgb(0 0 0 / 0.24)',
        plain: 'Slightly larger and casting a shadow, the photo reads as picked up and held above everything else.',
      },
      {
        kind: 'behavior',
        term: 'Press feedback',
        value: 'scale: 0.96 while held · 220ms',
        plain: 'The photo gives a little under the finger at once, before the menu opens, so the press feels registered.',
      },
    ],
  },
  {
    id: 'radial-menu-center',
    name: 'Center and direction',
    htmlTag: '<svg aria-hidden="true">',
    variant: 'Hold ring · pointer toward Save',
    summary:
      'The ring under the finger. It fills while the finger holds, then a mark on it turns toward wherever the finger goes. Inside the ring, nothing is picked.',
    aliases: ['hub', 'dead zone', 'direction indicator'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Hold progress',
        value: 'stroke-dashoffset: 100 → 0 over 520ms',
        plain: 'The ring filling up shows the hold is being counted, so people learn to wait for it, and a tap never opens the menu.',
      },
      {
        kind: 'behavior',
        term: 'Dead zone',
        value: '48px ring around the press point',
        plain: 'Small wobbles of the finger stay inside the ring and pick nothing. Past it, only the direction matters.',
      },
      {
        kind: 'appearance',
        term: 'Pointer',
        value: 'white 5px arc, 50° long · rotate: −70° · 450ms',
        plain:
          'A mark on the ring points where the finger went, the way Blender’s pie menus show it, so the choice is visible before letting go.',
      },
    ],
  },
  {
    id: 'radial-menu-item',
    name: 'Menu item',
    htmlTag: '<button role="menuitem">',
    variant: 'Round · icon only',
    summary:
      'One action, as a round button on the arc: Hide, Share, Save or Similar. The icon has to say what it does on its own, since the name only shows on the lit item.',
    aliases: ['action button', 'pie slice', 'menu option'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Round button',
        value: {
          light: '40–52px · #ffffff · box-shadow: 0 2px 10px rgb(0 0 0 / 0.16)',
          dark: '40–52px · #2e2e2e · box-shadow: 0 2px 10px rgb(0 0 0 / 0.16)',
        },
        plain: 'White circles with a soft shadow stand out on the faded screen, each a big enough target for a thumb.',
      },
      {
        kind: 'behavior',
        term: 'Staggered fan-out',
        value: '420ms cubic-bezier(0.34, 1.45, 0.64, 1) · 45ms apart, left to right',
        plain:
          'The items spring out from under the finger one after another, overshooting a little, which shows where they came from and leads the eye along the arc.',
      },
    ],
  },
  {
    id: 'radial-menu-label',
    name: 'Item name',
    htmlTag: '<span>',
    variant: 'On the lit item only',
    summary:
      'The lit item’s name, just above it. One name at a time keeps the arc clean and confirms the choice before the finger lets go.',
    aliases: ['action name', 'caption', 'tooltip'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Bold name',
        value: '16px · 700 · 9px above the item',
        plain: 'Large and bold, so it reads at a glance over the faded screen while the finger is busy.',
      },
      {
        kind: 'behavior',
        term: 'Appears on highlight',
        value: 'fades in over 140ms, rising 4px',
        plain: 'The name changes the moment the finger points somewhere else, so it always says what letting go will do.',
      },
    ],
  },
  {
    id: 'radial-menu-highlight',
    name: 'Lit item',
    htmlTag: '<button role="menuitem">',
    variant: 'Save · ink-colored',
    summary:
      'The item the finger points toward. It turns ink-colored and grows a little, and letting go now runs it: here, Save.',
    aliases: ['selected option', 'active slice', 'the black button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Ink fill',
        value: {
          light: 'background: #111111 · icon #ffffff',
          dark: 'background: #f2f2f2 · icon #121212',
        },
        plain: 'The lit item swaps to the app’s ink color, the strongest contrast on the screen, so there’s no doubt which one is picked.',
      },
      {
        kind: 'appearance',
        term: 'transform: scale(1.16)',
        value: '160ms ease',
        plain: 'Growing a little makes the lit item come forward without moving it off its place on the arc.',
      },
    ],
  },
  {
    id: 'radial-menu-scrim',
    name: 'Scrim',
    htmlTag: '<div aria-hidden="true">',
    variant: 'Washes the screen out',
    summary:
      'A wash over the rest of the screen while the menu is open, so only the photo and the menu stand out. It fades away as the finger lets go.',
    aliases: ['dimmer', 'faded background', 'backdrop'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Wash',
        value: { light: 'rgb(255 255 255 / 0.88)', dark: 'rgb(18 18 18 / 0.82)' },
        plain:
          'The screen fades toward its own background color rather than to black, so the photos behind turn quiet instead of muddy.',
      },
      {
        kind: 'behavior',
        term: 'Fades with the menu',
        value: '200ms in · 240ms out',
        plain: 'It comes and goes with the menu, so the screen is back the moment the choice is made.',
      },
    ],
  },
];
