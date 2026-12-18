import type { UiElementSpec } from '../../../catalog';

/** Parts of the Tooltip element, in the order they appear. `value` fields are the actual values from Tooltip. */
export const tooltipSpecs: UiElementSpec[] = [
  {
    id: 'tooltip',
    name: 'Tooltip',
    htmlTag: '<div role="tooltip">',
    variant: 'Dark · with its shortcut · above the button',
    summary:
      'A small dark label that names a button once the pointer rests on it, here with the key that does the same. It explains an icon without putting words on screen, and there’s never anything in it to click.',
    aliases: [
      'hover text',
      'hint',
      'info bubble',
      'mouseover label',
      'alt text',
      'help tag',
      'the little black box on hover',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Dark label',
        value: {
          light: 'background: #1e1e1e · 11.5px white · height 24px · border-radius: 5px',
          dark: 'background: #474747 · 11.5px white · height 24px · border-radius: 5px',
        },
        plain:
          'Small and tight, light text on a dark ground in both themes, so it reads over anything and is clearly not part of the page. In dark mode it’s a step lighter than the toolbar.',
      },
      {
        kind: 'behavior',
        term: 'Show delay',
        value: '600ms of rest, then fade + scale from 0.96 in 150ms',
        plain:
          'It waits until the pointer has rested on the button for a moment, so moving across the toolbar on the way somewhere else doesn’t set off a string of labels.',
      },
      {
        kind: 'behavior',
        term: 'Skip delay',
        value: 'the next tooltip at once, no transition',
        plain:
          'Once one tooltip is showing, moving on to the next button shows its tooltip straight away, so people can read along the toolbar without waiting at each tool.',
      },
      {
        kind: 'appearance',
        term: 'Placement',
        value: 'above · 8px from the toolbar · centered on the button',
        plain:
          'It sits just above the button it names, clear of the pointer, and flips below the button when there’s no room above.',
      },
      {
        kind: 'appearance',
        term: 'Arrow',
        value: '5px triangle · on the button’s middle',
        plain: 'A small point under the label aims at the button it belongs to.',
      },
      {
        kind: 'behavior',
        term: 'Focus shows it too',
        value: ':focus-visible · Esc hides it · aria-describedby',
        plain:
          'Tabbing onto the button shows the same tooltip and Esc hides it, so people on a keyboard get it as well; screen readers read its text along with the button.',
      },
      {
        kind: 'behavior',
        term: 'No hover on touch screens',
        value: 'long press on Android · none on iPhone and iPad',
        plain:
          'A finger can’t rest without pressing. Android shows the tooltip after a long press; iPhone and iPad apps show none at all, so a button that needs explaining there gets a visible label instead.',
      },
    ],
    platforms: {
      android: { name: 'Plain tooltip', api: 'Jetpack Compose Material 3 TooltipBox with PlainTooltip' },
      web: { name: 'Tooltip', api: 'shadcn/ui Tooltip (Radix)' },
    },
    useInstead: [
      { element: 'hover-card', when: 'When the preview holds more than a name: a photo, a few details or a button.' },
      {
        element: 'popover',
        when: 'When there’s something to do inside it, like a few settings, opened with a click rather than a hover.',
      },
      {
        element: 'coach-marks',
        when: 'To point a new feature out to people who haven’t found it yet, without waiting for them to hover.',
      },
    ],
  },
  {
    id: 'tooltip-shortcut',
    name: 'Keyboard shortcut',
    htmlTag: '<kbd>',
    variant: 'R · in a key cap',
    summary:
      'The key that picks the same tool, after its name. People who hover to learn what a button is called learn the faster way to reach it at the same time.',
    aliases: ['shortcut hint', 'hotkey', 'key combo', 'the letter next to the name'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Key cap',
        value: '16 × 16px · border-radius: 3px · background: rgb(255 255 255 / 0.14) · 10px',
        plain:
          'Each key sits in a small, slightly lighter box, so it reads as a key to press rather than part of the name.',
      },
      {
        kind: 'behavior',
        term: 'aria-keyshortcuts',
        value: 'aria-keyshortcuts="R" on the button',
        plain: 'The button itself tells screen readers its shortcut; the tooltip shows it to everyone else.',
      },
      {
        kind: 'behavior',
        term: 'The computer’s own keys',
        value: '⌘K on a Mac · Ctrl+K elsewhere',
        plain: 'A shortcut with a modifier shows the key on the keyboard in use, ⌘ on a Mac and Ctrl on Windows.',
      },
    ],
  },
  {
    id: 'tooltip-trigger',
    name: 'Icon button',
    htmlTag: '<button aria-label="Rectangle">',
    variant: 'Rectangle · under the pointer',
    summary:
      'A button that shows only an icon. Its tooltip is how people learn its name, so the same name is also the button’s label for screen readers.',
    aliases: ['tool', 'trigger', 'icon-only button', 'the button with no text'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Icon only',
        value: '32 × 32px · border-radius: 6px · 24px icon, 1px stroke',
        plain: 'A square button with a thin line icon and no words, so a whole row of them fits in a small toolbar.',
      },
      {
        kind: 'behavior',
        term: 'Hover fill',
        value: { light: 'background: #f0f0f0 at once', dark: 'background: #3a3a3a at once' },
        plain:
          'The button lights up the moment the pointer arrives; only the tooltip waits, so the toolbar still feels quick.',
      },
      {
        kind: 'behavior',
        term: 'aria-label',
        value: 'aria-label="Rectangle"',
        plain:
          'An icon has no words for screen readers, so the button carries its name as a label: the words the tooltip shows.',
      },
    ],
  },
  {
    id: 'tooltip-toolbar',
    name: 'Toolbar',
    htmlTag: '<div role="toolbar">',
    variant: 'Floating · bottom of the canvas',
    summary:
      'The row of tools floating over the bottom of the canvas. Every tool in it is an icon, which is why each one has a tooltip.',
    aliases: ['tool bar', 'floating bar', 'tool palette', 'the bar at the bottom'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Floating panel',
        value: {
          light: 'background: #ffffff · border-radius: 12px · shadow 0 8px 20px',
          dark: 'background: #2c2c2c · border-radius: 12px · shadow 0 8px 20px',
        },
        plain: 'A bar lifted off the canvas by a soft shadow, so the design can run on underneath it.',
      },
      {
        kind: 'appearance',
        term: 'Selected tool',
        value: { light: 'background: #0d857a · white icon', dark: 'background: #109486 · white icon' },
        plain:
          'The tool in use is filled with the accent. Move is picked here, so a click on the canvas selects things.',
      },
      {
        kind: 'behavior',
        term: 'Arrow keys',
        value: 'role="toolbar" · one Tab stop',
        plain:
          'The whole toolbar is a single stop for the Tab key; the arrow keys then move from tool to tool, and the tooltip follows the focus.',
      },
    ],
  },
];
