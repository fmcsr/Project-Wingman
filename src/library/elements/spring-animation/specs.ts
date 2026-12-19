import type { UiElementSpec } from '../../../catalog';
import { composeSpring, IOS_SPRINGS, springEasing, springPhysics } from '../../../motion';
import type { Spring } from '../../../motion';
import { FLICK_MS, overshoot, PLOT_MS, RELEASE_AT, RELEASE_SPEED, settlesAfter } from './flick';

const { smooth, snappy, bouncy } = IOS_SPRINGS;
const physics = springPhysics(snappy);
const percent = (share: number) => `${Number((share * 100).toFixed(1))}%`;
const damping = (spring: Spring) => springPhysics(spring).damping.toFixed(1);

/**
 * Parts of the Spring animation element, in the order they appear. `value` fields are the actual values from
 * SpringAnimation: its springs are SwiftUI's from src/motion, and its flick comes from its own model (flick.ts), as here.
 */
export const springAnimationSpecs: UiElementSpec[] = [
  {
    id: 'spring-animation',
    name: 'Spring animation',
    variant: 'Flicked card · SwiftUI’s smooth, snappy and bouncy',
    summary:
      'Motion that follows a spring rather than a clock: it picks up the speed of the finger that let it go, runs past its resting place as far as its bounce allows and settles back. That’s why it feels like a real object in the hand, and why it can be caught and thrown again at any moment.',
    aliases: [
      'bouncy animation',
      'springy motion',
      'physics animation',
      'elastic animation',
      'overshoot and settle',
      'the card bounces into place',
      'spring easing',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Carries the finger’s speed',
        value: `let go ${RELEASE_AT * 100}% of the way up after ${FLICK_MS}ms, moving ${RELEASE_SPEED} times the distance a second · the spring starts there, at that speed`,
        plain:
          'The finger drags the card for the first stretch and lets go mid-flick; the spring takes it from that exact place at that exact speed, so the card flies on instead of stopping to start again. A fixed-length animation would start from a standstill, and the hand-off would show.',
      },
      {
        kind: 'behavior',
        term: 'Interruptible',
        value: 'a new target keeps the current position and speed',
        plain:
          'Catch the card mid-flight and it stops under the finger; throw it again and a new spring starts from there at the new speed. A spring never has to finish first or jump, which is why sheets, cards and switches that people drag move on springs.',
      },
      {
        kind: 'behavior',
        term: 'Duration and bounce',
        value: `duration ${snappy.duration}s · bounce ${smooth.bounce}, ${snappy.bounce} and ${bouncy.bounce}`,
        plain:
          'Two numbers describe a spring the way people feel it. Duration is how long the move seems to take: its pace, the same for all three here. Bounce is how far it overshoots: 0 settles without going past, 0.15 goes a little past, 0.3 clearly.',
      },
      {
        kind: 'behavior',
        term: 'Stiffness and damping',
        value: `mass 1 · stiffness ${physics.stiffness.toFixed(1)} · damping ${damping(smooth)}, ${damping(snappy)} and ${damping(bouncy)} (ratio ${springPhysics(smooth).dampingRatio}, ${springPhysics(snappy).dampingRatio} and ${springPhysics(bouncy).dampingRatio})`,
        plain:
          'The same springs in physics terms, which Compose and animation libraries take. The stiffness comes from the duration (a stiffer spring is quicker) and the damping from the bounce (less damping, more overshoot).',
      },
      {
        kind: 'behavior',
        term: 'Overshoot',
        value: `this flick: smooth ${percent(overshoot(smooth))}, snappy ${percent(overshoot(snappy))}, bouncy ${percent(overshoot(bouncy))} past the resting place`,
        plain:
          'How far each card runs past the dashed line before it comes back. A faster flick runs further, since the spring keeps the finger’s speed, so the same spring answers a gentle flick and a hard one differently, as an object would.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: `no overshoot · the smooth spring (bounce ${smooth.bounce}) or a short fade`,
        plain:
          'When people turn motion down, nothing bounces: a dragged card still follows the finger, then settles on a spring without overshoot, and a move nobody drags becomes a quick fade.',
      },
    ],
    platforms: {
      ios: {
        name: 'Spring animation',
        api: 'SwiftUI Animation.spring(duration:bounce:), .smooth, .snappy and .bouncy · Spring',
      },
      android: { name: 'Spring', api: 'Jetpack Compose spring(dampingRatio, stiffness)' },
      web: { name: 'Spring easing', api: 'CSS linear() easing sampled from a spring; no built-in spring' },
    },
    useInstead: [
      {
        element: 'easing',
        when: 'When nothing is dragged or thrown and the move has a set length, like a fade or a color change: an easing curve is simpler to set.',
      },
      {
        element: 'rubber-banding',
        when: 'When a drag runs past the end of a list or a sheet’s last stop: the edge resists and springs back.',
      },
      {
        element: 'reduce-motion',
        when: 'When people have turned motion down: the bounce goes, and the move becomes a quick fade.',
      },
    ],
  },
  {
    id: 'spring-animation-preset',
    name: 'Named spring',
    variant: 'Smooth · Snappy · Bouncy',
    summary:
      'SwiftUI’s three ready-made springs, all with the same pace and more bounce from one to the next. Picking one by name, rather than tuning numbers, keeps every move in an app feeling related.',
    aliases: ['spring preset', 'spring style', 'animation preset'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Smooth',
        value: `.smooth · duration ${smooth.duration}s, bounce ${smooth.bounce} · Compose ${composeSpring(smooth)}`,
        plain:
          'Glides in and stops without going past. For things that shouldn’t wobble: money, health, everyday tools.',
      },
      {
        kind: 'behavior',
        term: 'Snappy',
        value: `.snappy · duration ${snappy.duration}s, bounce ${snappy.bounce} · Compose ${composeSpring(snappy)}`,
        plain: 'Quick, with a hint of overshoot that makes it feel crisp. What most of iOS moves like.',
      },
      {
        kind: 'behavior',
        term: 'Bouncy',
        value: `.bouncy · duration ${bouncy.duration}s, bounce ${bouncy.bounce} · Compose ${composeSpring(bouncy)}`,
        plain: 'Clearly overshoots and swings back. Playful: for games, celebrations and things meant to delight.',
      },
      {
        kind: 'behavior',
        term: 'As CSS',
        value: `linear() easings sampled from each spring · ${springEasing(smooth).duration}, ${springEasing(snappy).duration} and ${springEasing(bouncy).duration}ms`,
        plain:
          'The web has no spring of its own, so each one is written as a curve of points with the time it takes to settle. It can’t pick up a finger’s speed; a page that needs that runs the spring in script.',
      },
    ],
  },
  {
    id: 'spring-animation-curve',
    name: 'Position over time',
    variant: `The card’s height against time · ${PLOT_MS / 1000}s`,
    summary:
      'The card’s position drawn as it moves: up the side is how far it has come, across is time. The shaded bump above the dashed line is overshoot, and the wiggle after it is the spring settling.',
    aliases: ['animation curve', 'motion graph', 'spring curve'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Curve',
        value: { light: '2px · #007aff · overshoot shaded at 20%', dark: '2px · #0a84ff · overshoot shaded at 20%' },
        plain:
          'A blue line drawn from the left as the card moves, with a dot at its head that rises and falls with the card.',
      },
      {
        kind: 'behavior',
        term: 'Same pace, different finish',
        value: `all three rise together · they part once they near the resting place`,
        plain:
          'The three springs share a duration, so they climb at the same rate; only the end differs. Smooth eases in, snappy goes a hair past, bouncy swings past and back before it rests.',
      },
      {
        kind: 'behavior',
        term: 'Settling',
        value: `within 0.5% of the resting place ${settlesAfter(smooth)}, ${settlesAfter(snappy)} and ${settlesAfter(bouncy)}ms after letting go`,
        plain:
          'A spring has no set end: it’s done when it has all but stopped. With the same duration the three settle at about the same time; the bounce changes the path, not the pace.',
      },
    ],
  },
  {
    id: 'spring-animation-rest',
    name: 'Resting place',
    variant: 'Dashed line · the spring’s target',
    summary:
      'Where the spring is pulling the card. It’s the only place a spring needs to be told; how it gets there comes from the spring itself and the speed it started with.',
    aliases: ['target', 'end position', 'snap point'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Target, not a timeline',
        value: 'move the target mid-flight and the spring turns toward it',
        plain:
          'Change where it’s going while it moves, say to the other end, and the card turns around smoothly, keeping its speed, instead of restarting an animation.',
      },
    ],
  },
  {
    id: 'spring-animation-release',
    name: 'Hand-off',
    variant: `Let go after ${FLICK_MS}ms`,
    summary:
      'Where the finger let go and the spring took over. The curve runs through it without a kink: the spring starts at the place and the speed the finger left it.',
    aliases: ['release point', 'release velocity', 'fling'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Initial velocity',
        value:
          'SwiftUI DragGesture.Value.velocity into interpolatingSpring(duration:bounce:initialVelocity:) · Compose VelocityTracker into Animatable.animateTo(initialVelocity =)',
        plain:
          'The speed the finger had as it let go is handed to the spring, so a hard flick sends the card further past its resting place than a gentle one.',
      },
    ],
  },
];
