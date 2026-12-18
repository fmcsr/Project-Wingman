import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Wallet card stack element, in the order they appear. `value` fields are the actual values from
 * WalletCardStack.
 */
export const walletCardStackSpecs: UiElementSpec[] = [
  {
    id: 'wallet-card-stack',
    name: 'Wallet card stack',
    htmlTag: '<ul>',
    variant: 'Overlapping cards · one open',
    summary:
      'A wallet’s cards piled so each one covers most of the card behind it and only the top edges show. A tap on one brings it to the top with its details, and the rest collapse into a short pile at the bottom.',
    aliases: [
      'apple wallet cards',
      'stack of bank cards',
      'overlapping card list',
      'the pile of cards in the wallet app',
      'payment cards on the phone',
      'card deck',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Overlap with a peek',
        value: 'each card shows its top 24% · cards 16px in from the sides',
        plain:
          'Every card sits a strip lower than the one before, so a whole wallet fits on one screen and each card is still easy to tell apart by its top edge.',
      },
      {
        kind: 'behavior',
        term: 'Tap to bring forward',
        value: 'translateY to the top · 560ms cubic-bezier(0.32, 0.72, 0, 1)',
        plain:
          'The card you tap rides up to the top of the stack with a soft spring, and its details appear under it once it has arrived.',
      },
      {
        kind: 'behavior',
        term: 'Collapse into a pile',
        value: 'the others drop to the bottom in the same 560ms',
        plain:
          'While one card is open, the others don’t leave: they gather in a pile at the bottom, so it’s clear where they went and how to get them back.',
      },
      {
        kind: 'behavior',
        term: 'Details on demand',
        value: 'balance and latest transactions, 260ms after the tap',
        plain:
          'The stack shows only cards; what’s behind one, its balance and payments, appears only for the card you open.',
      },
    ],
    platforms: {
      ios: { name: 'Card stack', api: 'Custom view; no built-in component' },
      android: { name: 'Card stack', api: 'Custom view; no built-in component' },
    },
    useInstead: [
      { element: 'carousel', when: 'To swipe through a few cards side by side, each one shown in full.' },
      { element: 'accordion', when: 'For a list of sections that open in place, when there are no cards to show.' },
      { element: 'bottom-sheet', when: 'To show one item’s details over the screen while the list stays where it is.' },
    ],
  },
  {
    id: 'wallet-card-stack-card',
    name: 'Card',
    htmlTag: '<button>',
    variant: 'Flat card art · top edge',
    summary:
      'One card in the wallet, drawn like the physical card. In the stack only its top edge shows: the bank’s mark and name on the left, and the kind of card, or the balance of a transit or store card, on the right.',
    aliases: ['payment card', 'card design', 'transit card'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Card shape',
        value: '85.6 × 54 mm (1.586 : 1) · border-radius: 4.5% of its width',
        plain:
          'The same proportions and rounded corners as a real bank card, so it reads as the card in your pocket.',
      },
      {
        kind: 'appearance',
        term: 'Top edge',
        value: '24% of the card · mark 18px · name 14px semibold · label 12px',
        plain:
          'Everything needed to pick a card fits in the strip that shows in the stack: who issued it and what it is.',
      },
      {
        kind: 'appearance',
        term: 'Edge shadow',
        value: '0 -1px 6px rgb(0 0 0 / 0.1) · 0.5px outline',
        plain: 'A faint shadow along each card’s top edge separates it from the card behind, even when both are pale.',
      },
    ],
  },
  {
    id: 'wallet-card-stack-balance',
    name: 'Balance',
    htmlTag: '<div>',
    variant: 'Inset row',
    summary: 'The open card’s available balance, in a rounded row right under the card.',
    aliases: ['available balance', 'account balance', 'how much is left'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Inset grouped row',
        value: {
          light: '44px · border-radius: 12px · background: #ffffff · amount 17px semibold',
          dark: '44px · border-radius: 12px · background: #1c1c1e · amount 17px semibold',
        },
        plain: 'A white (dark gray) row on the gray page, with the label on the left and the figure on the right.',
      },
      {
        kind: 'behavior',
        term: 'Fades in after the card',
        value: 'opacity 0 → 1 · 320ms, 260ms after the tap',
        plain: 'It waits until the card has nearly arrived, so the eye follows the card first and then reads on.',
      },
    ],
  },
  {
    id: 'wallet-card-stack-transactions',
    name: 'Latest transactions',
    htmlTag: '<ul>',
    variant: 'Newest first',
    summary:
      'The card’s most recent payments, newest first: who was paid, when, and how much, each with a small colored icon for the kind of shop.',
    aliases: ['recent payments', 'transaction list', 'purchase history'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Category icon',
        value: '30px · border-radius: 7px · white symbol on the category’s color',
        plain:
          'A merchant without its own logo gets a symbol for its kind of business, food in orange, rides in indigo, so the list is easy to scan.',
      },
      {
        kind: 'appearance',
        term: 'Transaction row',
        value: '52px · merchant 15px semibold · detail 12px gray · amount on the right',
        plain: 'Each payment is one row: the merchant and when on the left, the amount lined up on the right.',
      },
      {
        kind: 'behavior',
        term: 'Runs under the pile',
        plain:
          'The list continues beneath the pile, which stays in front, so a long history never pushes the way back off the screen.',
      },
    ],
  },
  {
    id: 'wallet-card-stack-pile',
    name: 'Card pile',
    htmlTag: '<button>',
    variant: 'Collapsed stack',
    summary:
      'The other cards, squeezed into a short pile at the bottom while one is open. Their edges peek out one above the other, and a tap puts the whole stack back.',
    aliases: ['collapsed cards', 'cards tucked at the bottom', 'stack peek'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Peeking edges',
        value: '6px apart · scale(0.95) and scale(0.9) behind the front card',
        plain:
          'Each card behind the front one is a little narrower and a few pixels higher, so the pile reads as a deck seen from the front.',
      },
      {
        kind: 'behavior',
        term: 'Tap to go back',
        value: 'every card returns to its place · 560ms',
        plain: 'One tap anywhere on the pile closes the open card and spreads the stack out again.',
      },
    ],
  },
];
