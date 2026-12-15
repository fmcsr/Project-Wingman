import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Split-flap display element, in the order they appear. `value` fields are the actual values from
 * SplitFlap.
 */
export const splitFlapSpecs: UiElementSpec[] = [
  {
    id: 'split-flap',
    name: 'Split-flap display',
    htmlTag: '<table>',
    variant: 'Departures board · 5 rows',
    summary:
      'A board of character modules that change by flipping: a module’s flaps fall one after another over a hinge until the new character shows. Airports and stations used them for departures; apps borrow the look for headlines and countdowns.',
    aliases: [
      'flip board',
      'departures board',
      'airport board',
      'Solari board',
      'flap display',
      'the board where the letters flip',
      'clacking letters',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Flipping through the drum',
        value: 'up to 7 flaps a module · 110ms a flap',
        plain:
          'A module can’t jump to a new letter: its drum turns forward one flap at a time, so a change shows the characters in between. Capping it at seven flaps keeps every update under a second.',
      },
      {
        kind: 'behavior',
        term: 'Stagger',
        value: '24ms a column · 140ms a row',
        plain:
          'Modules start one after another from the left, and when every row moves up, each row starts after the one above, so an update runs across the board like a wave instead of all at once.',
      },
      {
        kind: 'appearance',
        term: 'Fixed character cells',
        value: 'one module per character · width × 1.55 · 0.1 module apart',
        plain:
          'Every character, spaces included, has a module of its own, all the same size. The columns line up by themselves, and a changing value never pushes its neighbors.',
      },
      {
        kind: 'appearance',
        term: 'Panel and modules',
        value: {
          light: 'panel #e6e5e1 · modules #2b2b2b over #232323',
          dark: 'panel #111111 · modules #262626 over #1f1f1f',
        },
        plain:
          'The panel follows the theme; the modules stay dark in both, as on a real board. Each top half is a shade lighter than its bottom half, as if lit from above.',
      },
      {
        kind: 'behavior',
        term: 'Reduced motion',
        value: 'prefers-reduced-motion: reduce · new text at once',
        plain:
          'With motion turned off, the new characters simply appear. The flapping is decoration, and nobody should have to wait for it to read a gate.',
      },
    ],
    platforms: {
      ios: {
        name: 'Split-flap display',
        api: 'Custom view; no built-in component. Each half turns with SwiftUI .rotation3DEffect',
      },
      android: {
        name: 'Split-flap display',
        api: 'Custom view; no built-in component. Each half turns with Jetpack Compose Modifier.graphicsLayer (rotationX)',
      },
      web: {
        name: 'Split-flap display',
        api: 'Custom component; no built-in element. Each half turns with CSS transform: rotateX() and perspective',
      },
    },
    useInstead: [
      {
        element: 'rolling-number',
        when: 'For a single number that changes often, like a price, where digits rolling up or down also say which way it went.',
      },
      {
        element: 'inline-alert',
        when: 'When a change asks something of the reader, like a new gate: a message that stays in view and says what to do.',
      },
    ],
  },
  {
    id: 'split-flap-clock',
    name: 'Board clock',
    htmlTag: '<time>',
    variant: '09:04 · smaller modules',
    summary:
      'The board’s own clock, in smaller modules at the end of the title row. It turns to 09:05 as Lisbon departs, with the same flaps as the rows.',
    aliases: ['current time', 'time display', 'station clock'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Smaller modules',
        value: '0.8 × a row module',
        plain: 'The same modules a size down, so the clock reads as part of the board without being taken for a departure.',
      },
      {
        kind: 'appearance',
        term: 'Printed colon',
        value: 'two dots on the panel · 0.16 module wide',
        plain: 'The colon isn’t a module: it never changes, so it’s printed on the panel between the hours and the minutes.',
      },
    ],
  },
  {
    id: 'split-flap-header',
    name: 'Column labels',
    htmlTag: '<thead>',
    variant: 'Time · Destination · Flight · Gate · Remarks',
    summary:
      'The names of the columns, printed on the panel above the modules. They never flip; only the departures under them change.',
    aliases: ['column headers', 'table header', 'field names'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Small caps on the panel',
        value: {
          light: 'uppercase · 600 · letter-spacing: 0.08em · #66655f',
          dark: 'uppercase · 600 · letter-spacing: 0.08em · #8f8e88',
        },
        plain: 'Small, spaced-out capitals in a muted color, so the labels guide the eye without competing with the letters on the flaps.',
      },
      {
        kind: 'appearance',
        term: 'grid-template-columns: subgrid',
        value: 'one set of columns for the labels and every row',
        plain: 'The labels and the rows share their columns, so each label sits exactly over its field at every size.',
      },
      {
        kind: 'behavior',
        term: 'Columns that make way',
        value: 'under 600px: no flight column',
        plain:
          'On a narrow board the flight number goes first: time, destination, gate and remarks are what a traveler looks for.',
      },
    ],
  },
  {
    id: 'split-flap-status',
    name: 'Remarks',
    htmlTag: '<td>',
    variant: 'DELAYED · amber',
    summary:
      'The column that changes most: where a departure stands, from ON TIME to BOARDING, DELAYED, NEW GATE or DEPARTED. The remarks that ask something of the traveler print in amber.',
    aliases: ['flight status', 'status column', 'the yellow words'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Attention color',
        value: { light: '#ffb21f on the dark modules', dark: '#f7aa1c on the dark modules' },
        plain:
          'One accent, amber, for BOARDING, DELAYED and NEW GATE. ON TIME and DEPARTED stay white, so the eye finds what changed for someone.',
      },
      {
        kind: 'behavior',
        term: 'aria-live="polite"',
        value: 'flaps aria-hidden · the text itself read once',
        plain:
          'A screen reader should hear the new remark once, not every letter on the way to it. The flaps are hidden from it, and the plain text beside them is what changes.',
      },
    ],
  },
  {
    id: 'split-flap-flap',
    name: 'Flap module',
    htmlTag: '<span aria-hidden="true">',
    variant: 'C falling over D',
    summary:
      'One character: two halves split by a hinge line. To change, the top half falls toward you over the hinge and the next character’s bottom half lands beneath it, one flap at a time.',
    aliases: ['flap', 'character cell', 'flip tile', 'the flipping letter'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Two halves of one letter',
        value: 'each half clips the whole letter · overflow: hidden · 1px hinge',
        plain:
          'Both halves draw the full letter and each shows only its own half, so the letter lines up exactly across the hinge, with a dark line and two pins between.',
      },
      {
        kind: 'behavior',
        term: 'transform: rotateX()',
        value: 'top half 0° → −90° over 55ms, easing in · next bottom half 90° → 0° over 55ms, easing out',
        plain:
          'The top half falls toward you, speeding up like a real flap, and the bottom half of the next letter lands under it. With perspective on the module, the falling half grows as it comes closer.',
      },
      {
        kind: 'appearance',
        term: 'Condensed type',
        value: 'Roboto · 75% width · 700 · 1.3 × the module’s width',
        plain: 'A narrow bold face fills the tall module and keeps wide letters like M and W inside it.',
      },
      {
        kind: 'appearance',
        term: 'Light and shade',
        value: 'falling half to brightness(0.6) · landing half from brightness(1.4)',
        plain:
          'A falling flap darkens as it turns away from the light, and a landing one starts bright as it faces up: small cues that make it read as a real card.',
      },
    ],
  },
];
