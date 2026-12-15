import type { UiElementSpec } from '../../../catalog';

/** Parts of the Coach marks element, in the order they appear. `value` fields are the actual values from CoachMarks. */
export const coachMarksSpecs: UiElementSpec[] = [
  {
    id: 'coach-marks',
    name: 'Coach marks',
    htmlTag: '<div role="dialog">',
    variant: 'Product tour · 3 steps',
    summary:
      'A short guided tour for new users: a card points at one control at a time, says what it’s for in a line, and moves on to the next when asked, while the rest of the app waits in the dark.',
    aliases: [
      'product tour',
      'onboarding tour',
      'walkthrough',
      'guided tour',
      'feature tour',
      'onboarding tooltips',
      'the popups that show you around',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Tour card',
        value: 'width: min(272px, 100% − 24px) · border-radius: 12px · an arrow on the control',
        plain: 'A small white card with a point on its edge aimed at the control it explains.',
      },
      {
        kind: 'behavior',
        term: 'Follows the spotlight',
        value: 'translate · 420ms',
        plain: 'At each Next the card glides with the spotlight to the next control rather than closing and reopening.',
      },
      {
        kind: 'behavior',
        term: 'Placement',
        value: 'below the control, or above where there’s no room',
        plain: 'The card sits under its control and flips above it near the bottom of the screen, its arrow turning to match.',
      },
      {
        kind: 'behavior',
        term: 'Keep it short',
        value: '3 steps',
        plain:
          'Three to five stops at most, each about one thing people can do right now. Longer tours get skipped, and what they taught is forgotten.',
      },
      {
        kind: 'behavior',
        term: 'Shown once',
        plain: 'Finished or skipped, the tour doesn’t come back by itself; a Help menu item can start it again.',
      },
    ],
    platforms: {
      ios: { name: 'Tips', api: 'TipKit TipView and .popoverTip(_:)' },
      android: { name: 'Rich tooltip', api: 'Jetpack Compose Material 3 TooltipBox with RichTooltip; no built-in tour' },
      web: { name: 'Product tour', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      { element: 'empty-state', when: 'To teach a feature where it’s first needed, in the empty space it will fill.' },
      { element: 'inline-alert', when: 'For a single tip or announcement that can sit in the page until dismissed.' },
      { element: 'modal', when: 'For one welcome message that needs no pointing at anything.' },
    ],
  },
  {
    id: 'coach-marks-beacon',
    name: 'Beacon',
    htmlTag: '<button aria-label="Start the tour">',
    variant: 'Pulsing dot on New page',
    summary:
      'A small pulsing dot on the control where the tour begins. It catches the eye without getting in the way, and the tour starts only when it’s clicked.',
    aliases: ['hotspot', 'pulsing dot', 'glowing dot'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Pulse',
        value: 'scale: 1 → 2.8 · opacity: 0.55 → 0 · 1.6s, repeating',
        plain: 'A ring keeps swelling out of the dot and fading, like a ripple, so the eye finds it.',
      },
      {
        kind: 'behavior',
        term: 'Invites, doesn’t interrupt',
        plain:
          'Nothing opens until the dot is clicked, so people who know their way around are never held up. Respect reduced motion by stopping the pulse.',
      },
    ],
  },
  {
    id: 'coach-marks-spotlight',
    name: 'Spotlight',
    htmlTag: '<div>',
    variant: 'Dimmed app with a cutout',
    summary:
      'Darkens the whole app except a rounded window around the control being explained, so there’s no doubt which one the card means.',
    aliases: ['dimmed overlay', 'highlight cutout', 'backdrop with a hole'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Cutout',
        value: 'box-shadow: 0 0 0 200vmax · border-radius: 9px · 4px around the control',
        plain:
          'A clear rounded box the size of the control plus a little room, cast by a shadow spread over everything else. In dark mode a faint light ring outlines it.',
      },
      {
        kind: 'appearance',
        term: 'Dim',
        value: { light: 'rgb(20 18 15 / 0.5)', dark: 'rgb(0 0 0 / 0.62)' },
        plain: 'Black at half strength in light mode and a little more in dark mode, enough to quiet the app without hiding it.',
      },
      {
        kind: 'behavior',
        term: 'Glides between stops',
        value: 'translate, width, height · 420ms',
        plain: 'The window slides and reshapes from one control to the next, so the eye travels with it.',
      },
    ],
  },
  {
    id: 'coach-marks-progress',
    name: 'Step count',
    htmlTag: '<span>',
    variant: '1 of 3',
    summary: 'Where in the tour this card is and how long the tour is, so people know what they’re agreeing to.',
    aliases: ['step counter', 'progress text', '1 of 3'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Step x of y',
        value: { light: '12px · 650 · #d9480f', dark: '12px · 650 · #ff8a4c' },
        plain: 'Small and bold in the accent color, at the top of the card; some tours use a row of dots instead.',
      },
    ],
  },
  {
    id: 'coach-marks-skip',
    name: 'Skip tour',
    htmlTag: '<button>',
    variant: 'Top right of the card',
    summary:
      'Ends the tour at any step. It’s always on the card, so nobody is stuck clicking through what they already know.',
    aliases: ['skip button', 'dismiss tour', 'close tour'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Always a way out',
        value: 'Skip tour · Esc',
        plain: 'Skip and Esc end the tour from any step and lift the dimming at once.',
      },
      {
        kind: 'appearance',
        term: 'Quiet link',
        value: '12px · gray',
        plain: 'Small gray text, there for whoever wants it without competing with Next.',
      },
    ],
  },
  {
    id: 'coach-marks-buttons',
    name: 'Back and Next',
    htmlTag: '<button>',
    variant: 'Next · Done on the last step',
    summary:
      'Move through the tour. Next is the filled button and turns into Done on the last step; Back is faded on the first, where there’s nowhere to go back to.',
    aliases: ['next button', 'previous button', 'tour navigation'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Next',
        value: { light: 'background: #d9480f · height: 28px', dark: 'background: #ff8a4c · height: 28px' },
        plain: 'The one filled button on the card, where the hand goes for the next step.',
      },
      {
        kind: 'behavior',
        term: 'Done ends it',
        plain: 'On the last step Next reads Done, and clicking it ends the tour and lifts the dimming.',
      },
      {
        kind: 'behavior',
        term: 'Focus in the card',
        plain: 'On the web, focus moves to the card at each step, so a keyboard user can go on with Enter and leave with Esc.',
      },
    ],
  },
];
