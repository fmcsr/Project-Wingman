import type { UiElementSpec } from '../../../catalog';

/** Parts of the Drawer element, in the order they appear. `value` fields are the actual values from Drawer. */
export const drawerSpecs: UiElementSpec[] = [
  {
    id: 'drawer',
    name: 'Drawer',
    htmlTag: '<dialog>',
    variant: 'From the right · a payment’s details',
    summary:
      'A tall panel that slides in from the edge of the window to show one item’s details, so they can be read and acted on without leaving the list. Closing it puts you back exactly where you were.',
    aliases: [
      'side panel',
      'slide-out panel',
      'side sheet',
      'details panel',
      'peek panel',
      'off-canvas panel',
      'the panel that slides in from the side',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Full-height panel',
        value: 'width: min(380px, 100% − 40px) · top: 0 · right: 0 · bottom: 0',
        plain:
          'It takes the whole height of the window along one edge, and on a narrow screen nearly all of its width, with a sliver of the page left in view.',
      },
      {
        kind: 'behavior',
        term: 'Slide in',
        value: 'translate: 100% → 0 · 320ms in, 220ms out',
        plain:
          'It slides in from the right edge with a fast start and a soft stop, and leaves the same way a little quicker.',
      },
      {
        kind: 'behavior',
        term: 'Modal drawer',
        value: 'scrim · focus trap · Esc to close',
        plain:
          'While it’s open the page behind is dimmed and out of reach, as with a modal; a drawer without a scrim keeps the page usable beside it.',
      },
      {
        kind: 'behavior',
        term: 'Not the navigation drawer',
        plain:
          'Material’s navigation drawer slides in from the left with the app’s sections. This one comes from the right with a single item’s details.',
      },
    ],
    platforms: {
      ios: { name: 'Inspector', api: 'SwiftUI .inspector(isPresented:content:)' },
      android: { name: 'Side sheet', api: 'Material Components SideSheetDialog (Android Views)' },
      web: { name: 'Sheet', api: 'shadcn/ui Sheet with side="right" (Radix Dialog) · HTML <dialog> with showModal()' },
    },
    useInstead: [
      { element: 'modal', when: 'For a short task that stands on its own, with nothing beside it worth keeping in view.' },
      { element: 'bottom-sheet', when: 'On a phone, where panels come up from the bottom within reach of a thumb.' },
      { element: 'collapsible-sidebar', when: 'For the app’s sections, kept on the page and folded away when not needed.' },
      { element: 'popover', when: 'For a few quick settings that belong to one button.' },
    ],
  },
  {
    id: 'drawer-row',
    name: 'Table row',
    htmlTag: '<tr>',
    variant: 'Clickable · selected while its details are open',
    summary:
      'A payment in the list. A click anywhere on the row opens its details, and the row stays highlighted behind the scrim, so it’s clear which one the drawer is about.',
    aliases: ['list item', 'clickable row', 'table entry'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Hover',
        value: { light: 'background: #f6f8fb', dark: 'background: #1b1d23' },
        plain: 'The row tints under the pointer, a hint that the whole row opens something.',
      },
      {
        kind: 'appearance',
        term: 'Selected',
        value: { light: 'background: #eef3fe', dark: 'background: #1d2436' },
        plain: 'While its drawer is open the row keeps a light blue tint, so the details and the row stay linked.',
      },
    ],
  },
  {
    id: 'drawer-scrim',
    name: 'Scrim',
    htmlTag: '::backdrop',
    variant: 'Dims the dashboard',
    summary:
      'A see-through dark layer over the page while the drawer is open. It sets the drawer apart and catches clicks: a click on it closes the drawer.',
    aliases: ['dimmed page', 'shade over the page', 'overlay'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Translucent slate',
        value: { light: 'rgb(16 24 40 / 0.28)', dark: 'rgb(0 0 0 / 0.5)' },
        plain: 'A dark blue-gray at about a quarter in light mode, black at half in dark mode.',
      },
      {
        kind: 'behavior',
        term: 'Click to close',
        value: 'opacity · 220ms',
        plain: 'It fades in with the drawer, and a click on it closes the drawer like the ✕ does.',
      },
    ],
  },
  {
    id: 'drawer-header',
    name: 'Drawer header',
    htmlTag: '<header>',
    variant: 'Amount, status, more and close',
    summary:
      'The top of the drawer: what kind of thing it shows, the amount in large type with its status, and the buttons for more actions and for closing.',
    aliases: ['panel header', 'title area'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Large figure',
        value: '24px · 700 · USD at 15px',
        plain: 'The amount is the headline, set big, with the currency smaller and grayer beside it.',
      },
      {
        kind: 'appearance',
        term: 'Status pill',
        value: { light: 'color: #18794e · background: #dcf5e3', dark: 'color: #5fd293 · background: #173322' },
        plain: 'A small tinted label beside the amount that says how the payment went, in the same colors as the list.',
      },
      {
        kind: 'behavior',
        term: 'aria-labelledby',
        plain: 'On the web, the header’s title names the dialog, so a screen reader says what opened.',
      },
    ],
  },
  {
    id: 'drawer-close',
    name: 'Close button',
    htmlTag: '<button aria-label="Close">',
    variant: '✕ · top right',
    summary: 'The ✕ that slides the drawer away again, the same as Esc or a click on the scrim.',
    aliases: ['close icon', 'x in the corner'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Icon button',
        value: '30 × 30px · border-radius: 7px',
        plain: 'A small square button with only an ✕, gray until the pointer is on it.',
      },
      {
        kind: 'behavior',
        term: 'Return focus',
        plain: 'When the drawer closes, focus goes back to the row that opened it, so a keyboard user carries on from there.',
      },
    ],
  },
  {
    id: 'drawer-body',
    name: 'Drawer body',
    htmlTag: '<div>',
    variant: 'Customer and details',
    summary:
      'The middle of the drawer: who paid, and the payment’s details as labels and values. It scrolls on its own when there’s more than fits, while the header and footer stay put.',
    aliases: ['panel content', 'details list'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Label and value pairs',
        value: '<dl> · two columns · 12.5px',
        plain: 'Each detail is a gray label with its value beside it, the way receipts and settings lay them out.',
      },
      {
        kind: 'behavior',
        term: 'Scrolls on its own',
        value: 'overflow-y: auto',
        plain: 'A long body scrolls inside the drawer, and the page behind it doesn’t move.',
      },
    ],
  },
  {
    id: 'drawer-footer',
    name: 'Drawer footer',
    htmlTag: '<footer>',
    variant: 'Refund · Send receipt',
    summary:
      'The actions for this payment, pinned along the bottom of the drawer so they’re always in reach, with the main one last and filled.',
    aliases: ['action bar', 'bottom buttons'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Pinned to the bottom',
        value: 'flex: none · border-top: 1px',
        plain: 'The footer stays at the bottom edge with a hairline above it, however long the body is.',
      },
      {
        kind: 'appearance',
        term: 'Primary button',
        value: { light: 'background: #2f6fde · color: #fff', dark: 'background: #5b8ef0 · color: #fff' },
        plain: 'Send receipt is the one filled button, in the accent; Refund, which can’t be taken back, stays outlined.',
      },
    ],
  },
];
