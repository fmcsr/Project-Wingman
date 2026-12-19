import type { UiElementSpec } from '../../../catalog';
import { IOS_SPRINGS } from '../../../motion';

/** SwiftUI's springs as the specs quote them: the response in seconds and the bounce. */
const spring = ({ duration, bounce }: { duration: number; bounce: number }) =>
  `spring, ${duration}s, bounce ${bounce}`;

const SMOOTH = `${spring(IOS_SPRINGS.smooth)} (SwiftUI .smooth)`;
const SNAPPY = `${spring(IOS_SPRINGS.snappy)} (SwiftUI .snappy)`;
const BOUNCY = `${spring(IOS_SPRINGS.bouncy)} (SwiftUI .bouncy)`;

/**
 * Parts of the Streak element, in the order they appear. `value` fields are the actual values from Streak, and its
 * springs are the ones the demo runs.
 */
export const streakSpecs: UiElementSpec[] = [
  {
    id: 'streak',
    name: 'Streak',
    htmlTag: '<div>',
    variant: 'Gray → lit · 6 → 7 days',
    summary:
      'How many days in a row the daily goal has been met, with a flame that lights once today’s is done. The moment the goal is met the gray flame lights and grows, the count rolls up by one and today’s dot fills, one after another. Until then the gray flame is a gentle nudge that today still counts.',
    aliases: [
      'day streak',
      'daily streak',
      'streak counter',
      'habit streak',
      'keep the streak going',
      'streak reward',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Lighting up',
        value: `flame grows on ${BOUNCY} · count rolls 150ms later on ${SNAPPY} · today’s dot pops 300ms later`,
        plain:
          'Three answers in quick order rather than all at once: the flame flares, the number goes up and today joins the week, so the eye follows the streak from the flame to the day.',
      },
      {
        kind: 'behavior',
        term: 'Once a day',
        value: 'when the goal is met · not on every lesson after it',
        plain:
          'It plays on the one action that keeps the streak going; anything more that day just adds minutes, so the moment stays a reward rather than a reflex.',
      },
      {
        kind: 'behavior',
        term: 'Gray until it counts',
        value: 'unlit flame and an open ring for today until the goal is met',
        plain:
          'Before the goal is met, the streak isn’t lost, just not yet kept: gray, not red, so it reminds without scolding.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'no growing, rolling or popping · the flame, the count and the dot change with a short fade',
        plain: 'The streak still lights up when the goal is met; nothing moves to get there.',
      },
      {
        kind: 'appearance',
        term: 'Colors',
        value: {
          light: 'orange #e8590c for what’s lit and done · gray #d1d1d6 and #ececf0 for the rest · card #fff',
          dark: 'orange #ff8a3d for what’s lit and done · gray #48484a and #2c2c2e for the rest · card #1c1c1e',
        },
        plain: 'One color for the streak and the days that made it; everything still to come is gray.',
      },
    ],
    platforms: {
      ios: {
        name: 'Streak',
        api: 'Custom view; no built-in component (.contentTransition(.numericText(value:)) rolls the count)',
      },
      android: {
        name: 'Streak',
        api: 'Custom view; no built-in component (Jetpack Compose AnimatedContent rolls the count)',
      },
      web: { name: 'Streak', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      {
        element: 'calendar-heatmap',
        when: 'When the history matters more than the current run: a year of days shows busy spells and breaks, not just how many in a row.',
      },
      {
        element: 'activity-rings',
        when: 'When a day has several goals to close, like moving, exercising and standing: a ring for each.',
      },
      {
        element: 'celebration',
        when: 'When something is finished for good, like a project, rather than kept up day after day.',
      },
    ],
  },
  {
    id: 'streak-flame',
    name: 'Flame',
    htmlTag: '<svg>',
    variant: 'Gray → lit',
    summary:
      'The streak’s symbol, drawn for this card: gray while today’s goal is open, orange with a lighter core once it’s met.',
    aliases: ['lit flame', 'flame symbol', 'streak fire'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Flare',
        value: `scale 0.84 → 1 from its base on ${BOUNCY} · the lit flame fades in over 200ms`,
        plain: 'It grows from its base and overshoots a little before it settles, like a flame catching.',
      },
      {
        kind: 'appearance',
        term: 'Drawing',
        value: {
          light: '40×48px · #e8590c, core #ffb23e · unlit #d1d1d6, core #e5e5ea',
          dark: '40×48px · #ff8a3d, core #ffc46b · unlit #48484a, core #3a3a3c',
        },
        plain: 'Two flat shapes, the flame and its core, with a smaller tongue at the left; no gradient and no glow.',
      },
    ],
  },
  {
    id: 'streak-days',
    name: 'Day count',
    htmlTag: '<span>',
    variant: '6 → 7',
    summary:
      'How many days in a row, in large rounded figures with “day streak” under them. The number rolls up by one when today counts.',
    aliases: ['streak number', 'number of days', 'days counter'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Roll',
        value: `6 slides up and out as 7 comes in from below · ${SNAPPY}, 150ms after the flame · faded at the edges`,
        plain:
          'The new number arrives from below, the way a counter goes up, so it reads as one more rather than a different number.',
      },
      {
        kind: 'appearance',
        term: 'Figures',
        value: '40px rounded, bold · tabular figures · label 15px semibold',
        plain: 'Big and friendly, so the count is the first thing on the card.',
      },
    ],
  },
  {
    id: 'streak-week',
    name: 'This week',
    htmlTag: '<ol>',
    variant: 'Mon–Thu done · Fri today · Sat–Sun to come',
    summary:
      'The week as seven dots under their letters: a check for each day the goal was met, a ring for today and gray for the days still to come.',
    aliases: ['week row', 'days of the week', 'weekly check-ins'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Today fills',
        value: `fill scale 0.5 → 1 on ${BOUNCY}, 300ms after the flame · check draws on ${SMOOTH}`,
        plain: 'Today’s ring fills from the middle with a small pop and its check draws, joining the days already done.',
      },
      {
        kind: 'appearance',
        term: 'Dots',
        value: {
          light: '26px · done #e8590c, check #fff · today 2px ring · to come #ececf0',
          dark: '26px · done #ff8a3d, check #1c1c1e · today 2px ring · to come #2c2c2e',
        },
        plain: 'Today’s letter is orange too, so it’s clear which dot is today before it fills.',
      },
    ],
  },
  {
    id: 'streak-goal',
    name: 'Daily goal',
    htmlTag: '<progress>',
    variant: '12 → 15 of 15 min',
    summary:
      'What keeps the streak: today’s minutes against the goal, as a thin bar. Filling it is what lights the flame.',
    aliases: ['goal bar', 'daily goal progress', 'minutes today'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Fills',
        value: '12 → 15 min, a minute at a time · scaleX, 260ms linear per minute · Today’s goal → Goal met',
        plain: 'The last minutes go in steadily, and the label says the goal is met as the bar reaches the end.',
      },
      {
        kind: 'appearance',
        term: 'Bar',
        value: {
          light: '6px · border-radius: 3px · #e8590c on #ececf0',
          dark: '6px · border-radius: 3px · #ff8a3d on #2c2c2e',
        },
        plain: 'Thin and quiet under the week: it’s the way there, not the reward.',
      },
    ],
  },
];
