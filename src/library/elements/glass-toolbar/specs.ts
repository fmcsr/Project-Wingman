import type { UiElementSpec } from '../../../catalog';
import { PAGE, TONE, springText } from './motion';

/**
 * Parts of the Glass toolbar element, in the order they appear. `value` fields are the actual values from
 * GlassToolbar, its springs among them (./motion).
 */
export const glassToolbarSpecs: UiElementSpec[] = [
  {
    id: 'glass-toolbar',
    name: 'Glass toolbar',
    htmlTag: '<div role="toolbar">',
    variant: 'iOS 26 · adapts to the photo under it',
    summary:
      'A row of floating glass buttons over a photo that stays readable whatever the photo does. Over something light, the glass is light and its symbols dark; as something dark slides under it, the glass darkens and its symbols turn white. Each button reads what’s under its own middle, so they change one by one as a photo passes.',
    aliases: [
      'floating toolbar',
      'adaptive toolbar',
      'glass buttons over a photo',
      'the buttons that change color',
      'photo toolbar',
      'bottom toolbar',
      'iOS 26 toolbar',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Adapts to the content',
        value: 'light glass over light content · dark glass over dark content',
        plain:
          'The glass samples what’s behind it and picks the look that keeps its symbols readable. It follows the photo, not the phone’s light or dark mode, so the same toolbar is light over a misty morning and dark over a night market.',
      },
      {
        kind: 'appearance',
        term: 'Light glass',
        value: 'rgb(255 255 255 / 0.5) · symbols rgb(0 0 0 / 0.86) · backdrop-filter: blur(10px) saturate(160%)',
        plain: 'Over light content: a pale fill that frosts the photo, with near-black symbols.',
      },
      {
        kind: 'appearance',
        term: 'Dark glass',
        value: 'rgb(30 30 32 / 0.46) · symbols #fff · backdrop-filter: blur(10px) saturate(160%)',
        plain: 'Over dark content: a smoky fill with white symbols, and a brighter hairline round its edge.',
      },
      {
        kind: 'behavior',
        term: 'Changing look',
        value: `fill, symbols and edge crossfade on ${springText(TONE)}`,
        plain:
          'Each button changes the moment the photo under its middle changes, with a quick crossfade rather than a jump. The buttons on the right turn first as a photo comes in from the right.',
      },
      {
        kind: 'behavior',
        term: 'Swipe',
        value: `the photos follow the finger, then glide the rest of the way on ${springText(PAGE)}`,
        plain:
          'The controls stay put while the photos slide under them. Let go partway and the next photo glides on at the speed the finger left it, so the swipe feels like one throw.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'the look changes at once, with no crossfade',
        plain:
          'Readability matters more than the motion, so the glass still changes its look, just at once. The photos still follow the finger, since that’s the finger’s own movement rather than added motion.',
      },
    ],
    platforms: {
      ios: { name: 'Toolbar', api: 'SwiftUI .toolbar with ToolbarItemGroup and ToolbarSpacer · UIKit UIToolbar' },
      android: { name: 'Floating toolbar', api: 'Jetpack Compose Material 3 HorizontalFloatingToolbar' },
      web: { name: 'Toolbar', api: 'Custom component; no built-in one (ARIA role="toolbar")' },
    },
    useInstead: [
      {
        element: 'scroll-edge-effect',
        when: 'When the bar sits over a scrolling list rather than a photo: the content fades out under the bar instead.',
      },
      {
        element: 'liquid-glass-tab-bar',
        when: 'For moving between an app’s main sections, rather than acting on what’s on screen.',
      },
    ],
  },
  {
    id: 'glass-toolbar-nav',
    name: 'Navigation bar',
    variant: 'Back, the photo’s place and time, more',
    summary:
      'The controls along the top: back to the library on the left, what you’re looking at in the middle, more actions on the right. In iOS 26 they float as glass over the photo, with no bar behind them.',
    aliases: ['top bar', 'header buttons', 'back and more'],
    concepts: [
      {
        kind: 'appearance',
        term: 'No bar',
        value: '12px from the edges · 8px apart',
        plain: 'Each control is its own piece of glass; the photo runs right up to the status bar between them.',
      },
    ],
  },
  {
    id: 'glass-toolbar-button',
    name: 'Glass button',
    variant: '44px circle',
    summary: 'One action on its own piece of glass: back, more, share or delete.',
    aliases: ['round button', 'circle button', 'icon button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Size',
        value: '44 × 44px · border-radius: 22px · 22px symbol',
        plain: 'A comfortable target for a thumb, with the symbol centered.',
      },
      {
        kind: 'appearance',
        term: 'Edge',
        value: 'inset 0 0 0 0.5px · inset 0 1px 0 (catch of light) · 0 3px 12px shadow',
        plain: 'A hairline and a bright line along the top make it read as a raised piece of glass over any photo.',
      },
    ],
  },
  {
    id: 'glass-toolbar-title',
    name: 'Title',
    variant: 'Place and time, in a capsule',
    summary:
      'Where and when the photo was taken, on its own glass capsule between back and more. It changes when the next photo’s edge passes the middle.',
    aliases: ['photo title', 'place and date', 'header title'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Two lines',
        value: '13px semibold place · 11px time at 55% opacity (65% on dark glass)',
        plain: 'The place first, the time under it, smaller and fainter.',
      },
    ],
  },
  {
    id: 'glass-toolbar-group',
    name: 'Grouped buttons',
    variant: 'Favorite, info, adjust',
    summary:
      'Related actions sharing one capsule of glass, set apart from share and delete on either side. The grouping says which actions belong together.',
    aliases: ['button group', 'toolbar group', 'capsule of buttons'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Grouping',
        value: '124 × 44px · 3 symbols, 36px apart',
        plain:
          'Actions on the same thing share glass; a separate piece of glass, like delete on the right, is a separate kind of action.',
      },
    ],
  },
];
