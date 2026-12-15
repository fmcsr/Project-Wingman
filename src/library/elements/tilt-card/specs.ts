import type { UiElementSpec } from '../../../catalog';

/** Parts of the Tilt card element, in the order they appear. `value` fields are the actual values from TiltCard. */
export const tiltCardSpecs: UiElementSpec[] = [
  {
    id: 'tilt-card',
    name: 'Tilt card',
    htmlTag: '<a>',
    variant: '3D tilt · parallax · sheen',
    summary:
      'A card that comes forward under the pointer and turns in 3D toward it, the side under the pointer rising, while its layers shift at different depths and a soft light follows the pointer.',
    aliases: [
      '3d hover card',
      'parallax card',
      'tilt on hover',
      'Apple TV poster effect',
      'perspective hover',
      'card that follows the mouse',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Perspective',
        value: 'perspective(900px)',
        plain:
          'How deep the 3D looks: a shorter distance exaggerates the turn, a longer one flattens it. 900px is a gentle depth for a card this size.',
      },
      {
        kind: 'behavior',
        term: 'Tilt',
        value: 'up to 12° · rotateX and rotateY',
        plain:
          'The card turns about its middle so the side under the pointer rises toward you: the further the pointer is from the middle, the more, up to 12° at the edges.',
      },
      {
        kind: 'behavior',
        term: 'Lift',
        value: 'scale(1.05) · a deeper shadow',
        plain:
          'Under the pointer the card also comes forward a little and its shadow grows, the way a focused poster on a TV comes forward.',
      },
      {
        kind: 'behavior',
        term: 'Follow and settle',
        value: 'spring · stiffness 150 · damping ratio 0.9',
        plain:
          'It follows the pointer with a little weight instead of snapping to it, and when the pointer leaves it settles flat without a wobble.',
      },
      {
        kind: 'behavior',
        term: 'On Apple TV',
        value: 'SwiftUI .buttonStyle(.card) · UIKit adjustsImageWhenAncestorFocused',
        plain:
          'On a TV the remote moves focus rather than a pointer, and the system gives the focused poster this lift, tilt and sheen by itself.',
      },
    ],
    platforms: {
      web: {
        name: 'Tilt card',
        api: 'Custom component; no built-in one (CSS perspective() with rotateX() and rotateY())',
      },
    },
    useInstead: [
      { element: 'magnetic-button', when: 'For a button: it leans toward the pointer without turning.' },
      { element: 'hover-card', when: 'When hovering should show more about the thing, not just move it.' },
      {
        element: 'scroll-reveal',
        when: 'On touch screens, where nothing hovers: give the cards their motion as they come into view instead.',
      },
    ],
  },
  {
    id: 'tilt-card-layer',
    name: 'Title layer',
    variant: 'Nearest layer',
    summary:
      'The show’s title over the photo, on a layer of its own that shifts against the photo as the card turns, so the title seems to float above the picture.',
    aliases: ['parallax layer', 'foreground layer', 'title treatment'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Parallax',
        value: 'title 3% of the card’s width · photo 2.5% the other way',
        plain:
          'As the card turns, the photo shifts toward the side that rises and the title away from it, as layers at different depths would.',
      },
      {
        kind: 'appearance',
        term: 'Overscan',
        value: 'photo at 112% of the card',
        plain: 'The photo is a little larger than the card, so it can shift without its edges showing.',
      },
    ],
  },
  {
    id: 'tilt-card-highlight',
    name: 'Sheen',
    variant: 'Follows the pointer',
    summary:
      'A soft white light on the card that moves with the pointer and fades in as the card comes forward, like light catching a glossy print.',
    aliases: ['glare', 'specular highlight', 'shine'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Soft white light',
        value: 'radial-gradient · white, 34% to 0',
        plain:
          'A plain white glow that fades out over half the card, never a color, so it reads as light on the surface rather than part of the picture.',
      },
      {
        kind: 'behavior',
        term: 'Moves with the tilt',
        value: 'fades in with the lift',
        plain: 'It sits where the card comes forward, and fades in and out as the card lifts and settles.',
      },
    ],
  },
];
