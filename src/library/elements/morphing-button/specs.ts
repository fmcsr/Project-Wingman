import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Morphing button element, in the order they appear. `value` fields are the actual values from
 * MorphingButton.
 */
export const morphingButtonSpecs: UiElementSpec[] = [
  {
    id: 'morphing-button',
    name: 'Morphing button',
    htmlTag: '<button>',
    variant: 'Grows into a card',
    summary:
      'A button that becomes the panel it opens: one shape stretches and rounds from a small circle into a card, so you see where the card comes from and where it goes back to.',
    aliases: [
      'morph transition',
      'button to panel',
      'expanding button',
      'button that turns into a card',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'One shape',
        value: '52pt circle → a card 8pt in from the screen’s edges',
        plain:
          'The button and the card are the same thing at two sizes: its place, size and corners change together, so it never cuts from one to the other.',
      },
      {
        kind: 'behavior',
        term: 'Spring',
        value: 'about 3% overshoot · 560ms to open · 460ms to close',
        plain:
          'It grows on a spring that overshoots a hair and settles, which makes the stretch feel physical rather than mechanical.',
      },
      {
        kind: 'behavior',
        term: 'Contents after the shape',
        value: 'fade in over 240ms, 300ms in · fade out over 120ms first',
        plain:
          'The card’s contents wait until it’s nearly full size before they fade in, and fade out before it shrinks, so text never squeezes or spills.',
      },
      {
        kind: 'appearance',
        term: 'Rounding',
        value: '26pt (a circle) → 34pt',
        plain:
          'The corners round less as it grows, so the circle becomes a card with soft corners rather than a giant pill.',
      },
      {
        kind: 'appearance',
        term: 'Material',
        value: {
          light: 'closed #ff9500 · open rgb(250 250 252 / 0.86) with blur(24px)',
          dark: 'closed #ff9f0a · open rgb(40 40 42 / 0.86) with blur(24px)',
        },
        plain: 'Closed, it’s a solid button in the list’s color; open, frosted glass over the list, lifted by a soft shadow.',
      },
    ],
    platforms: {
      ios: {
        name: 'Matched geometry effect',
        api: 'SwiftUI matchedGeometryEffect(id:in:); glassEffectID(_:in:) in a GlassEffectContainer on iOS 26',
      },
      android: { name: 'Container transform', api: 'Jetpack Compose SharedTransitionLayout with Modifier.sharedBounds()' },
      web: {
        name: 'Morphing popover',
        api: 'Custom component; the View Transitions API (view-transition-name) can morph one into the other',
      },
    },
    useInstead: [
      { element: 'modal', when: 'When the task needs more room than a small card, or the whole screen’s attention.' },
      { element: 'bottom-sheet', when: 'For longer content that people can drag taller, rather than a few fields.' },
      { element: 'popover', when: 'On a larger screen, for a small panel pinned next to what opened it.' },
      { element: 'speed-dial', when: 'When the button offers a few actions to choose from rather than one form.' },
      {
        element: 'container-transform',
        when: 'When a card or a list row opens into a whole screen of its own, rather than a button into a small card.',
      },
    ],
  },
  {
    id: 'morphing-button-icon',
    name: 'Icon',
    variant: '+ → × → ✓',
    summary:
      'The button’s glyph: a + while it’s closed. As the card opens it turns into the card’s close button in the top corner, and after Add it’s a check for a moment before the + comes back.',
    aliases: ['plus icon', 'close button', 'icon swap'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Cross-fade',
        value: 'out over 160ms · the new glyph 180ms in, turning 45°',
        plain: 'The old glyph fades out as the new one fades in and turns into place, so the + reads as becoming the ×.',
      },
      {
        kind: 'behavior',
        term: 'Confirmation check',
        value: 'shown for 1.3s',
        plain:
          'Closing with Add, the button lands with a check, so you know the reminder was saved before it changes back.',
      },
    ],
  },
  {
    id: 'morphing-button-field',
    name: 'Title field',
    htmlTag: '<input type="text">',
    variant: 'Focused on open',
    summary: 'The reminder’s title, typed straight into the card, which opens with the caret already in the field.',
    aliases: ['text field', 'title input', 'quick add field'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Ready to type',
        value: 'caret in the list’s orange',
        plain: 'The card opens with the field focused, so there’s no extra tap before typing.',
      },
      {
        kind: 'appearance',
        term: 'Placeholder',
        value: { light: 'Title · rgb(60 60 67 / 0.3)', dark: 'Title · rgb(235 235 245 / 0.3)' },
        plain: 'A faint word in the empty field says what goes there, and goes away with the first letter.',
      },
    ],
  },
  {
    id: 'morphing-button-action',
    name: 'Add button',
    htmlTag: '<button>',
    variant: 'Filled capsule',
    summary: 'The card’s main action: it saves the reminder and closes the card back into the button.',
    aliases: ['save button', 'submit button', 'confirm button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Filled capsule',
        value: {
          light: '#ff9500 · white 15pt semibold · 34pt tall',
          dark: '#ff9f0a · white 15pt semibold · 34pt tall',
        },
        plain: 'The one filled button in the card, in the list’s color, so the way to finish is plain.',
      },
      {
        kind: 'behavior',
        term: 'Closes the card',
        value: 'contents fade, then the card shrinks back',
        plain:
          'Tapping it saves the reminder and sends the card back into the button it came from, while the new reminder slides into the list.',
      },
    ],
  },
];
