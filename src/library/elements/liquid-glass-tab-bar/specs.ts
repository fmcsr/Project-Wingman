import type { UiElementSpec } from '../../../catalog';
import { FADE, MORPH, springText } from './motion';

/**
 * Parts of the Liquid Glass tab bar element, in the order they appear. `value` fields are the actual values from
 * LiquidGlassTabBar, its springs among them (./motion).
 */
export const liquidGlassTabBarSpecs: UiElementSpec[] = [
  {
    id: 'liquid-glass-tab-bar',
    name: 'Liquid Glass tab bar',
    htmlTag: '<nav>',
    variant: 'iOS 26 · minimizes on scroll down',
    summary:
      'The floating glass bar of an app’s main sections that steps aside while you read. Scroll down and it shrinks into a small pill showing the open section, and the player above it moves down beside it; scroll up and both come back. The content gets the screen, and switching sections is never more than a flick away.',
    aliases: [
      'floating tab bar',
      'iOS 26 tab bar',
      'shrinking tab bar',
      'collapsing bottom bar',
      'minimized tab bar',
      'the bar that turns into a pill',
      'glass bottom navigation',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Minimize on scroll down',
        value: `as soon as the content scrolls down · ${springText(MORPH)}`,
        plain:
          'The bar shrinks the moment you scroll on toward more content, not when you stop, so reading gets the whole screen. Scrolling back up is the sign you want to go elsewhere, and the bar comes back at once.',
      },
      {
        kind: 'behavior',
        term: 'One piece of glass',
        value: 'clip-path: inset(0 round 27px) → inset(3px calc(100% − 51px) 3px 3px round 24px)',
        plain:
          'The bar doesn’t fade out for a new pill to fade in: the same capsule draws in from the right until a 48px pill is left, and the open tab’s icon slides into it. Seeing one thing change shape keeps you oriented.',
      },
      {
        kind: 'behavior',
        term: 'What moves together',
        value: `the clip, the icon and the accessory on one spring · the other tabs and labels fade on ${springText(FADE)}`,
        plain:
          'Everything moves at once, so it reads as one motion: the capsule draws in, the open icon slides to its middle, the other tabs fade as the edge passes them, and the player drops into the room that opens up.',
      },
      {
        kind: 'appearance',
        term: 'Liquid Glass',
        value: {
          light: 'rgb(255 255 255 / 0.66) · backdrop-filter: blur(14px) saturate(180%)',
          dark: 'rgb(40 40 42 / 0.62) · backdrop-filter: blur(14px) saturate(180%)',
        },
        plain:
          'A see-through fill that blurs and deepens the feed under it, so the photos show through as color while the icons on top stay sharp.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'a crossfade between the two layouts',
        plain:
          'The bar and the player still change between full and minimized, but with a short fade where they stand instead of shrinking and sliding.',
      },
    ],
    platforms: {
      ios: {
        name: 'Tab bar',
        api: 'SwiftUI TabView with .tabBarMinimizeBehavior(.onScrollDown) · UIKit UITabBarController.MinimizeBehavior',
      },
      android: { name: 'Navigation bar', api: 'Jetpack Compose Material 3 NavigationBar' },
      web: { name: 'Bottom navigation bar', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      {
        element: 'mini-player',
        when: 'When the playing media is the point: a player bar that stays above the tabs and opens into Now Playing.',
      },
      {
        element: 'animated-tabs',
        when: 'To switch between views inside one screen, like Week and Month, rather than between the app’s sections.',
      },
      {
        element: 'frosted-glass',
        when: 'For a plain blurred background that doesn’t bend the light, as before iOS 26 and on Windows.',
      },
    ],
  },
  {
    id: 'liquid-glass-tab-bar-accessory',
    name: 'Bottom accessory',
    variant: 'An audio story playing · full above the bar, compact in its row',
    summary:
      'Something that should stay in reach on every tab, here the audio story playing. It floats above the bar; when the bar shrinks, it moves down into the bar’s row between the pill and search, in a compact layout.',
    aliases: ['mini player', 'now playing bar', 'player above the tabs'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Inline',
        value: `translate: 0 59px · clip-path: inset(0 57px round 24px) · ${springText(MORPH)}`,
        plain:
          'It drops into the room the shrinking bar makes and narrows to fit between the pill and search, so it never covers more of the content than it did.',
      },
      {
        kind: 'behavior',
        term: 'Two layouts',
        value: `full: cover, title, show, pause, next · compact: cover, title, pause · the one going fades in 120ms, the one coming on ${springText(FADE)} from 100ms`,
        plain:
          'Above the bar there’s room for the title and the show; in the row only the cover, the title and pause fit, and on a narrow phone only the cover and pause. One layout hands over to the other as the glass moves, so it’s the same player throughout.',
      },
    ],
  },
  {
    id: 'liquid-glass-tab-bar-tab',
    name: 'Selected tab',
    variant: 'Today · on a lozenge, then alone in the pill',
    summary:
      'The section you’re in. In the full bar it’s in the accent on a gray lozenge; minimized, its icon is the one that stays, in the pill, so you still know where you are.',
    aliases: ['current tab', 'active tab', 'open section', 'highlighted tab'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Accent',
        value: { light: '#1d4ed8', dark: '#7aa2ff' },
        plain: 'The app’s own color marks the open tab; the others are in the label color.',
      },
      {
        kind: 'appearance',
        term: 'Lozenge',
        value: {
          light: 'rgb(118 118 128 / 0.12) · border-radius: 24px',
          dark: 'rgb(118 118 128 / 0.24) · border-radius: 24px',
        },
        plain: 'A soft gray shape behind the open tab, inside the glass.',
      },
      {
        kind: 'behavior',
        term: 'Into the pill',
        value: `translate: calc(24px − 50%) 0 · the icon 6.5px down · ${springText(MORPH)}`,
        plain:
          'Its icon slides to the middle of the pill and its label fades, so the pill shows the same tab you were on.',
      },
    ],
  },
  {
    id: 'liquid-glass-tab-bar-search',
    name: 'Search tab',
    variant: 'A glass circle of its own',
    summary:
      'Search, set apart from the other tabs in a circle at the right. It stays put when the bar shrinks, so searching is always one tap away.',
    aliases: ['search button', 'magnifying glass', 'search circle'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Size',
        value: `54px · 48px minimized (scale: 0.889, ${springText(MORPH)})`,
        plain: 'As tall as the bar, and it shrinks to the pill’s size so the row stays even.',
      },
    ],
  },
];
