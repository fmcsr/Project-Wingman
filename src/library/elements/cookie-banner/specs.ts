import type { UiElementSpec } from '../../../catalog';

/** Parts of the Cookie banner element, in the order they appear. `value` fields are the actual values from CookieBanner. */
export const cookieBannerSpecs: UiElementSpec[] = [
  {
    id: 'cookie-banner',
    name: 'Cookie banner',
    htmlTag: '<section aria-label="Cookie consent">',
    variant: 'Corner card · categories behind Customize',
    summary:
      'The notice a website shows on a first visit to ask before it sets cookies that aren’t needed to run it, like analytics or ads. It says what they’re for in a sentence and makes saying no as easy as saying yes.',
    aliases: [
      'cookie consent',
      'cookie popup',
      'consent banner',
      'gdpr banner',
      'cookie notice',
      'privacy banner',
      'the cookie message at the bottom',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Corner card',
        value: 'bottom: 16px · left: 16px · width: min(360px, 100% − 32px)',
        plain:
          'A card in the bottom-left corner that leaves the page readable around it; a bar along the bottom is the other common shape.',
      },
      {
        kind: 'behavior',
        term: 'Slides up',
        value: 'translate: 0 calc(100% + 24px) → 0 · 460ms in, 320ms out',
        plain: 'It rises into the corner as the page loads and drops away once a choice is made.',
      },
      {
        kind: 'behavior',
        term: 'Remembering the choice',
        value: 'stored for 6 to 12 months · a button to change it',
        plain:
          'The choice is saved, so the banner doesn’t come back on every page. A small button in the corner reopens the settings, since withdrawing consent must be as easy as giving it.',
      },
      {
        kind: 'behavior',
        term: 'Nothing before consent',
        plain:
          'Analytics and ad scripts wait until they’re allowed. Loading them first and asking after defeats the point of asking.',
      },
      {
        kind: 'behavior',
        term: 'Apple’s tracking prompt',
        value: 'iOS · tracking across other companies’ apps only',
        plain:
          'In an iPhone app, Apple’s own prompt asks only about tracking people across other companies’ apps and sites. Anything else, like the app’s own analytics, is asked on a screen of the app’s own.',
      },
    ],
    platforms: {
      ios: {
        name: 'App Tracking Transparency prompt',
        api: 'ATTrackingManager.requestTrackingAuthorization(completionHandler:)',
      },
      web: { name: 'Cookie consent banner', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      { element: 'inline-alert', when: 'For a notice that needs no answer, like an updated privacy policy.' },
      { element: 'toast-stack', when: 'For a brief confirmation that the choice was saved.' },
      {
        element: 'modal',
        when: 'When nothing can be shown until a choice is made, like an age check. Blocking a site until cookies are accepted is frowned upon.',
      },
    ],
  },
  {
    id: 'cookie-banner-customize',
    name: 'Customize',
    htmlTag: '<button aria-expanded>',
    variant: 'Folds out the categories',
    summary:
      'The way to choose category by category instead of all or nothing. It folds the categories out inside the banner, each with a line on what it does.',
    aliases: ['manage cookies', 'cookie settings', 'preferences link'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Disclosure',
        value: 'aria-expanded · chevron turns 180°',
        plain: 'The categories fold out under it and its chevron turns over, so it’s clear the same button folds them away.',
      },
      {
        kind: 'behavior',
        term: 'Second layer',
        plain:
          'The first view stays short; the detail is one click away for those who want it, rather than a wall of text for everyone.',
      },
    ],
  },
  {
    id: 'cookie-banner-necessary',
    name: 'Necessary category',
    htmlTag: '<input type="checkbox" role="switch" checked disabled>',
    variant: 'Always on · can’t be turned off',
    summary:
      'The cookies the site can’t work without, like staying signed in or keeping a booking. They need no consent, so the switch is on and locked, and says so.',
    aliases: ['essential cookies', 'required cookies', 'always on toggle'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Locked on',
        value: 'checked · disabled · opacity: 0.45 · “Always on”',
        plain: 'An on switch, faded so it reads as fixed, with the words Always on beside it so nobody wonders why it won’t move.',
      },
      {
        kind: 'behavior',
        term: 'Strictly necessary',
        plain: 'Only cookies the visitor needs for what they asked for belong here; analytics and ads never do.',
      },
    ],
  },
  {
    id: 'cookie-banner-analytics',
    name: 'Category switch',
    htmlTag: '<input type="checkbox" role="switch">',
    variant: 'Analytics · off until turned on',
    summary:
      'An on/off switch for one kind of optional cookie. Every optional category starts off, so nothing is allowed that the visitor didn’t turn on.',
    aliases: ['cookie toggle', 'opt-in switch', 'analytics cookies'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Switch',
        value: {
          light: '32 × 18px · off #cfd3cf · on #2e6b4f',
          dark: '32 × 18px · off #3d423e · on #6fbf93',
        },
        plain: 'A small track with a white knob: gray with the knob left when off, green with the knob right when on.',
      },
      {
        kind: 'behavior',
        term: 'Off by default',
        value: 'no pre-ticked boxes',
        plain: 'Consent has to be an action, so optional categories start off and only the visitor turns them on.',
      },
    ],
  },
  {
    id: 'cookie-banner-reject',
    name: 'Reject all',
    htmlTag: '<button>',
    variant: 'Same weight as Accept all',
    summary:
      'Turns every optional category off in one click. It sits beside Accept all at the same size and in the same color, so saying no takes no more effort than saying yes.',
    aliases: ['decline button', 'necessary only', 'reject cookies'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Equal weight',
        value: {
          light: 'background: #1d211e · color: #fff · height: 34px',
          dark: 'background: #eef0ec · color: #141714 · height: 34px',
        },
        plain:
          'The same filled button as Accept all, not a gray link or a button tucked behind Customize. Regulators count a hidden or faded reject as a dark pattern.',
      },
      {
        kind: 'behavior',
        term: 'First layer',
        plain: 'Rejecting takes one click from the first view, just like accepting.',
      },
    ],
  },
  {
    id: 'cookie-banner-accept',
    name: 'Accept all',
    htmlTag: '<button>',
    variant: 'Same weight as Reject all',
    summary: 'Turns every category on in one click. It’s no bigger, brighter or more central than Reject all.',
    aliases: ['allow all', 'agree button', 'accept cookies'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Twin buttons',
        value: 'flex: 1 each · gap: 8px',
        plain: 'The two share the row half and half, so neither is the obvious one to hit.',
      },
      {
        kind: 'behavior',
        term: 'Order',
        value: 'Reject all, then Accept all',
        plain: 'Either order is fine as long as the two look alike; the choice shouldn’t depend on where people tap first.',
      },
    ],
  },
  {
    id: 'cookie-banner-save',
    name: 'Save preferences',
    htmlTag: '<button>',
    variant: 'Saves the switches as set',
    summary:
      'Saves exactly what the switches show, here necessary and analytics but not marketing, and closes the banner.',
    aliases: ['confirm choices', 'save settings', 'save my choices'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Accent button',
        value: { light: 'background: #2e6b4f', dark: 'background: #6fbf93' },
        plain: 'Full width under the categories, in the site’s green, since it’s the next step once they’re set.',
      },
      {
        kind: 'behavior',
        term: 'Only what’s on',
        plain: 'Nothing switched off is allowed after saving; the categories stay as the visitor left them for next time.',
      },
    ],
  },
];
