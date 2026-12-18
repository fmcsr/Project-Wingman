import type { UiElementSpec } from '../../../catalog';
import { IOS_SPRINGS, springEasing } from '../../../motion';

const SPRING = IOS_SPRINGS.smooth;
const SETTLES = springEasing(SPRING).duration;

/**
 * Parts of the Shared element transition element, in the order they appear. `value` fields are the actual values from
 * SharedElementTransition; its spring comes from src/motion, as here.
 */
export const sharedElementTransitionSpecs: UiElementSpec[] = [
  {
    id: 'shared-element-transition',
    name: 'Shared element transition',
    variant: 'Photo → the page’s header · iOS',
    summary:
      'One photo carries over to the next screen: it flies out of its cell in the grid into the header of the place’s page, while everything else fades from the grid to the page around it. Back flies it down into its cell, so people see which place they opened and where it went.',
    aliases: [
      'hero animation',
      'hero transition',
      'photo flies into the page',
      'image expands into the header',
      'thumbnail to header animation',
      'magic move',
      'matched element',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Only one thing moves',
        value: 'the photo: its cell → the header · the rest fades',
        plain:
          'The photo is the one thing both screens share, so it’s the only thing that travels. The grid and the page simply fade into each other, which keeps the eye on the photo.',
      },
      {
        kind: 'behavior',
        term: 'Timing',
        value: `SwiftUI’s smooth spring: ${SPRING.duration}s, no bounce · settles in ${SETTLES}ms`,
        plain:
          'A spring without bounce, as iOS moves between screens: quick to leave, soft to land. The page fades on the same spring, so the two arrive together.',
      },
      {
        kind: 'behavior',
        term: 'Crop and corners',
        value: 'a 1:1 crop with 14px corners → 4:3, square corners',
        plain:
          'The grid crops the photo square and the header shows it wider. The crop and the corners change on the way, so the picture is never stretched.',
      },
      {
        kind: 'behavior',
        term: 'One id on both screens',
        value: 'matchedGeometryEffect(id:in:) · view-transition-name',
        plain:
          'Both screens give the photo the same id, which is how the system knows the two are one element and moves it from one place to the other.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'a crossfade',
        plain:
          'When people turn motion down, the page fades in over the grid with the photo already in its header, and Back fades the grid back in.',
      },
    ],
    platforms: {
      ios: { name: 'Matched geometry effect', api: 'SwiftUI matchedGeometryEffect(id:in:)' },
      android: {
        name: 'Shared element transition',
        api: 'Jetpack Compose Modifier.sharedElement() in a SharedTransitionLayout',
      },
      web: { name: 'View transition', api: 'View Transitions API (document.startViewTransition, view-transition-name)' },
    },
    useInstead: [
      {
        element: 'container-transform',
        when: 'When the whole card should become the next screen, not just one thing on it.',
      },
      {
        element: 'lightbox',
        when: 'When the photo opens on its own, full screen over the page, to be looked at rather than to lead somewhere.',
      },
      {
        element: 'fade-through',
        when: 'Between screens that share nothing, like the tabs of a navigation bar.',
      },
    ],
  },
  {
    id: 'shared-element-transition-detail',
    name: 'Place page',
    variant: 'Fades in around the photo',
    summary:
      'The page the photo opens: the place, its rating, its host and the price. It fades in around the photo rather than sliding in, so the photo is the only thing that moves.',
    aliases: ['detail page', 'listing page', 'place details'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Fades in around it',
        value: `opacity 0 → 1 on the same spring · the text rises 16px`,
        plain:
          'The page appears where it is, its text rising a little, while the photo lands in its header. Going back, it fades out the same way and the grid shows again.',
      },
      {
        kind: 'appearance',
        term: 'Header',
        value: 'the full width, 4:3, under the status bar',
        plain: 'The photo fills the top of the page, edge to edge, with a light shade at the top for the status bar.',
      },
    ],
  },
  {
    id: 'shared-element-transition-back',
    name: 'Back button',
    htmlTag: '<button>',
    variant: 'Glass, over the photo',
    summary:
      'Goes back to the grid: the photo flies down into its cell and the grid fades in around it, so people land where they were.',
    aliases: ['back arrow', 'chevron', 'close the page'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Glass over the photo',
        value: {
          light: 'rgb(255 255 255 / 0.62), 12px blur · 40px circle',
          dark: 'rgb(44 44 48 / 0.62), 12px blur · 40px circle',
        },
        plain: 'A round glass button that lets the photo show through, so the header stays one picture.',
      },
      {
        kind: 'behavior',
        term: 'Back on the same spring',
        value: `SwiftUI’s smooth spring, ${SPRING.duration}s`,
        plain: 'The way back is the same move played backwards: the photo shrinks and crops itself into its square.',
      },
    ],
  },
];
