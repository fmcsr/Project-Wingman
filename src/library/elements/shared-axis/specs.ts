import type { UiElementSpec } from '../../../catalog';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';
import { FADE_THROUGH_THRESHOLD, thresholdTime } from '../fade-through/fadeThroughEasing';

const DURATION = MATERIAL_DURATION.long1;
const THRESHOLD = Math.round(FADE_THROUGH_THRESHOLD * 100);
/** When the leaving step is gone: the emphasized easing gets 35% of the way in about the first 15% of the time */
const GONE = Math.round(DURATION * thresholdTime(MATERIAL_EASING.emphasized));

/**
 * Parts of the Shared axis element, in the order they appear. `value` fields are the actual values from SharedAxis;
 * its timing comes from src/motion, as here.
 */
export const sharedAxisSpecs: UiElementSpec[] = [
  {
    id: 'shared-axis',
    name: 'Shared axis',
    variant: 'Checkout steps · Material 3, X axis',
    summary:
      'Screens in a sequence move along one line: Next slides the current step out to the left and brings the next one in from the right, both fading on the way, and Back runs the move the other way. The direction tells people where they are in the sequence and which way is back.',
    aliases: [
      'slide between steps',
      'step transition',
      'wizard animation',
      'next screen slides in',
      'checkout steps animation',
      'horizontal page transition',
      'onboarding slide',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'One axis for the sequence',
        value: 'X: steps side by side · Y: stacked top to bottom · Z: in and out',
        plain:
          'Material’s shared axis comes in three directions. X, shown here, is for steps in an order, like a checkout or an onboarding. Y moves them up and down instead, for content stacked in a column. Z grows and shrinks the screens instead of sliding them, for going into something and back out.',
      },
      {
        kind: 'behavior',
        term: 'Timing',
        value: `${DURATION}ms · emphasized, ${MATERIAL_EASING.emphasized}`,
        plain:
          'Material’s long duration on the emphasized easing: the steps start quickly and slow down gently into place.',
      },
      {
        kind: 'behavior',
        term: 'Slide and fade',
        value: `30px · out over the first ${THRESHOLD}% of the progress, gone by ${GONE}ms · in over the rest`,
        plain:
          'Both steps slide the same way, a short distance, while the leaving one fades out almost at once and the arriving one fades in. The short slide is enough to show the direction without carrying whole screens across.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'a fade, no slide',
        plain:
          'When people turn motion down, the steps simply fade from one to the next; the progress still shows which way they went.',
      },
    ],
    platforms: {
      android: { name: 'Shared axis', api: 'MaterialSharedAxis (Views) · Jetpack Compose AnimatedContent' },
      web: { name: 'View transition', api: 'View Transitions API (::view-transition-old(), ::view-transition-new())' },
    },
    useInstead: [
      {
        element: 'fade-through',
        when: 'When the screens have no order, like the destinations of a navigation bar.',
      },
      {
        element: 'progress-stepper',
        when: 'When people need to see the steps’ names and jump between them, not just move along them.',
      },
      {
        element: 'container-transform',
        when: 'When the next screen opens out of something on this one, like a card in a list.',
      },
    ],
  },
  {
    id: 'shared-axis-progress',
    name: 'Progress',
    variant: 'A segment per step',
    summary:
      'How far along the checkout is: three segments, filled up to the current step. They fill and empty with the same move as the steps, so the bar and the steps always go the same way.',
    aliases: ['step progress', 'progress bar', 'steps left'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Segments',
        value: { light: '#8b5000 done, #ffdcbf to come · 4px tall', dark: '#ffb874 done, #6a3c00 to come · 4px tall' },
        plain: 'Three short bars with small gaps between them, one per step, so the number of steps is clear at a glance.',
      },
      {
        kind: 'behavior',
        term: 'Fills with the step',
        value: `${DURATION}ms · emphasized`,
        plain: 'Next fills the next segment from its start; Back empties it back towards its start.',
      },
    ],
  },
  {
    id: 'shared-axis-back',
    name: 'Back button',
    htmlTag: '<button>',
    variant: 'Outlined',
    summary:
      'Goes to the step before. The steps slide the other way, so going back feels like retracing the way you came.',
    aliases: ['previous step', 'go back'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Reverses the move',
        value: 'the current step slides right · the one before comes in from the left',
        plain: 'The same move as Next, played in the other direction.',
      },
      {
        kind: 'appearance',
        term: 'Not on the first step',
        value: '38% opacity on step 1',
        plain: 'There’s nothing before the first step, so Back is shown but dimmed there.',
      },
    ],
  },
  {
    id: 'shared-axis-next',
    name: 'Next button',
    htmlTag: '<button>',
    variant: 'Filled · Place order on the last step',
    summary:
      'Goes to the next step: the current one slides out to the left and the next one comes in from the right. On the last step it says what it does instead: Place order.',
    aliases: ['continue', 'next step', 'continue button'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Filled',
        value: { light: '#8b5000, white label · 40px tall', dark: '#ffb874, #4a2800 label · 40px tall' },
        plain: 'The strongest button on the screen, because moving on is what most people do here.',
      },
      {
        kind: 'behavior',
        term: 'Names the last step',
        value: '“Next” → “Place order”',
        plain: 'The last tap does something real, so the button says what, and it’s wide enough for both labels.',
      },
    ],
  },
];
