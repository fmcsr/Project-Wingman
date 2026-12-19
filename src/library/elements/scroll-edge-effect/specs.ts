import type { UiElementSpec } from '../../../catalog';
import { DRAG_MS, FADE, TITLE_IN_MS, TITLE_OUT_MS, springText } from './motion';

/**
 * Parts of the Scroll edge effect element, in the order they appear. `value` fields are the actual values from
 * ScrollEdgeEffect, its timing among them (./motion).
 */
export const scrollEdgeEffectSpecs: UiElementSpec[] = [
  {
    id: 'scroll-edge-effect',
    name: 'Scroll edge effect',
    htmlTag: '<div aria-hidden="true">',
    variant: 'Soft · iOS 26',
    summary:
      'Where a list scrolls under a bar, it doesn’t stop at a hard line: it blurs and fades softly into the edge. The bar’s buttons and the status bar stay readable over whatever is under them, and the blurred rows still hint that there’s more above.',
    aliases: [
      'soft edge',
      'scroll edge blur',
      'blur under the navigation bar',
      'fade under the bar',
      'blurred top edge',
      'iOS 26 scroll edge',
      'content fading under a toolbar',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Soft edge',
        value:
          'top of the screen to 24px below the bar · backdrop-filter: blur(8px) · a mask fading it out from 40% down',
        plain:
          'One layer over the top of the screen blurs what’s under it, fully at the top and less and less toward its bottom edge, so there’s no line where the blur starts.',
      },
      {
        kind: 'appearance',
        term: 'Fade',
        value: {
          light: 'rgb(242 242 247 / 0.86) at the top → 0.5 at 60% → transparent',
          dark: 'rgb(0 0 0 / 0.8) at the top → 0.45 at 60% → transparent',
        },
        plain:
          'The same layer tints what’s under it toward the page color, most where the status bar and the buttons sit, so dark text and bright photos can’t fight with them.',
      },
      {
        kind: 'behavior',
        term: 'Only with content under it',
        value: 'nothing to see at the top of the list',
        plain:
          'At the top there’s only page under the bar, so the edge is invisible. It shows by itself as rows scroll under it, and the bar never needs a background of its own.',
      },
      {
        kind: 'behavior',
        term: 'Hard style',
        value: 'a nearly opaque band with a straight edge',
        plain:
          'Where controls are pinned over dense content, like column headers over a table, a hard edge separates them clearly instead. iOS 26 uses the soft one unless told otherwise.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'unchanged: the edge never moves by itself',
        plain:
          'The edge only shows what the finger scrolls under it, so there’s no motion of its own to reduce. The small title still fades into the bar, which is a fade rather than a movement.',
      },
    ],
    platforms: {
      ios: { name: 'Scroll edge effect', api: 'SwiftUI .scrollEdgeEffectStyle(_:for:) · UIKit UIScrollEdgeEffect' },
      android: {
        name: 'Top app bar on scroll',
        api: 'Jetpack Compose Material 3 TopAppBar with TopAppBarDefaults.pinnedScrollBehavior()',
      },
      web: { name: 'Progressive blur', api: 'CSS backdrop-filter with a mask-image gradient' },
    },
    useInstead: [
      {
        element: 'sticky-header',
        when: 'When the header itself should change as the page scrolls, shrinking from a tall title into a slim bar with an action.',
      },
      {
        element: 'glass-toolbar',
        when: 'When the controls float over a photo rather than a list: the glass changes its own look to stay readable.',
      },
    ],
  },
  {
    id: 'scroll-edge-effect-title',
    name: 'Title',
    variant: 'Large at the top of the list, small in the bar',
    summary:
      'The screen’s name in big type above the list. It scrolls up with the rows and under the bar, and the same name fades in small in the middle of the bar, so you always know where you are.',
    aliases: ['large title', 'collapsing title', 'navigation title'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Sizes',
        value: '34px bold large · 17px semibold in the bar',
        plain: 'The large title is the page’s heading; the small one is the bar’s label once the heading is gone.',
      },
      {
        kind: 'behavior',
        term: 'Into the bar',
        value: `fades in from ${TITLE_IN_MS}ms into the scroll, out from ${TITLE_OUT_MS}ms on the way back · ${springText(FADE)}`,
        plain:
          'The small title arrives as the large one goes under the bar and leaves as it comes back out, so the name is never shown twice or not at all.',
      },
    ],
  },
  {
    id: 'scroll-edge-effect-list',
    name: 'List',
    variant: 'Inset grouped, 9 saved places',
    summary:
      'What scrolls under the bar: saved places, each with a photo, what it is and how far away. Dark text and photos light and dark make the edge’s job visible.',
    aliases: ['inset grouped list', 'saved places', 'rows with photos'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Rows',
        value: '64px rows · 44px photos with 10px corners · a 22px-cornered card',
        plain: 'A rounded card of rows on the grouped background, separators starting where the text does.',
      },
      {
        kind: 'behavior',
        term: 'Scroll',
        value: `follows the finger · ${DRAG_MS}ms drags up and back`,
        plain:
          'The list moves exactly with the finger; the effect is in what happens at the edge, not in the scrolling.',
      },
    ],
  },
  {
    id: 'scroll-edge-effect-bar',
    name: 'Navigation bar',
    variant: 'Glass buttons, no background',
    summary:
      'Back, the title and two actions, floating over the list. In iOS 26 the bar has no background of its own: the edge effect under it is what keeps it readable.',
    aliases: ['floating navigation bar', 'bar with no background', 'glass navigation bar'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Layout',
        value: '44px tall · 16px from the sides · just under the status bar',
        plain: 'Back on the left, the title in the middle once it’s there, the actions on the right.',
      },
    ],
  },
  {
    id: 'scroll-edge-effect-button',
    name: 'Glass buttons',
    variant: 'Back on its own · add and more in one capsule',
    summary:
      'Each control on its own piece of glass. Actions that belong together share a capsule, set apart from back.',
    aliases: ['glass circle button', 'grouped bar buttons', 'capsule of actions'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Glass',
        value: {
          light: 'rgb(255 255 255 / 0.62) · backdrop-filter: blur(10px) saturate(170%)',
          dark: 'rgb(58 58 60 / 0.5) · backdrop-filter: blur(10px) saturate(170%)',
        },
        plain:
          'A see-through fill over the already softened edge, with a hairline and a catch of light along the top.',
      },
      {
        kind: 'appearance',
        term: 'Size',
        value: '44px circle · 44px-tall capsule, 22px symbols',
        plain: 'A comfortable target for a thumb, the symbols centered.',
      },
    ],
  },
];
