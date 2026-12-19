import type { UiElementSpec } from '../../../catalog';
import { IOS_SPRINGS } from '../../../motion';

const { smooth, bouncy } = IOS_SPRINGS;
const SMOOTH = `spring, ${smooth.duration}s, bounce ${smooth.bounce} (SwiftUI .smooth)`;

/**
 * Parts of the Order tracker element, in the order they appear. `value` fields are the actual values from
 * OrderTracker, and its springs are the ones OrderTracker moves with.
 */
export const orderTrackerSpecs: UiElementSpec[] = [
  {
    id: 'order-tracker',
    name: 'Order tracker',
    htmlTag: '<ol>',
    variant: 'Placed → preparing → on the way → delivered',
    summary:
      'A delivery order’s steps, moving on by themselves as the order does: the line fills down to each new step and its dot pulses once. A glance says where the order is and that it’s still moving, which makes the wait feel shorter and saves opening the app to check.',
    aliases: [
      'delivery tracker',
      'order status',
      'where is my order',
      'live order tracking',
      'pizza tracker',
      'delivery progress bar',
      'the steps that fill in while you wait for food',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Steps that move on their own',
        value: 'Order placed · Preparing · On the way · Delivered',
        plain:
          'Unlike a form’s steps, nobody presses Next: a step is reached when the restaurant or the courier does something, and the screen catches up by itself.',
      },
      {
        kind: 'behavior',
        term: 'Line fill',
        value: `scaleY down to the step reached · ${SMOOTH}`,
        plain: 'The accent line grows down to the new step and settles without overshooting, so the eye follows it to where the order is now.',
      },
      {
        kind: 'behavior',
        term: 'Pulse once',
        value: `dot pops from 0.5 on a spring, ${bouncy.duration}s, bounce ${bouncy.bounce} · a disc grows 1 → 2.8× and fades from 0.45 · ${SMOOTH}`,
        plain:
          'The new step’s dot pops in and sends out a single soft ring: enough to catch the eye when the screen changes, without blinking for as long as you watch.',
      },
      {
        kind: 'behavior',
        term: 'Delivered',
        value: `last dot grows to 1.6× · the check draws, stroke-dashoffset 1 → 0 · ${SMOOTH}`,
        plain:
          'The last dot grows into a check and the label over the time says when it arrived, so the end looks finished rather than stopped.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'no pulse or pop · the line, the time and the check change in place',
        plain:
          'When people turn motion down, each new step simply appears filled in. The courier’s dot still follows the real location, since where it is is information, not decoration.',
      },
      {
        kind: 'behavior',
        term: 'Outside the app',
        value: 'iOS Live Activity · Android Live Update',
        plain:
          'The same steps follow the order onto the Lock Screen: a Live Activity on an iPhone (in the Dynamic Island too), a progress notification promoted to a Live Update on Android, updated by the app or by push.',
      },
      {
        kind: 'appearance',
        term: 'Dots and line',
        value: {
          light: '12px dots · 2px line · #e8590c over #e5e5ea · halo rgb(232 89 12 / 0.18)',
          dark: '12px dots · 2px line · #ff8a3d over #3a3a3c · halo rgb(255 138 61 / 0.24)',
        },
        plain:
          'Rings for the steps ahead and filled dots for the ones reached, with a soft halo around the current one, joined by a thin line.',
      },
    ],
    platforms: {
      ios: { name: 'Live Activity', api: 'ActivityKit, with WidgetKit ActivityConfiguration' },
      android: {
        name: 'Live Update',
        api: 'Notification.ProgressStyle with Point and Segment, and setRequestPromotedOngoing(true) (Android 16)',
      },
      web: { name: 'Order tracker', api: 'Custom component; no built-in one (an <ol> with aria-current="step")' },
    },
    useInstead: [
      {
        element: 'progress-stepper',
        when: 'When people move through the steps themselves, like the parts of a sign-up form.',
      },
      {
        element: 'dynamic-island',
        when: 'To keep the order in view on an iPhone while people use other apps: the Live Activity around the camera.',
      },
      {
        element: 'progress-indicator',
        when: 'When only how far along it is matters, like an upload, with no steps or places to show.',
      },
    ],
  },
  {
    id: 'order-tracker-map',
    name: 'Live map',
    variant: 'Route from the restaurant to the door',
    summary:
      'The neighborhood with the route the order takes, from the restaurant to the door. It shows where the order is, which a list of steps can’t.',
    aliases: ['delivery map', 'tracking map', 'route map'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Route',
        value: {
          light: 'stroke: #e8590c, 4.5px · over a #fff casing, 8px',
          dark: 'stroke: #ff8a3d, 4.5px · over a #16181b casing, 8px',
        },
        plain: 'The way along the streets in the accent, over a casing so it stands out on any street.',
      },
      {
        kind: 'appearance',
        term: 'Markers',
        value: '22px · border-radius: 6px · ink',
        plain: 'The restaurant and the home as small dark squares with a symbol, the two ends of the route.',
      },
    ],
  },
  {
    id: 'order-tracker-courier',
    name: 'Courier',
    variant: 'Rides the route',
    summary:
      'The courier’s dot. It pops in at the restaurant when the order is picked up and glides to the door between the location updates the app receives.',
    aliases: ['driver dot', 'courier location', 'moving dot on the map'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Glide between updates',
        value: 'translate, linear · each leg its share of the 3.2s ride',
        plain:
          'It moves at an even speed from corner to corner, the way a tracking map smooths the jumps between two reported locations.',
      },
      {
        kind: 'behavior',
        term: 'Appear',
        value: `scale 0.4 → 1 · spring, ${bouncy.duration}s, bounce ${bouncy.bounce} (SwiftUI .bouncy)`,
        plain: 'It pops in on the restaurant’s marker as the courier picks the order up.',
      },
      {
        kind: 'appearance',
        term: 'Dot',
        value: '18px · 3px white ring · box-shadow: 0 1px 4px rgb(0 0 0 / 0.35)',
        plain: 'An accent dot in a white ring, which reads on the map in both themes.',
      },
    ],
  },
  {
    id: 'order-tracker-eta',
    name: 'Arrival time',
    variant: '7:52 → 7:48 PM',
    summary:
      'When the order should arrive, in large figures. When the estimate changes, only the digits that change roll, down for sooner, so the change is caught without reading the time again.',
    aliases: ['ETA', 'estimated arrival', 'delivery time'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Numeric roll',
        value: `.contentTransition(.numericText(countsDown: true)) · ${SMOOTH} · 250ms after the step`,
        plain:
          'The new figures come down from above as the old ones fall away and fade, a beat after the step changes, so the two changes don’t compete.',
      },
      {
        kind: 'appearance',
        term: 'Figures',
        value: '28px · font-weight: 700 · tabular-nums · label 13px',
        plain: 'Bold figures of equal width, so the time doesn’t shift sideways as digits change; a small label says what the time is.',
      },
    ],
  },
  {
    id: 'order-tracker-line',
    name: 'Progress line',
    variant: 'Fills down to the step reached',
    summary: 'The thin line joining the steps. Its accent part grows down to the step the order has reached.',
    aliases: ['progress track', 'connector line'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Fill',
        value: `scaleY 0 → ⅓ → ⅔ → 1 · transform-origin: top · ${SMOOTH}`,
        plain: 'It grows from the top rather than being redrawn, so it reads as the same line getting longer.',
      },
    ],
  },
  {
    id: 'order-tracker-step',
    name: 'Current step',
    htmlTag: '<li aria-current="step">',
    variant: 'Halo · bold label · time reached',
    summary:
      'The step the order is at: a filled dot with a soft halo, its label in bold and the time it was reached. It pops in and pulses once when the order gets there.',
    aliases: ['current status', 'active step'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Halo',
        value: {
          light: 'box-shadow: 0 0 0 4px rgb(232 89 12 / 0.18)',
          dark: 'box-shadow: 0 0 0 4px rgb(255 138 61 / 0.24)',
        },
        plain: 'A soft ring that stays around the current dot after the pulse, so the step stands out without moving.',
      },
    ],
  },
];
