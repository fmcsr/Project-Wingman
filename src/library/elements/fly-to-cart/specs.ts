import type { UiElementSpec } from '../../../catalog';
import { COMPOSE_SPRING, MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';

const FLY = `${MATERIAL_DURATION.long2}ms`;

/**
 * Parts of the Fly to cart element, in the order they appear. `value` fields are the actual values from FlyToCart,
 * and its timing is the one FlyToCart runs.
 */
export const flyToCartSpecs: UiElementSpec[] = [
  {
    id: 'fly-to-cart',
    name: 'Fly to cart',
    htmlTag: '<img alt="">',
    variant: 'Copy of the photo, in flight',
    summary:
      'A small copy of the product photo that lifts off the page and flies on a curve into the bag. It shows where the item went, so the bag’s new count is no surprise, and it answers the tap without covering the page.',
    aliases: [
      'add to cart animation',
      'flying product image',
      'product flies to the cart',
      'add to bag animation',
      'cart animation',
      'image that flies to the basket',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Lift',
        value: `scale 0.8 → 1 · ${MATERIAL_DURATION.medium1}ms ${MATERIAL_EASING.emphasizedDecelerate}`,
        plain: 'The copy rises off the photo with a deeper shadow, so it reads as the item itself being picked up.',
      },
      {
        kind: 'behavior',
        term: 'Arc',
        value: `${FLY} · across: linear · up: ${MATERIAL_EASING.standardDecelerate}`,
        plain:
          'Two timings at once make the path: it moves across at an even pace while it rises quickly and levels out, so it curves into the bag the way a thrown thing would.',
      },
      {
        kind: 'behavior',
        term: 'Shrink and land',
        value: `scale 1 → 0.24 · ${FLY} ${MATERIAL_EASING.standardAccelerate} · fades in the last 100ms`,
        plain:
          'It keeps its size for most of the way and shrinks as it nears the bag, as if dropping in, then disappears just as it gets there.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'no flight · the count changes in place',
        plain: 'The bag’s count updates without anything crossing the screen; a confirmation can name the item instead.',
      },
      {
        kind: 'appearance',
        term: 'Copy',
        value: '76px · border-radius: 14px · box-shadow: 0 10px 24px rgb(0 0 0 / 0.22)',
        plain: 'A rounded thumbnail of the product photo, small enough to fly without hiding the page.',
      },
    ],
    platforms: {
      ios: {
        name: 'Fly to cart',
        api: 'Custom view; no built-in component (SwiftUI keyframeAnimator(initialValue:trigger:content:keyframes:))',
      },
      android: {
        name: 'Fly to cart',
        api: 'Custom view; no built-in component (Jetpack Compose Animatable)',
      },
      web: { name: 'Fly to cart', api: 'Custom component; no built-in one (Element.animate())' },
    },
    useInstead: [
      {
        element: 'toast-stack',
        when: 'When people should know what was added: a short message that names the item, with a link to the bag.',
      },
      {
        element: 'inline-alert',
        when: 'When the confirmation belongs on the page itself, next to the button, like “Added: Rally Mid, size 42.”',
      },
      {
        element: 'quantity-stepper',
        when: 'When people add several of the same thing, like groceries, and want to see the number change right there.',
      },
    ],
  },
  {
    id: 'fly-to-cart-bag',
    name: 'Bag',
    htmlTag: '<a href="/bag">',
    variant: 'Bounces as the item lands',
    summary: 'The bag in the top bar, where the copy lands: it swells as it catches the item and springs back.',
    aliases: ['shopping bag icon', 'cart icon', 'basket icon'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Bounce',
        value: `scale 1 → 1.22 in ${MATERIAL_DURATION.short2}ms · back on spring(dampingRatio ${COMPOSE_SPRING.dampingRatio.mediumBouncy}, stiffness ${COMPOSE_SPRING.stiffness.mediumLow})`,
        plain:
          'A quick swell and a springy settle, like a bag taking a little weight: Compose’s medium-bouncy damping on its medium-low stiffness.',
      },
    ],
  },
  {
    id: 'fly-to-cart-badge',
    name: 'Count',
    htmlTag: '<span>',
    variant: '2 → 3',
    summary: 'How many things are in the bag, on Material’s large badge. The new number rolls up into place as the item lands.',
    aliases: ['cart count', 'cart badge', 'item count'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Roll',
        value: `translateY(-16px) · ${MATERIAL_DURATION.medium2}ms ${MATERIAL_EASING.emphasizedDecelerate}`,
        plain: 'The old number moves up and out as the new one comes up from below, so the change is easy to catch.',
      },
      {
        kind: 'appearance',
        term: 'Badge',
        value: {
          light: '16px · border-radius: 8px · background: #b3261e · color: #fff',
          dark: '16px · border-radius: 8px · background: #f2b8b5 · color: #601410',
        },
        plain: 'Material’s large badge in its error red, the color its badges come in.',
      },
    ],
  },
  {
    id: 'fly-to-cart-button',
    name: 'Add to bag',
    htmlTag: '<button>',
    variant: 'Filled · pill',
    summary: 'The button that starts it all: a ripple spreads from the finger, and the copy lifts off the photo above it.',
    aliases: ['add to bag button', 'bag button with ripple'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Ripple',
        value: `from the finger · ${MATERIAL_DURATION.long1}ms ${MATERIAL_EASING.emphasizedDecelerate} · opacity 0.16`,
        plain: 'Android’s touch answer: a circle of light spreads from where the finger landed.',
      },
      {
        kind: 'appearance',
        term: 'Button',
        value: {
          light: '48px · border-radius: 24px · background: #1b1b1b · color: #fff',
          dark: '48px · border-radius: 24px · background: #ececec · color: #131313',
        },
        plain: 'A full-width pill in the shop’s ink, the one strong shape on the page.',
      },
    ],
  },
];
