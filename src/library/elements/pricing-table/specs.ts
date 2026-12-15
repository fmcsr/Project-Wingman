import type { UiElementSpec } from '../../../catalog';

/** Parts of the Pricing table element, in the order they appear. `value` fields are the actual values from PricingTable. */
export const pricingTableSpecs: UiElementSpec[] = [
  {
    id: 'pricing-table',
    name: 'Pricing table',
    htmlTag: '<section>',
    variant: 'Three plans · monthly or yearly',
    summary:
      'A product’s plans side by side, each with its price, a button and what it includes, so people can compare them and pick one. A toggle above them switches every price between paying monthly and paying for a year at once.',
    aliases: [
      'pricing page',
      'plans and pricing',
      'pricing cards',
      'plan comparison',
      'pricing tiers',
      'subscription plans',
      'the page with the plans and prices',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Equal columns',
        value: 'grid-template-columns: repeat(3, 1fr) · gap: 8px',
        plain:
          'The plans get the same width, so their prices, buttons and lists line up and the eye can compare them across.',
      },
      {
        kind: 'behavior',
        term: 'Three tiers',
        value: 'Free · Pro · Business',
        plain:
          'The usual number: one to start with for free, the one most teams need, and one for large companies. Past four plans, people struggle to compare them.',
      },
      {
        kind: 'behavior',
        term: 'Stacks on phones',
        value: '@container (width < 470px)',
        plain:
          'On a narrow screen the plans become rows with their prices on the right, and only the highlighted one shows its button and features.',
      },
    ],
    platforms: {
      web: { name: 'Pricing table', api: 'Custom section; no built-in component' },
    },
    useInstead: [
      {
        element: 'paywall',
        when: 'Inside an app, when someone reaches a paid feature: one screen with a free trial and two plans, not a page of them.',
      },
      {
        element: 'selectable-cards',
        when: 'To pick a plan as one step of a form, such as signing up or checking out.',
      },
      {
        element: 'range-slider',
        when: 'When the price depends on how much people use, such as seats or messages: a slider shows the price for their amount.',
      },
    ],
  },
  {
    id: 'pricing-table-toggle',
    name: 'Billing toggle',
    htmlTag: '<div role="radiogroup">',
    variant: 'Monthly · Yearly',
    summary:
      'Switches every price between paying month by month and paying for a year at once. The chosen option sits on a thumb that slides across.',
    aliases: ['billing switch', 'period toggle', 'segmented control', 'monthly yearly switch'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Sliding thumb',
        value: 'translate: 100% · 300ms',
        plain: 'The white thumb slides under the chosen option, so the two options read as one switch.',
      },
      {
        kind: 'appearance',
        term: 'Pill track',
        value: {
          light: 'background: #f1f1f3 · border-radius: 999px · padding: 3px',
          dark: 'background: #232327 · border-radius: 999px · padding: 3px',
        },
        plain: 'Two options of the same width on a gray pill, the chosen one in the darker text.',
      },
      {
        kind: 'behavior',
        term: 'Radio group',
        value: 'role="radiogroup" · aria-checked',
        plain:
          'It’s one choice of two, so screen readers announce it as radio buttons, and the arrow keys move between them.',
      },
      {
        kind: 'behavior',
        term: 'Which comes first',
        value: 'Monthly',
        plain:
          'It starts on monthly prices, what people pay without committing. Many sites start on yearly to show the lower price; then “billed yearly” must be right by it.',
      },
    ],
  },
  {
    id: 'pricing-table-save',
    name: 'Savings badge',
    htmlTag: '<span>',
    variant: 'Save 20%',
    summary: 'Says what paying yearly saves, right by the toggle, so people see why they would switch.',
    aliases: ['discount badge', 'yearly discount', 'save label', 'the save 20% tag'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Tinted pill',
        value: {
          light: 'color: #0b62e8 · background: 12% of it · 12px 600',
          dark: 'color: #6aa5ff · background: 12% of #2f7bf5 · 12px 600',
        },
        plain: 'Accent text on a light tint of the accent: easy to spot, quieter than the buttons.',
      },
      {
        kind: 'behavior',
        term: 'True for every plan',
        value: '$15 → $12 · $30 → $24',
        plain:
          'Each yearly price is 80% of the monthly one, so “Save 20%” holds for every plan. When it differs from plan to plan, say “Save up to”.',
      },
    ],
  },
  {
    id: 'pricing-table-plan',
    name: 'Plan card',
    htmlTag: '<article>',
    variant: 'Name · price · button · features',
    summary:
      'One plan: its name and who it’s for, its price, a button to choose it and what it includes, in the same order on every card.',
    aliases: ['tier', 'pricing card', 'plan column', 'package'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Hairline card',
        value: {
          light: 'border: 1px solid #e4e4e8 · border-radius: 12px',
          dark: 'border: 1px solid #2b2b30 · border-radius: 12px',
        },
        plain: 'A thin box with round corners on the page’s own background, no shadow.',
      },
      {
        kind: 'behavior',
        term: 'Same order',
        value: 'name → price → button → features',
        plain: 'Every card puts the same things in the same places, so the plans can be compared line by line.',
      },
      {
        kind: 'appearance',
        term: 'Who it’s for',
        value: '12px · “For growing teams”',
        plain: 'A short line under the name helps people find their plan faster than reading the lists.',
      },
    ],
  },
  {
    id: 'pricing-table-price',
    name: 'Price',
    htmlTag: '<p>',
    variant: 'Rolls to the new price',
    summary:
      'The plan’s price per seat and month, with how it’s billed under it. When the billing period changes, its digits roll to the new price.',
    aliases: ['cost', 'amount', 'price per seat', 'monthly price', 'the big number'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Rolling digits',
        value: 'transform: translateY(n × -1.2em) · 650ms',
        plain:
          'Each digit is a strip of 0 to 9 behind a window one line tall. The strips roll down to the lower yearly price and back up, so the change is easy to follow.',
      },
      {
        kind: 'appearance',
        term: 'Tabular figures',
        value: 'font-variant-numeric: tabular-nums · 28px 650',
        plain: 'Every digit is as wide as the others, so the prices keep their width as they roll.',
      },
      {
        kind: 'behavior',
        term: 'Billing line',
        value: '“per seat, billed yearly”',
        plain:
          'Says what the number counts and how it’s charged. A yearly plan’s price per month is honest only with “billed yearly” beside it.',
      },
    ],
  },
  {
    id: 'pricing-table-cta',
    name: 'Plan button',
    htmlTag: '<a>',
    variant: 'Filled on the highlighted plan, outlined on the others',
    summary:
      'Each plan’s button, as wide as its card. Its words say what happens next: get started for free, start a trial, or talk to sales.',
    aliases: ['call to action', 'CTA', 'choose plan button', 'sign-up button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'One filled button',
        value: {
          light: 'background: #0b62e8 · others: inset 0 0 0 1px #d4d4da',
          dark: 'background: #2f7bf5 · others: inset 0 0 0 1px #3a3a40',
        },
        plain: 'Only the highlighted plan’s button is filled; the others are outlined, so one choice leads.',
      },
      {
        kind: 'behavior',
        term: 'Words for the next step',
        value: '“Start free trial” · “Talk to sales”',
        plain:
          'A button that says what happens next is clearer than three “Buy now” buttons: a trial, a call with sales or a free account.',
      },
      {
        kind: 'behavior',
        term: 'Hover',
        value: { light: 'background: #0950c2 · 150ms', dark: 'background: #4b8dff · 150ms' },
        plain: 'The filled button changes shade under the pointer.',
      },
    ],
  },
  {
    id: 'pricing-table-features',
    name: 'Feature list',
    htmlTag: '<ul>',
    variant: 'Checks · builds on the plan before',
    summary:
      'What the plan includes, a check on each line. Each list starts by naming the plan it builds on, so it shows only what’s new.',
    aliases: ['included features', 'checklist', 'what’s included', 'the list with the check marks'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Check marks',
        value: { light: '14px · stroke: #0b62e8', dark: '14px · stroke: #6aa5ff' },
        plain: 'A small check in the accent at the start of each line.',
      },
      {
        kind: 'behavior',
        term: 'Everything in, plus',
        value: '“Everything in Free, plus”',
        plain:
          'Instead of repeating the cheaper plan’s features, each list starts with the plan it builds on, and the differences stand out.',
      },
      {
        kind: 'appearance',
        term: 'A few short lines',
        value: '12px/16px · 4 lines',
        plain: 'The main differences only; the full comparison goes in a table further down the page.',
      },
    ],
  },
  {
    id: 'pricing-table-featured',
    name: 'Highlighted plan',
    htmlTag: '<article>',
    variant: 'Most popular · accent border',
    summary:
      'The plan most customers pick, drawn in the accent so it stands out: a good place to start for anyone unsure.',
    aliases: ['recommended plan', 'most popular plan', 'featured tier', 'the highlighted plan'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Accent border',
        value: {
          light: 'border: 1px solid #0b62e8 · box-shadow: 0 0 0 1px #0b62e8',
          dark: 'border: 1px solid #2f7bf5 · box-shadow: 0 0 0 1px #2f7bf5',
        },
        plain: 'An outline two pixels wide in the accent, where the other plans have a gray hairline.',
      },
      {
        kind: 'behavior',
        term: 'Hover shadow',
        value: 'box-shadow: 0 10px 24px -12px · 250ms',
        plain: 'A soft shadow in the accent gathers under it while the pointer is on its button.',
      },
      {
        kind: 'behavior',
        term: 'Honest highlight',
        plain:
          'Highlight the plan most customers really choose. Calling a plan “Most popular” to push a pricier one misleads people.',
      },
    ],
  },
  {
    id: 'pricing-table-badge',
    name: 'Most popular badge',
    htmlTag: '<span>',
    variant: 'Filled pill',
    summary: 'Says why one plan is highlighted, in the top corner of its card.',
    aliases: ['recommended badge', 'popular tag', 'plan label', 'the most popular tag'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Filled pill',
        value: {
          light: 'background: #0b62e8 · color: #fff · 10.5px 600',
          dark: 'background: #2f7bf5 · color: #fff · 10.5px 600',
        },
        plain: 'Small white words on the accent, beside the plan’s name.',
      },
      {
        kind: 'behavior',
        term: 'A reason',
        value: '“Most popular” · “Recommended”',
        plain:
          'Says why this plan stands out. “Recommended” fits when the pick depends on the person, say after a question about team size.',
      },
    ],
  },
];
