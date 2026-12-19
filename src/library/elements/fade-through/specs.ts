import type { UiElementSpec } from '../../../catalog';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';
import { FADE_THROUGH_THRESHOLD, thresholdTime } from './fadeThroughEasing';

const DURATION = MATERIAL_DURATION.long1;
const THRESHOLD = Math.round(FADE_THROUGH_THRESHOLD * 100);
/** When the outgoing page is gone: the emphasized easing gets 35% of the way in about the first 15% of the time */
const GONE = Math.round(DURATION * thresholdTime(MATERIAL_EASING.emphasized));

/**
 * Parts of the Fade through element, in the order they appear. `value` fields are the actual values from FadeThrough;
 * its timing comes from src/motion, as here.
 */
export const fadeThroughSpecs: UiElementSpec[] = [
  {
    id: 'fade-through',
    name: 'Fade through',
    variant: 'Navigation bar destinations · Material 3',
    summary:
      'For screens that aren’t related to each other, like the destinations of a navigation bar: the page that’s there fades out almost at once, then the new one fades in while it grows a little into place. Nothing slides, so nothing suggests the two pages sit side by side or one inside the other.',
    aliases: [
      'tab switch animation',
      'fade between tabs',
      'fade between screens',
      'bottom nav transition',
      'fade and scale in',
      'switching tabs animation',
      'screen crossfade',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Out, then in',
        value: `out over the first ${THRESHOLD}% of the progress · in over the rest`,
        plain:
          'The old page is gone before the new one shows, so the two never blur into each other the way a plain crossfade mixes them.',
      },
      {
        kind: 'behavior',
        term: 'Timing',
        value: `${DURATION}ms · emphasized, ${MATERIAL_EASING.emphasized} · the old page is gone by ${GONE}ms`,
        plain:
          'Material’s long duration on the emphasized easing. The easing starts fast, so the old page disappears right after the tap and the new one takes the rest of the time to settle.',
      },
      {
        kind: 'behavior',
        term: 'Grows from 92%',
        value: 'scale 0.92 → 1 on the incoming page · the outgoing one doesn’t scale',
        plain: 'The new page grows a little as it fades in, so it arrives rather than just appearing.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'a short fade, no scale',
        plain: 'When people turn motion down, the new page simply fades in where the old one was, without growing.',
      },
    ],
    platforms: {
      android: { name: 'Fade through', api: 'MaterialFadeThrough (Views) · Jetpack Compose AnimatedContent' },
      web: { name: 'View transition', api: 'View Transitions API (::view-transition-old(), ::view-transition-new())' },
    },
    useInstead: [
      {
        element: 'shared-axis',
        when: 'When the screens are steps in an order, like a checkout, and Next and Back should feel like moving along them.',
      },
      {
        element: 'container-transform',
        when: 'When the new screen opens out of something on the old one, like a card in a list.',
      },
      {
        element: 'animated-tabs',
        when: 'For tabs inside a page, where an indicator sliding under the tabs is enough and the page around them stays.',
      },
      {
        element: 'reduce-motion',
        when: 'For what every slide and zoom should become when someone turns animations down.',
      },
    ],
  },
  {
    id: 'fade-through-nav',
    name: 'Navigation bar',
    htmlTag: '<nav>',
    variant: 'Three destinations',
    summary:
      'The app’s three destinations, always in view. It stays put while the pages change above it: the bar already says where you are, so the pages don’t need to move to say it.',
    aliases: ['bottom navigation', 'tab bar', 'bottom nav'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Stays put',
        value: 'only the page above it changes',
        plain: 'The bar doesn’t fade or move with the pages, so it’s a fixed point while everything else changes.',
      },
      {
        kind: 'appearance',
        term: 'Bar',
        value: { light: '#e9efee, 80px tall · labels 12px', dark: '#1a2120, 80px tall · labels 12px' },
        plain: 'A tinted strip at the bottom, each destination an icon with its label under it.',
      },
    ],
  },
  {
    id: 'fade-through-indicator',
    name: 'Active indicator',
    variant: 'Pill behind the icon',
    summary:
      'The pill behind the selected destination’s icon. It grows out from its middle as soon as the destination is tapped, the first answer to the tap while the pages trade places.',
    aliases: ['selected tab pill', 'active pill', 'selection indicator'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Pill',
        value: { light: '#cce8e7, 64 × 32px, fully rounded', dark: '#324b4b, 64 × 32px, fully rounded' },
        plain: 'A soft tint behind the icon, with the icon and its label a shade darker than the others.',
      },
      {
        kind: 'behavior',
        term: 'Grows from the middle',
        value: `50% → 100% wide in 200ms · emphasized`,
        plain: 'It widens from the icon outwards, and the one it leaves simply fades.',
      },
    ],
  },
];
