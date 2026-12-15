import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Magnetic button element, in the order they appear. `value` fields are the actual values from
 * MagneticButton.
 */
export const magneticButtonSpecs: UiElementSpec[] = [
  {
    id: 'magnetic-button',
    name: 'Magnetic button',
    htmlTag: '<a>',
    variant: 'Round · hover fill',
    summary:
      'A button that leans toward the pointer as it comes near and follows it while it’s over the button, then springs back to its place when the pointer leaves, as if pulled by a magnet.',
    aliases: [
      'magnet button',
      'sticky button',
      'button that follows the cursor',
      'cursor-attracting button',
      'elastic hover button',
      'gravity button',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Pull radius',
        value: '56px past the button’s edge',
        plain:
          'The button starts to lean while the pointer is still outside it, anywhere within this distance of its edge, and leans harder as the pointer comes closer.',
      },
      {
        kind: 'behavior',
        term: 'Strength',
        value: '40% of the pointer’s offset from the middle',
        plain:
          'How far the button moves: a share of how far the pointer is from its middle, so it follows the pointer without ever catching up, and never leaves its place by much.',
      },
      {
        kind: 'behavior',
        term: 'Spring back',
        value: 'stiffness 190 · damping ratio 0.3',
        plain:
          'When the pointer leaves, the button returns to its place on a loose spring: it overshoots and wobbles a few times before it settles, which is what makes it feel physical.',
      },
      {
        kind: 'appearance',
        term: 'Hover fill',
        value: '#cf3f17, rising from below · 450ms',
        plain:
          'On the button, a circle of the accent color rises up through it, and leaves through the top once the pointer goes: the studio’s hover state.',
      },
      {
        kind: 'behavior',
        term: 'Press',
        value: 'scale(0.92)',
        plain: 'Held down, it shrinks a little, and springs back to full size when it’s let go.',
      },
    ],
    platforms: {
      ios: {
        name: 'Pointer highlight effect (iPad)',
        api: 'SwiftUI .hoverEffect(.highlight); UIKit UIPointerInteraction',
      },
      web: { name: 'Magnetic button', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      {
        element: 'ripple-effect',
        when: 'On touch screens, where there’s no pointer to lean toward: show the press where the finger lands.',
      },
      {
        element: 'progress-button',
        when: 'When pressing starts something that takes a while: the button shows its progress.',
      },
      { element: 'tilt-card', when: 'For a card or a picture rather than a button: it tilts toward the pointer in 3D.' },
    ],
  },
  {
    id: 'magnetic-button-label',
    name: 'Label',
    variant: 'Moves further than the button',
    summary:
      'The button’s text, which moves with the button and a little further, so it seems to float above it as a layer of its own.',
    aliases: ['button text', 'parallax text', 'inner label'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Extra movement',
        value: '+20% of the pointer’s offset (60% in all)',
        plain:
          'On top of the button’s own movement the label moves a fifth of the pointer’s offset more, so it shifts against the button: the depth that makes the effect read.',
      },
      {
        kind: 'behavior',
        term: 'A beat behind',
        value: 'stiffness 190 · damping ratio 0.62',
        plain: 'Its spring is a little softer than the button’s, so it arrives a moment later, like a layer riding on top.',
      },
      {
        kind: 'appearance',
        term: 'Label color',
        value: { light: '#f1efea on #1c1b19 · white on the fill', dark: '#131312 on #ecebe6 · white on the fill' },
        plain: 'The page’s own colors swapped, then white once the accent fill is under it.',
      },
    ],
  },
  {
    id: 'magnetic-button-pill',
    name: 'Contact pill',
    htmlTag: '<a>',
    variant: 'Outlined',
    summary:
      'The email address and the phone number as quieter outlined pills under the rule: the other ways to get in touch.',
    aliases: ['outline button', 'ghost button', 'secondary link'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Outline',
        value: {
          light: '1px rgb(28 27 25 / 0.26) · 34px tall · fully rounded',
          dark: '1px rgb(236 235 230 / 0.26) · 34px tall · fully rounded',
        },
        plain: 'A thin border and no fill, so the round button stays the one main action.',
      },
    ],
  },
];
