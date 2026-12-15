import type { UiElementSpec } from '../../../catalog';

/** Parts of the Inline alert element, in the order they appear. `value` fields are the actual values from InlineAlert. */
export const inlineAlertSpecs: UiElementSpec[] = [
  {
    id: 'inline-alert',
    name: 'Inline alert',
    htmlTag: '<div role="status">',
    variant: 'Warning · in the payment section',
    summary:
      'A message set right in the page, next to what it’s about: here, that the card on file expires this month, with a link to update it.',
    aliases: [
      'banner',
      'callout',
      'notice',
      'section message',
      'inline message',
      'the yellow box',
      'warning bar',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Tones',
        value: {
          light: 'info #e3f1ff · success #def7e4 · warning #fff5cc · error #ffebe8',
          dark: 'info rgb(56 139 253 / 0.12) · success rgb(46 160 67 / 0.15) · warning rgb(187 128 9 / 0.15) · error rgb(248 81 73 / 0.11)',
        },
        plain:
          'Blue for information, green for success, yellow for a warning, red for an error, each with its own icon, so the color is never the only signal.',
      },
      {
        kind: 'behavior',
        term: 'Next to what it’s about',
        value: 'inside its section',
        plain:
          'The card’s warning sits above the card and the email’s error under the email field, so it’s clear what each one means without reading twice.',
      },
      {
        kind: 'behavior',
        term: 'Stays until handled',
        value: 'no timer · role="alert" for errors',
        plain:
          'Unlike a toast it doesn’t go away by itself. It stays until the problem is fixed or it’s closed, and screen readers read errors out right away.',
      },
      {
        kind: 'appearance',
        term: 'Banner box',
        value: 'padding: 10px 12px · border: 1px · border-radius: 6px',
        plain: 'A tinted box with a hairline of the same hue, as wide as the section it belongs to.',
      },
      {
        kind: 'behavior',
        term: 'Changes in place',
        value: 'warning → success · error → info · 200ms',
        plain:
          'When the problem is solved, the same box turns into the good news, then folds away when closed, so the page doesn’t jump around.',
      },
    ],
    platforms: {
      android: { name: 'Banner', api: 'Custom view; no built-in component' },
      web: { name: 'Alert', api: 'shadcn/ui Alert with AlertTitle and AlertDescription' },
    },
    useInstead: [
      {
        element: 'toast-stack',
        when: 'For a quick confirmation that needs nothing more, like “Link copied”: it shows for a moment and goes.',
      },
      {
        element: 'alert-dialog',
        when: 'When people must answer before going on, like confirming they want to delete something.',
      },
    ],
  },
  {
    id: 'inline-alert-icon',
    name: 'Tone icon',
    htmlTag: '<svg aria-hidden="true">',
    variant: 'Warning triangle · 16px',
    summary: 'The symbol at the start of the alert that says what kind of message it is before a word is read.',
    aliases: ['status icon', 'alert icon', 'the warning sign'],
    concepts: [
      {
        kind: 'appearance',
        term: 'One shape per tone',
        value: 'i · check · triangle · x',
        plain:
          'An i in a circle for information, a check for success, a triangle for a warning and an x for an error: people who can’t tell the colors apart still see the difference.',
      },
      {
        kind: 'appearance',
        term: 'Tone color',
        value: {
          light: 'info #0b64d0 · success #1d7b3b · warning #8c6100 · error #cc2a2a',
          dark: 'info #4c9bfa · success #46bd58 · warning #d39e26 · error #f6615a',
        },
        plain: 'Drawn in a deeper shade of the tint, so it stands out against the box.',
      },
    ],
  },
  {
    id: 'inline-alert-title',
    name: 'Title',
    htmlTag: '<strong>',
    variant: 'Your card expires this month',
    summary: 'What happened, in a few words: the line people read first and often the only one.',
    aliases: ['alert title', 'alert heading', 'the first line'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Semibold',
        value: 'font-size: 13px · font-weight: 600',
        plain: 'The same size as the page’s text, only bolder, so it reads as the message’s heading.',
      },
      {
        kind: 'behavior',
        term: 'Says what happened',
        value: 'Card updated · Couldn’t save the email',
        plain: 'Plain words about the situation, not a code or a generic “Error”.',
      },
    ],
  },
  {
    id: 'inline-alert-text',
    name: 'Description',
    htmlTag: '<p>',
    variant: 'One line · what to do',
    summary: 'One line under the title that says why it matters or what to do about it.',
    aliases: ['message', 'alert body', 'details'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Body text',
        value: { light: '12.5px · color: #1f2328', dark: '12.5px · color: #f0f6fc' },
        plain: 'In the page’s own ink rather than the tone’s color, so it stays easy to read on the tint.',
      },
      {
        kind: 'behavior',
        term: 'What to do next',
        value: 'Update it to keep your plan running.',
        plain: 'It turns the title into a next step, and says what happens if nobody acts.',
      },
    ],
  },
  {
    id: 'inline-alert-action',
    name: 'Action link',
    htmlTag: '<a href>',
    variant: 'Update card · Try again',
    summary: 'The fix, right inside the message: one link that does what the text asks for.',
    aliases: ['alert action', 'call to action', 'the blue link'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Link',
        value: { light: 'color: #0a64d6 · font-weight: 600', dark: 'color: #4a96f8 · font-weight: 600' },
        plain: 'Blue and semibold, underlined under the pointer, on its own line under the text.',
      },
      {
        kind: 'behavior',
        term: 'One fix',
        value: 'one action at most',
        plain:
          'A single, specific next step. Here it updates the card, and on the error it tries the save again.',
      },
    ],
  },
  {
    id: 'inline-alert-dismiss',
    name: 'Close button',
    htmlTag: '<button aria-label="Dismiss">',
    variant: '× · top right',
    summary: 'Closes the message once it has been read; the box folds away and the page closes the gap.',
    aliases: ['dismiss', 'close icon', 'the x'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Icon button',
        value: '24px · 16px × · border-radius: 6px',
        plain: 'A small gray × in the corner that gets a gray square behind it under the pointer.',
      },
      {
        kind: 'behavior',
        term: 'Hides, doesn’t fix',
        value: 'folds shut · 260ms',
        plain:
          'Closing only hides the message. A warning that still applies, like a card about to expire, comes back on the next visit.',
      },
    ],
  },
];
