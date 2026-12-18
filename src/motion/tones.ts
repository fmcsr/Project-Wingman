import { springPhysics } from './spring';
import type { Spring } from './spring';
import { IOS_SPRINGS } from './tokens';

/** The motion language a brief asks for: one set of springs and durations for every element in it. */
export type MotionTone = 'calm' | 'snappy' | 'playful';

export type ToneValues = {
  name: string;
  /** What it feels like and where it fits. */
  description: string;
  /** For anything that moves or changes size. */
  spring: Spring;
  /** SwiftUI's name for the same spring. */
  swiftUI: string;
  /** Milliseconds for fades and color changes, by the size of what changes. */
  durations: { small: number; medium: number; large: number };
  /** Milliseconds between the items of a list arriving one after another. */
  stagger: number;
};

/** Each tone builds on one of SwiftUI's named springs, so iOS gets its own and Android and the web the same motion. */
export const MOTION_TONES: Record<MotionTone, ToneValues> = {
  calm: {
    name: 'Calm',
    description: 'Smooth and unhurried, and nothing overshoots. For money, health and tools people use all day.',
    spring: IOS_SPRINGS.smooth,
    swiftUI: '.smooth',
    durations: { small: 200, medium: 300, large: 450 },
    stagger: 40,
  },
  snappy: {
    name: 'Snappy',
    description: 'Quick and crisp, with a hint of bounce. What most apps feel like.',
    spring: IOS_SPRINGS.snappy,
    swiftUI: '.snappy',
    durations: { small: 150, medium: 250, large: 350 },
    stagger: 30,
  },
  playful: {
    name: 'Playful',
    description: 'Bouncy and lively. For games, learning and social apps.',
    spring: IOS_SPRINGS.bouncy,
    swiftUI: '.bouncy',
    durations: { small: 200, medium: 350, large: 500 },
    stagger: 50,
  },
};

export const MOTION_TONE_ORDER: MotionTone[] = ['calm', 'snappy', 'playful'];
export const DEFAULT_MOTION_TONE: MotionTone = 'snappy';

export function isMotionTone(value: unknown): value is MotionTone {
  return typeof value === 'string' && Object.hasOwn(MOTION_TONES, value);
}

/** A spring as Jetpack Compose writes it: the same damping ratio and stiffness, so it moves the same. */
export function composeSpring(spring: Spring) {
  const { dampingRatio, stiffness } = springPhysics(spring);
  return `spring(dampingRatio = ${Number(dampingRatio.toFixed(2))}f, stiffness = ${Math.round(stiffness)}f)`;
}
