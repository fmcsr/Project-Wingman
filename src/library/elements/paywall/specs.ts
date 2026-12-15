import type { UiElementSpec } from '../../../catalog';

/** Parts of the Paywall element, in the order they appear. `value` fields are the actual values from Paywall. */
export const paywallSpecs: UiElementSpec[] = [
  {
    id: 'paywall',
    name: 'Paywall',
    htmlTag: '<section>',
    variant: 'Full screen · free trial',
    summary:
      'The screen an app shows when someone reaches what only subscribers get: what the subscription includes, the plans, how the free trial works and one button to start it. It slides up over the app and can always be closed.',
    aliases: [
      'subscription screen',
      'upgrade screen',
      'premium screen',
      'upsell',
      'free trial offer',
      'subscribe page',
      'the screen that asks you to pay',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Full-screen cover',
        value: 'translate: 0 100% → 0 · 520ms',
        plain:
          'It slides up from the bottom over the whole app and back down when it’s closed or done, so it’s clearly a step aside from what the person was doing.',
      },
      {
        kind: 'behavior',
        term: 'Shown in context',
        value: 'Tap on a locked story',
        plain:
          'It appears when someone taps what Plus unlocks, so they know what they’d pay for; after the trial starts, they land back where they were, unlocked.',
      },
      {
        kind: 'behavior',
        term: 'Honest paywall',
        plain:
          'The price after the trial next to the button, a reminder before the first charge, a close button that’s easy to find. No fake countdowns, hidden prices or “No, I don’t want to sleep better” buttons.',
      },
    ],
    platforms: {
      ios: { name: 'Subscription store', api: 'StoreKit SubscriptionStoreView (iOS 17)' },
      android: { name: 'Paywall', api: 'Custom screen; no built-in component' },
      web: { name: 'Paywall', api: 'Custom page; no built-in component' },
    },
    useInstead: [
      {
        element: 'pricing-table',
        when: 'On a website, where people compare several plans and their features before signing up.',
      },
      {
        element: 'bottom-sheet',
        when: 'For a small offer about one feature: a sheet over the screen people are on, rather than a whole screen.',
      },
      {
        element: 'selectable-cards',
        when: 'To choose a plan as one step of a longer form, such as onboarding.',
      },
    ],
  },
  {
    id: 'paywall-close',
    name: 'Close button',
    htmlTag: '<button aria-label="Close">',
    variant: 'Gray circle · top corner',
    summary:
      'Closes the paywall and goes back to the app, with nothing bought. It’s there from the start and easy to see.',
    aliases: ['dismiss button', 'X button', 'close icon', 'the X in the corner'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Plain to see',
        value: {
          light: '30px circle · background: rgb(120 120 128 / 0.12)',
          dark: '30px circle · background: rgb(120 120 128 / 0.24)',
        },
        plain: 'A gray circle with an X, in the same place as on other screens, so people find it without looking.',
      },
      {
        kind: 'behavior',
        term: 'No delay',
        plain:
          'It shows as soon as the paywall does. Fading it in late, or making it tiny and faint, traps people in the offer.',
      },
    ],
  },
  {
    id: 'paywall-benefits',
    name: 'Benefits',
    htmlTag: '<ul>',
    variant: 'Three lines with checks',
    summary: 'What the subscription gets you, in three short lines, so the price has a reason next to it.',
    aliases: ['feature list', 'what you get', 'perks', 'the list with checks'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Accent checks',
        value: { light: '16px · stroke: #d9480f', dark: '16px · stroke: #e8590c' },
        plain: 'A check in the accent before each line, the text in the page’s own color.',
      },
      {
        kind: 'behavior',
        term: 'Three at most',
        value: '14px/18px · 3 lines',
        plain: 'A few things people want, in their words; a long list of features is read by nobody on a phone.',
      },
    ],
  },
  {
    id: 'paywall-plan',
    name: 'Plan',
    htmlTag: '<input type="radio">',
    variant: 'Not chosen',
    summary: 'One of the plans: its name, what it bills, and what that comes to. A tap chooses it.',
    aliases: ['plan option', 'subscription option', 'monthly plan', 'price option'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Hairline card',
        value: {
          light: 'inset 0 0 0 1px rgb(60 60 67 / 0.2) · border-radius: 14px',
          dark: 'inset 0 0 0 1px rgb(84 84 88 / 0.65) · border-radius: 14px',
        },
        plain: 'A thin gray outline with round corners and an empty radio circle.',
      },
      {
        kind: 'behavior',
        term: 'Billed amount first',
        value: '$71.99/year 17px · $6.00 a month 12px',
        plain:
          'The amount people will pay is the biggest price on the card, as Apple’s subscription guidelines ask, so a low price per month can’t hide what a year costs.',
      },
    ],
  },
  {
    id: 'paywall-selected',
    name: 'Chosen plan',
    htmlTag: '<input type="radio" checked>',
    variant: 'Accent border · check',
    summary:
      'The plan the button will start. The button, the trial’s last day and the price under the button all follow it.',
    aliases: ['selected plan', 'active plan', 'checked option', 'the highlighted plan'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Accent border',
        value: {
          light: 'inset 0 0 0 2px #d9480f · background: 7% of it',
          dark: 'inset 0 0 0 2px #e8590c · background: 7% of it',
        },
        plain: 'A thicker outline in the accent over a light tint of it, and the radio filled with a check.',
      },
      {
        kind: 'behavior',
        term: 'Press',
        value: 'scale: 0.97 · 150ms',
        plain: 'The card gives a little under the finger, so the tap is felt before the choice moves to it.',
      },
      {
        kind: 'behavior',
        term: 'Chosen first',
        value: 'Monthly',
        plain:
          'Here monthly, the smaller commitment, is chosen to begin with. Many apps choose yearly first; either is fine when the amount billed is clear.',
      },
    ],
  },
  {
    id: 'paywall-badge',
    name: 'Savings badge',
    htmlTag: '<span>',
    variant: 'Save 40% · on the border',
    summary: 'What the yearly plan saves against paying monthly, on the card’s top edge.',
    aliases: ['discount badge', 'best value tag', 'save label', 'the save 40% tag'],
    concepts: [
      {
        kind: 'appearance',
        term: 'On the border',
        value: {
          light: 'top: -9px · background: #d9480f · 10.5px 700',
          dark: 'top: -9px · background: #e8590c · 10.5px 700',
        },
        plain: 'A small pill half over the card’s top border, white on the accent.',
      },
      {
        kind: 'behavior',
        term: 'True savings',
        value: '12 × $9.99 = $119.88 · $71.99 is 40% less',
        plain:
          'The number comes from the real prices. A badge that rounds up or compares with a made-up price misleads.',
      },
    ],
  },
  {
    id: 'paywall-timeline',
    name: 'Trial timeline',
    htmlTag: '<ol>',
    variant: 'Today · Day 5 · Day 7',
    summary:
      'How the free trial goes: full access today, a reminder on day 5, and the first charge on day 7, with its amount.',
    aliases: ['trial explainer', 'how your trial works', 'billing timeline', 'trial steps', 'the steps with the dates'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Reminder before billing',
        value: 'Day 5 · We’ll remind you',
        plain:
          'A notification two days before the first charge, so nobody pays because they forgot. Saying so up front makes people more willing to start.',
      },
      {
        kind: 'appearance',
        term: 'Line of steps',
        value: {
          light: '24px icons · 2px line, #d9480f to day 5',
          dark: '24px icons · 2px line, #e8590c to day 5',
        },
        plain: 'Each step has an icon on a line down the left; the free days are drawn in the accent.',
      },
      {
        kind: 'behavior',
        term: 'Follows the plan',
        value: 'Billed $71.99 · $9.99',
        plain: 'The last step names the amount of the chosen plan and changes with it.',
      },
    ],
  },
  {
    id: 'paywall-cta',
    name: 'Trial button',
    htmlTag: '<button>',
    variant: 'Start free trial · spinner · done',
    summary:
      'Starts the trial on the chosen plan. It waits with a spinner while the App Store confirms the purchase, then shows that it’s done.',
    aliases: ['subscribe button', 'call to action', 'purchase button', 'continue button', 'the big orange button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Full-width button',
        value: {
          light: 'height: 46px · border-radius: 14px · background: #d9480f',
          dark: 'height: 46px · border-radius: 14px · background: #e8590c',
        },
        plain: 'The one filled button on the screen, the whole width, within the thumb’s reach at the bottom.',
      },
      {
        kind: 'behavior',
        term: 'Progress, then done',
        value: 'spinner 800ms a turn → check',
        plain:
          'The label gives way to a spinner while the purchase goes through, and a check says it worked, so nobody taps twice.',
      },
      {
        kind: 'behavior',
        term: 'Press',
        value: 'opacity: 0.85 · scale: 0.98',
        plain: 'It dims and gives a little under the finger.',
      },
    ],
  },
  {
    id: 'paywall-disclosure',
    name: 'Price after the trial',
    htmlTag: '<p>',
    variant: 'Under the button',
    summary:
      'What happens when the trial ends, in one plain line right under the button: the price, how often, and that it can be canceled.',
    aliases: ['price disclosure', 'billing terms', 'fine print', 'renewal terms'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Right by the button',
        value: '“7 days free, then $71.99/year. Cancel anytime.”',
        plain:
          'People read the price where they decide. Burying it below the fold or in the terms is what makes a paywall feel like a trap.',
      },
      {
        kind: 'appearance',
        term: 'Small but legible',
        value: {
          light: '12px/16px · rgb(60 60 67 / 0.6)',
          dark: '12px/16px · rgb(235 235 245 / 0.6)',
        },
        plain: 'Secondary gray, still big enough to read without zooming.',
      },
    ],
  },
  {
    id: 'paywall-restore',
    name: 'Restore purchases',
    htmlTag: '<button>',
    variant: 'Text link',
    summary:
      'For people who already subscribed, say on another phone: it finds their subscription instead of selling it again.',
    aliases: ['restore link', 'already subscribed', 'restore subscription'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Required',
        value: 'StoreKit AppStore.sync()',
        plain: 'App Review expects a way to restore what was bought; a link under the button is the usual place.',
      },
      {
        kind: 'appearance',
        term: 'Quiet link',
        value: '12px 500 · secondary gray',
        plain: 'Small gray text, findable without competing with the button.',
      },
    ],
  },
  {
    id: 'paywall-terms',
    name: 'Terms and privacy',
    htmlTag: '<a>',
    variant: 'Text links',
    summary: 'Links to the terms of use and the privacy policy, next to Restore purchases.',
    aliases: ['legal links', 'terms of use', 'privacy policy', 'the small links at the bottom'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Required links',
        value: 'Terms · Privacy',
        plain:
          'A subscription screen must link to its terms of use and privacy policy, so App Review looks for them here.',
      },
    ],
  },
];
