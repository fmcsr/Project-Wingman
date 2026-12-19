import type { UiElementSpec } from '../../../catalog';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';

const OPEN = `${MATERIAL_DURATION.medium1}ms, ${MATERIAL_EASING.emphasizedDecelerate}`;
const CLOSE = `${MATERIAL_DURATION.short4}ms, ${MATERIAL_EASING.emphasizedAccelerate}`;
const FADE_IN = `${MATERIAL_DURATION.short3}ms, ${MATERIAL_EASING.standardDecelerate}`;
const FADE_OUT = `${MATERIAL_DURATION.short3}ms, ${MATERIAL_EASING.standardAccelerate}`;

/**
 * Parts of the Expanding search element, in the order they appear. `value` fields are the actual values from
 * ExpandingSearch, and its timing is the one ExpandingSearch runs.
 */
export const expandingSearchSpecs: UiElementSpec[] = [
  {
    id: 'expanding-search',
    name: 'Expanding search',
    htmlTag: '<input type="search">',
    variant: 'Icon → field across the header',
    summary:
      'Search that waits as an icon and opens into a field across the header when it’s needed. The field grows out of the icon that was clicked, so it’s clear where it came from, and the other items step aside rather than vanish, so the header is still there to come back to.',
    aliases: [
      'search icon that expands',
      'collapsible search',
      'search toggle',
      'search overlay',
      'expandable search field',
      'magnifying glass that opens a search box',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Grow from the icon',
        value: `clip-path from the 32px icon to the header’s width · ${OPEN}`,
        plain:
          'The field’s outline opens leftward out of the icon as its fill fades in, and the magnifier rides along to the field’s start. It moves fast at first and slows into place, so it feels quick without a jolt at the end.',
      },
      {
        kind: 'behavior',
        term: 'Make room',
        value: `the name and links fade and slide 12px away · ${FADE_OUT} · 15ms apart, nearest first`,
        plain: 'The header’s other items leave one after another, starting next to the icon, as if the field were pushing them aside.',
      },
      {
        kind: 'behavior',
        term: 'Ready to type',
        value: `the caret and the placeholder fade in, ${FADE_IN}, 150ms in · keys every 95ms`,
        plain: 'The field takes the focus as it opens, so people can type straight away; the caret says where the letters will go.',
      },
      {
        kind: 'behavior',
        term: 'Close',
        value: `the field shrinks back into the icon · ${CLOSE} · the header’s items return after 100ms`,
        plain:
          'Cancel undoes the opening in reverse and a little quicker, speeding up as it goes, so leaving feels lighter than arriving.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'no growing or sliding · the open field crossfades in over the header, 150ms',
        plain: 'When people turn motion down, the field and Cancel simply fade in where the header’s items were.',
      },
      {
        kind: 'appearance',
        term: 'Field',
        value: {
          light: 'background: #ececf0 · 32px tall · border-radius: 10px · caret #1f5fbf',
          dark: 'background: #2c2c2e · 32px tall · border-radius: 10px · caret #5b9dff',
        },
        plain: 'A gray rounded field the header’s height allows, with the magnifier at its start and a caret in the accent.',
      },
    ],
    platforms: {
      ios: { name: 'Search field', api: 'SwiftUI .searchable(text:) with .searchToolbarBehavior(.minimize) (iOS 26)' },
      android: { name: 'Search bar', api: 'Jetpack Compose Material 3 SearchBar with ExpandedFullScreenSearchBar' },
      web: {
        name: 'Expanding search',
        api: 'Custom component; no built-in one (an <input type="search"> in a <search> element)',
      },
    },
    useInstead: [
      {
        element: 'search-bar',
        when: 'When search is the main way around, like a big store: keep the field open in the header for everyone to see.',
      },
      {
        element: 'command-palette',
        when: 'For jumping to pages and actions from the keyboard in an app, rather than searching a site’s content.',
      },
    ],
  },
  {
    id: 'expanding-search-cancel',
    name: 'Cancel',
    htmlTag: '<button>',
    variant: 'Text button in the accent',
    summary: 'Closes search and brings the header back. It takes the place of the icons the field pushed aside.',
    aliases: ['close search', 'dismiss search'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Slide in',
        value: `opacity, ${FADE_IN}, 100ms in · 8px slide, ${OPEN}`,
        plain: 'It comes in from the right as the field opens and leaves the same way.',
      },
    ],
  },
  {
    id: 'expanding-search-suggestions',
    name: 'Suggestions',
    variant: 'Drop in one by one',
    summary:
      'What the letters typed could become, in a panel under the header over the dimmed page. The part typed stays plain and the rest is bold, so the eye goes to what’s new.',
    aliases: ['search suggestions', 'autocomplete list', 'typeahead'],
    concepts: [
      {
        kind: 'behavior',
        term: 'One by one',
        value: `each row drops 6px into place and fades in · ${FADE_IN} · 40ms apart`,
        plain: 'The rows arrive from top to bottom in a quick cascade, which reads as a list being filled rather than a box popping up.',
      },
      {
        kind: 'behavior',
        term: 'Debounce',
        value: '150ms after the last key',
        plain: 'Suggestions wait for a short pause in typing, so they don’t flicker with every letter.',
      },
      {
        kind: 'appearance',
        term: 'Dimmed page',
        value: { light: 'rgb(0 0 0 / 0.2)', dark: 'rgb(0 0 0 / 0.55)' },
        plain: 'The page behind steps back, so the field and the suggestions are the one thing to look at.',
      },
    ],
  },
];
