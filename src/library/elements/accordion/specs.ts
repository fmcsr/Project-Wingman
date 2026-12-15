import type { UiElementSpec } from '../../../catalog';

/** Parts of the Accordion element, in the order they appear. `value` fields are the actual values from Accordion. */
export const accordionSpecs: UiElementSpec[] = [
  {
    id: 'accordion',
    name: 'Accordion',
    htmlTag: '<details name="shipping">',
    variant: 'FAQ · one open at a time',
    summary:
      'A list of questions that open in place to show their answers, so a page can hold many of them without a long scroll. Here only one answer is open at a time: opening another closes it.',
    aliases: [
      'FAQ',
      'collapsible sections',
      'expandable list',
      'dropdown questions',
      'show and hide panels',
      'toggle list',
      'the questions that open when you click them',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'One at a time',
        value: '<details name="…"> · Radix type="single"',
        plain:
          'Opening a question closes the one that was open, so the list stays short and the open answer is always the one you asked for. In HTML, giving every <details> the same name does it with no script.',
      },
      {
        kind: 'behavior',
        term: 'Many open',
        value: 'type="multiple"',
        plain:
          'The other way: each question opens and closes on its own. Better when people compare answers or work down a list of steps.',
      },
      {
        kind: 'appearance',
        term: 'Hairline list',
        value: {
          light: '15px 600 questions · 1px #d2d2d7 lines',
          dark: '15px 600 questions · 1px #424245 lines',
        },
        plain: 'No boxes or shadows: bold questions between thin lines, so the page reads as one list.',
      },
      {
        kind: 'behavior',
        term: 'Deep link',
        value: '/help#returns',
        plain:
          'A link with a question’s anchor opens that question and scrolls to it, so support can send people straight to an answer.',
      },
    ],
    platforms: {
      ios: { name: 'Disclosure group', api: 'SwiftUI DisclosureGroup' },
      android: {
        name: 'Expandable list',
        api: 'Custom view; no built-in component (Jetpack Compose AnimatedVisibility)',
      },
      web: { name: 'Accordion', api: 'HTML <details name> and <summary>, or shadcn/ui Accordion (Radix)' },
    },
    useInstead: [
      {
        element: 'animated-tabs',
        when: 'For a few sections of the same weight that people switch between rather than read down.',
      },
      {
        element: 'scrollspy',
        when: 'For long content read from top to bottom: leave it all open, with a list of its sections beside it.',
      },
      { element: 'popover', when: 'To explain one term or field right where it is, without a list of questions.' },
    ],
  },
  {
    id: 'accordion-trigger',
    name: 'Trigger',
    htmlTag: '<summary>',
    variant: 'Question · the whole row',
    summary:
      'The question’s row. A click anywhere on it opens or closes its answer, and it’s a real button, so keyboards and screen readers can use it too.',
    aliases: ['question', 'accordion header', 'accordion title', 'the clickable row'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Full-width hit area',
        value: 'padding: 13px 0 · 15px/20px 600',
        plain:
          'The whole row is the target, not just the words or the chevron, so it’s easy to hit with a thumb as well as a pointer.',
      },
      {
        kind: 'behavior',
        term: 'aria-expanded',
        value: 'false → true',
        plain:
          'Tells screen readers whether the answer under it is open. <summary> says it by itself; a custom button sets it, with aria-controls naming its panel.',
      },
      {
        kind: 'behavior',
        term: 'Hover color',
        value: { light: 'color: #1d5fd1 · 150ms', dark: 'color: #5a9cff · 150ms' },
        plain: 'The question turns link blue under the pointer, a hint that it does something.',
      },
      {
        kind: 'behavior',
        term: 'Keyboard',
        value: 'Tab · Enter or Space',
        plain: 'Tab moves from question to question, and Enter or Space opens or closes the one in focus.',
      },
    ],
  },
  {
    id: 'accordion-chevron',
    name: 'Chevron',
    htmlTag: '<svg aria-hidden="true">',
    variant: 'Points down · turns over when open',
    summary:
      'The small arrow at the end of each row. Pointing down, it says there’s more under the question; turned over, that the answer is open.',
    aliases: ['arrow', 'caret', 'disclosure indicator', 'the little arrow on the right'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Turns over',
        value: 'rotate: 180deg · 250ms',
        plain: 'It turns as the answer opens and back as it closes, in step with the panel.',
      },
      {
        kind: 'appearance',
        term: 'Quiet icon',
        value: { light: '16px · stroke: #6e6e73', dark: '16px · stroke: #a1a1a6' },
        plain: 'Thin and gray, so it doesn’t compete with the questions; it turns blue with its row under the pointer.',
      },
      {
        kind: 'appearance',
        term: 'Plus and minus',
        value: '+ → −',
        plain: 'Some sites use a plus that becomes a minus instead. It works the same way; one kind of icon per site.',
      },
    ],
  },
  {
    id: 'accordion-panel',
    name: 'Panel',
    htmlTag: '<div role="region">',
    variant: 'Answer · height animates',
    summary:
      'The answer under its question, there only while the question is open. Its height grows from nothing to the answer’s own and pushes the questions below it down.',
    aliases: ['answer', 'accordion content', 'expanded section', 'the text that drops down'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Height animation',
        value: 'grid-template-rows: 0fr → 1fr · 280ms',
        plain:
          'Height can’t animate to “auto”, so the panel is a grid row that goes from 0fr to 1fr and grows to whatever the answer needs. Newer browsers can also animate to auto with interpolate-size.',
      },
      {
        kind: 'behavior',
        term: 'Fade in',
        value: 'opacity 0 → 1 · 90ms behind',
        plain: 'The text fades in a beat after the panel starts to grow, so it never shows cut in half.',
      },
      {
        kind: 'appearance',
        term: 'Secondary text',
        value: { light: '14px/20px · #6e6e73', dark: '14px/20px · #a1a1a6' },
        plain: 'Gray and a size smaller than the question, so questions and answers are easy to tell apart.',
      },
      {
        kind: 'behavior',
        term: 'Find in page',
        value: 'hidden="until-found"',
        plain: 'A closed answer can still be found with the browser’s Find; a match opens its question.',
      },
    ],
  },
  {
    id: 'accordion-divider',
    name: 'Divider',
    htmlTag: '<hr>',
    variant: '1px hairline',
    summary: 'The thin line between questions: it marks where one ends and the next begins, open or closed.',
    aliases: ['separator', 'hairline', 'rule', 'the line between questions'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Hairline',
        value: { light: '1px · #d2d2d7', dark: '1px · #424245' },
        plain: 'A light gray line across the full width, with one above the first question to close the list off.',
      },
      {
        kind: 'behavior',
        term: 'Moves with the answer',
        plain: 'It sits under the answer, so it slides down as the panel opens and back up as it closes.',
      },
    ],
  },
];
