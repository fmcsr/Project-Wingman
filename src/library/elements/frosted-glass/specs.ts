import type { UiElementSpec } from '../../../catalog';
import { FLICK_MS, HAIRLINE, HALF_LIFE_MS, MATERIALS, materialCss } from './materials';

const [thin, regular, thick] = MATERIALS;

/** A material's tint and blur in both themes, as a concept's value. */
const both = (material: (typeof MATERIALS)[number]) => ({
  light: materialCss(material, 'light'),
  dark: materialCss(material, 'dark'),
});

/**
 * Parts of the Frosted glass element, in the order they appear. `value` fields are the actual values from
 * FrostedGlass (./materials).
 */
export const frostedGlassSpecs: UiElementSpec[] = [
  {
    id: 'frosted-glass',
    name: 'Frosted glass',
    htmlTag: '<nav>',
    variant: 'Regular material · navigation bar and tab bar',
    summary:
      'The classic blur material of iOS’s bars from iOS 7 to 18, macOS’s sidebars and Windows’ Acrylic: whatever scrolls under it shows through as soft color, evenly blurred and tinted so the bar’s text stays readable. The page seems to go on under the bars, which keeps them light without competing with the content. Unlike Liquid Glass, it doesn’t bend or magnify what’s behind at its edges or catch the light: the frosting is the same everywhere, and the bars sit flush with the screen’s edges.',
    aliases: [
      'blur material',
      'regular material',
      'translucent navigation bar',
      'acrylic',
      'background blur',
      'frosted bar',
      'iOS 7 blur',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Regular material',
        value: both(regular),
        plain:
          'Somewhat translucent: the photos under the bar come through as soft color and shape, while its title and symbols stay sharp on top.',
      },
      {
        kind: 'appearance',
        term: 'Even blur, no lens',
        value: 'the same blur and tint across the bar · no refraction, highlight or shadow at its edges',
        plain:
          'Liquid Glass bends and magnifies what’s behind near its edges and catches the light; frosted glass is one flat pane of frosting, so the bar reads as a surface rather than an object floating over the page.',
      },
      {
        kind: 'appearance',
        term: 'Flush, with a hairline',
        value: { light: `0.5px ${HAIRLINE.light} where the content meets the bar`, dark: `0.5px ${HAIRLINE.dark} where the content meets the bar` },
        plain:
          'The bars run edge to edge with square ends, and a hairline is all that marks where the page stops and the bar begins.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Transparency',
        value: 'opaque bars in the material’s own color',
        plain:
          'People who find see-through bars hard to read can turn on Reduce Transparency, and backgrounds like these should then be solid; a custom blur has to check the setting itself.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'nothing changes · the material doesn’t move',
        plain:
          'The blur only follows the content, so it stays as it is; the scrolling under it is the person’s own.',
      },
    ],
    platforms: {
      ios: {
        name: 'Material',
        api: 'SwiftUI .regularMaterial (.ultraThinMaterial to .ultraThickMaterial) · UIKit UIVisualEffectView with UIBlurEffect',
      },
      android: {
        name: 'Window background blur',
        api: 'Window.setBackgroundBlurRadius (Android 12+, floating windows)',
      },
      web: { name: 'Backdrop blur', api: 'CSS backdrop-filter: blur() saturate() over a translucent background' },
    },
    useInstead: [
      {
        element: 'liquid-glass-tab-bar',
        when: 'For iOS 26’s look: floating glass that bends the light at its edges, the bars as capsules over the content.',
      },
      {
        element: 'scroll-edge-effect',
        when: 'When the bar should melt into the content: iOS 26’s soft fade under the bar instead of a pane with a hairline.',
      },
      {
        element: 'sticky-header',
        when: 'When only a page’s header stays put, frosting over as the page scrolls under it.',
      },
    ],
  },
  {
    id: 'frosted-glass-feed',
    name: 'Content under the bars',
    htmlTag: '<ul>',
    variant: 'Photo album · scrolls under both bars',
    summary:
      'What the material is over: an album of photos, light ones beside dark ones, scrolling under the navigation bar and the tab bar, so the blur always has something to show and each bar is seen over both.',
    aliases: ['scrolling photos', 'album grid', 'content behind the bar'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Flick and settle',
        value: `${FLICK_MS}ms · its speed halves every ${HALF_LIFE_MS}ms`,
        plain: 'Each scroll starts fast and slows to a stop, the way a flicked list does, then rests so the bars can be compared.',
      },
      {
        kind: 'appearance',
        term: 'Insets',
        value: 'the album starts under the navigation bar and ends above the tab bar',
        plain: 'At either end nothing is hidden for good: the first and last photos can scroll clear of the bars.',
      },
    ],
  },
  {
    id: 'frosted-glass-thin',
    name: 'Thin material',
    htmlTag: '<nav>',
    variant: `SwiftUI ${thin.swiftUI}`,
    summary:
      'More translucent than opaque: the photos’ shapes still show through, so it suits a few symbols over calm content better than text over busy photos.',
    aliases: ['thin blur', 'see-through bar', 'ultra-thin material'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Thin',
        value: both(thin),
        plain: 'A light tint and a shorter blur: the most of the content comes through, and the least contrast for the bar’s text.',
      },
    ],
  },
  {
    id: 'frosted-glass-thick',
    name: 'Thick material',
    htmlTag: '<nav>',
    variant: `SwiftUI ${thick.swiftUI}`,
    summary:
      'More opaque than translucent: little more than the photos’ colors shows through, so text on it reads almost as on a solid bar, over any photo.',
    aliases: ['thick blur', 'opaque material', 'heavy frosting'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Thick',
        value: both(thick),
        plain: 'A heavy tint and a long blur: the content is a hint of color behind the bar, and its text has the most contrast.',
      },
    ],
  },
];
