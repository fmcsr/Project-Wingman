import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Invisible ink element, in the order they appear. `value` fields are the actual values from
 * InvisibleInk.
 */
export const invisibleInkSpecs: UiElementSpec[] = [
  {
    id: 'invisible-ink',
    name: 'Invisible ink',
    htmlTag: '<div>',
    variant: 'Message bubble · swipe to reveal',
    summary:
      'A message hidden under a cloud of moving specks until the reader swipes over it. The text shows only where the finger passes, and the specks drift back a moment later, so a spoiler or a surprise isn’t read by accident.',
    aliases: [
      'spoiler text',
      'hidden message',
      'scratch to reveal',
      'secret message',
      'sparkly hidden text',
      'spoiler tag',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Swipe to reveal',
        value: 'clears within half the text’s height plus 10px of the finger’s path, with a soft edge',
        plain: 'Only the part under the finger shows, so the reader decides how much to see, and when.',
      },
      {
        kind: 'behavior',
        term: 'The ink comes back',
        value: 'clear for 1.2s after the finger passes, then filled back in over 1s',
        plain: 'The message hides itself again on its own, so it stays a secret on a screen someone else might see.',
      },
      {
        kind: 'appearance',
        term: 'One canvas',
        value: '<canvas> over the text · redrawn every frame · about one speck per 4px² of each line',
        plain:
          'A single canvas paints the bubble’s color and all the specks over the text and wipes them away where the finger passes, so a thousand specks stay cheap to draw.',
      },
    ],
    platforms: {
      ios: { name: 'Invisible Ink', api: 'Custom view; no built-in component (Core Animation CAEmitterLayer)' },
      android: { name: 'Spoiler', api: 'Custom view; no built-in component' },
      web: { name: 'Spoiler', api: 'Custom; no built-in component (HTML <canvas>)' },
    },
    useInstead: [
      {
        element: 'accordion',
        when: 'To hold back a longer passage, like an ending or a solution, behind a heading people choose to open.',
      },
    ],
  },
  {
    id: 'invisible-ink-specks',
    name: 'Ink',
    htmlTag: '<canvas>',
    variant: 'Drifting specks',
    summary:
      'The specks that cover the text: about a thousand tiny dots in the text’s own color, gathered in the shape of its lines and drifting and twinkling over them, so it’s plain a message is there but it can’t be read.',
    aliases: ['sparkles over text', 'particle cover', 'glitter on a message'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Specks in the text’s color',
        value: {
          light: '0.9–1.4px specks of #000 over #e9e9eb',
          dark: '0.9–1.4px specks of #fff over #262628',
        },
        plain: 'Dark specks on the light bubble and light ones on the dark, the same contrast as the text they hide.',
      },
      {
        kind: 'behavior',
        term: 'Drift and twinkle',
        value: '2–8px/s in every direction, within its line · opacity 35–100% of each speck’s own',
        plain: 'Each speck wanders and flickers at its own pace, so the cover never settles into a shape that could be read.',
      },
    ],
  },
  {
    id: 'invisible-ink-label',
    name: 'Effect label',
    htmlTag: '<span>',
    variant: 'Sent with Invisible Ink',
    summary:
      'A small gray line under the message naming the effect it was sent with, so it’s clear the text is hidden on purpose.',
    aliases: ['message effect name', 'sent with effect', 'bubble effect label'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Under the bubble',
        value: {
          light: '11px · rgb(60 60 67 / 0.6) · 4px below, in line with the text',
          dark: '11px · rgb(235 235 245 / 0.6) · 4px below, in line with the text',
        },
        plain: 'Quiet enough not to compete with the message, close enough to read as part of it.',
      },
    ],
  },
];
