import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Boarding pass element, in the order they appear. `value` fields are the actual values from
 * BoardingPass.
 */
export const boardingPassSpecs: UiElementSpec[] = [
  {
    id: 'boarding-pass',
    name: 'Boarding pass',
    htmlTag: '<article>',
    variant: 'Wallet pass · gate change',
    summary:
      'A flight’s pass on the phone, laid out to be read in a hurry at the airport: the airports’ codes in large type, seat and gate at the top, the other details in two rows under them, and a code to scan at the gate. The airline can update it after it’s issued.',
    aliases: [
      'mobile boarding pass',
      'plane ticket on my phone',
      'digital ticket',
      'flight ticket with a qr code',
      'e-ticket',
      'wallet pass',
      'check-in pass',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Pass layout',
        value: '300px wide · border-radius: 14px · padding: 14px 16px 12px',
        plain:
          'Every boarding pass in the wallet shares one layout, header, route, details and code from top to bottom, so travelers know where to look on any airline’s pass.',
      },
      {
        kind: 'appearance',
        term: 'Airline’s colors',
        value: 'background: #2f4a43 · values: #f6f1e7 · labels: #a9c5b8, in both themes',
        plain:
          'The pass is the airline’s own design: one background, one text color and one label color it picks, which don’t change with the phone’s theme.',
      },
      {
        kind: 'behavior',
        term: 'Updates after it’s issued',
        value: 'the changed field turns over in 460ms · the notification slides in',
        plain:
          'The airline can push a new version of the pass at any time, so a gate change, a delay or a new seat shows on the pass itself instead of only in an email.',
      },
    ],
    platforms: {
      ios: { name: 'Boarding pass (Wallet pass)', api: 'PassKit PKPass with the boardingPass pass style' },
      android: { name: 'Boarding pass (Google Wallet)', api: 'Google Wallet API FlightClass and FlightObject' },
    },
    useInstead: [
      { element: 'wallet-card-stack', when: 'When people carry several passes and cards and first need to pick one.' },
      { element: 'split-flap', when: 'For a screen that lists many flights at once, like a departures board.' },
      { element: 'dynamic-island', when: 'To keep a flight’s live status in view while the person uses other apps.' },
    ],
  },
  {
    id: 'boarding-pass-header',
    name: 'Logo and header fields',
    htmlTag: '<header>',
    variant: 'Seat and gate',
    summary:
      'The top of the pass: the airline’s logo and name on the left, and on the right the two things people check most in the terminal, their seat and their gate.',
    aliases: ['pass header', 'airline logo and name', 'top of the ticket'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Logo text',
        value: 'mark 26px · airline name 16px semibold',
        plain: 'The airline’s mark and name sit top left, so its pass is easy to find among the others.',
      },
      {
        kind: 'appearance',
        term: 'Header fields',
        value: 'values 21px · labels 10.5px uppercase · right-aligned',
        plain:
          'The header is the strip that still shows when the pass is tucked into a stack of cards, so the fields that matter most at the airport go there.',
      },
    ],
  },
  {
    id: 'boarding-pass-gate',
    name: 'Gate',
    htmlTag: '<div>',
    variant: 'Changed field',
    summary:
      'The gate the flight leaves from, the field most likely to change. When it does, the old gate slides out, the new one slides in, and it’s marked for a moment so it’s noticed.',
    aliases: ['gate change', 'departure gate', 'updated field'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Value turns over',
        value: 'old value up and out, new one up and in · 8px · 460ms cubic-bezier(0.32, 0.72, 0, 1)',
        plain: 'The new gate replaces the old one in the same spot, so the eye sees that this value, and only this one, changed.',
      },
      {
        kind: 'appearance',
        term: 'Change highlight',
        value: 'color: #ffd27a · background: rgb(255 210 122 / 0.2) · fades over 1.4s',
        plain: 'A short amber mark draws the eye to the new gate, then fades into the pass’s own colors once it has been seen.',
      },
    ],
  },
  {
    id: 'boarding-pass-route',
    name: 'Primary fields',
    htmlTag: '<div>',
    variant: 'Airports with a plane',
    summary:
      'Where the flight goes from and to: each airport’s three-letter code in large type with its city over it, and a plane between them.',
    aliases: ['airport codes', 'departure and arrival airports', 'origin and destination'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Airport codes',
        value: '42px light · city 10.5px uppercase over each',
        plain: 'The codes are the biggest thing on the pass, as on the airport’s signs, so a glance confirms the right flight.',
      },
      {
        kind: 'appearance',
        term: 'Transit icon',
        value: 'plane 26px between the codes',
        plain:
          'The plane says it’s a flight and which way it goes. Passes for trains, buses and boats put their own vehicle there.',
      },
      {
        kind: 'appearance',
        term: 'Tear notches',
        value: '8px half-circles cut from both sides, under the codes',
        plain:
          'Notches like a paper boarding pass’s tear line split the pass in two: where the flight goes above, the details below.',
      },
    ],
  },
  {
    id: 'boarding-pass-fields',
    name: 'Secondary and auxiliary fields',
    htmlTag: '<dl>',
    variant: 'Two rows',
    summary:
      'The rest of what’s needed at the airport, in two rows: when boarding starts, when the flight leaves, the boarding group and the flight number, then the passenger, the date and the class.',
    aliases: ['flight details', 'boarding time', 'boarding group'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Labeled fields',
        value: 'label 10.5px semibold uppercase · letter-spacing: 0.05em · value 15px',
        plain: 'Each value has a small, spaced-out label over it that names it without competing with it.',
      },
      {
        kind: 'appearance',
        term: 'Spread across the row',
        value: 'display: flex · justify-content: space-between',
        plain: 'Each row’s fields fill the width of the pass, first at the left edge and last at the right.',
      },
    ],
  },
  {
    id: 'boarding-pass-barcode',
    name: 'Barcode',
    htmlTag: '<img>',
    variant: '2D code with alt text',
    summary:
      'The code the gate scanner reads, on a white square, with the booking reference printed under it for when a scanner can’t read the screen.',
    aliases: ['qr code', 'scan code', 'aztec code'],
    concepts: [
      {
        kind: 'appearance',
        term: '2D barcode',
        value: '25 × 25 modules · 96px · black on white · padding: 8px',
        plain:
          'Scanners need dark marks on a light ground, so the code keeps its white square whatever the pass’s color.',
      },
      {
        kind: 'appearance',
        term: 'Alt text',
        value: 'booking reference under the code · 11px · letter-spacing: 0.12em',
        plain: 'An agent can type the reference in by hand if the scan fails.',
      },
    ],
  },
  {
    id: 'boarding-pass-notification',
    name: 'Change notification',
    htmlTag: '<div>',
    variant: 'Banner',
    summary:
      'The notification that arrives when the airline updates the pass, with the airline’s icon and a message that says what changed, so the traveler knows without opening the pass.',
    aliases: ['push notification', 'gate change alert', 'banner at the top'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Notification banner',
        value: {
          light: 'background: rgb(246 246 246 / 0.84) · backdrop-filter: blur(20px) · border-radius: 22px',
          dark: 'background: rgb(40 40 42 / 0.84) · backdrop-filter: blur(20px) · border-radius: 22px',
        },
        plain: 'A frosted banner over the top of the screen: the sender’s icon, its name, when, and the message.',
      },
      {
        kind: 'behavior',
        term: 'Change message',
        value: '“Gate changed to %@.”',
        plain:
          'Each field on the pass carries its own message, with %@ standing for the new value, so the phone can say exactly what changed.',
      },
      {
        kind: 'behavior',
        term: 'Slides in and out',
        value: 'in 560ms cubic-bezier(0.32, 0.72, 0, 1) · stays 3.4s · out 340ms',
        plain: 'It drops in from the top, stays long enough to read, and slides back up on its own.',
      },
    ],
  },
];
