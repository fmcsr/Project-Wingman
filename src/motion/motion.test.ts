import { describe, expect, it } from 'vitest';
import {
  cubicBezier,
  IOS_SPRINGS,
  linearEasing,
  MATERIAL_EASING,
  settlingTime,
  springEasing,
  springPhysics,
  springProgress,
  WINGMAN_SPRING,
} from '.';
import type { Spring } from '.';

const [tokens] = Object.values(
  import.meta.glob<string>('../styles/tokens.css', { query: '?raw', import: 'default', eager: true }),
);

/** The furthest the spring gets in its first two seconds. */
const peak = (spring: Spring) =>
  Math.max(...Array.from({ length: 2000 }, (_, ms) => springProgress(spring, ms / 1000)));

describe('a spring', () => {
  it('starts at rest and ends where it was going', () => {
    for (const spring of Object.values(IOS_SPRINGS)) {
      expect(springProgress(spring, 0)).toBeCloseTo(0, 10);
      expect(springProgress(spring, 3)).toBeCloseTo(1, 4);
    }
  });

  it('overshoots only when it bounces, and further the more it bounces', () => {
    expect(peak(IOS_SPRINGS.smooth)).toBeLessThanOrEqual(1);
    expect(peak(IOS_SPRINGS.snappy)).toBeGreaterThan(1);
    expect(peak(IOS_SPRINGS.bouncy)).toBeGreaterThan(peak(IOS_SPRINGS.snappy));
  });

  it('is nearly there after its duration when it doesn’t bounce', () => {
    expect(springProgress(IOS_SPRINGS.smooth, 0.5)).toBeGreaterThan(0.98);
    expect(settlingTime(IOS_SPRINGS.smooth)).toBeLessThan(1);
  });

  it('has the stiffness and damping ratio SwiftUI gives it', () => {
    const { stiffness, dampingRatio } = springPhysics({ duration: 0.5, bounce: 0.15 });
    expect(stiffness).toBeCloseTo((4 * Math.PI) ** 2, 6);
    expect(dampingRatio).toBeCloseTo(0.85, 10);
    // Below 0 it's overdamped: slower than a spring that doesn't bounce
    expect(springPhysics({ duration: 1, bounce: -0.5 }).dampingRatio).toBeCloseTo(2, 10);
    expect(springProgress({ duration: 1, bounce: -0.5 }, 0.5)).toBeLessThan(springProgress({ duration: 1, bounce: 0 }, 0.5));
  });

  it('becomes a CSS easing that starts at 0, ends at 1 and runs until it settles', () => {
    const { easing, duration } = springEasing(IOS_SPRINGS.snappy);
    expect(easing).toMatch(/^linear\(0, [-\d., ]+, 1\)$/);
    expect(duration).toBe(Math.round(settlingTime(IOS_SPRINGS.snappy) * 1000));
  });
});

describe('a cubic-bezier easing', () => {
  it('runs from 0 to 1 along its curve', () => {
    const straight = cubicBezier('cubic-bezier(0, 0, 1, 1)');
    expect(straight(0)).toBeCloseTo(0, 6);
    expect(straight(0.25)).toBeCloseTo(0.25, 6);
    expect(straight(1)).toBeCloseTo(1, 6);
    // Material's emphasized decelerate is most of the way there by half time
    expect(cubicBezier(MATERIAL_EASING.emphasizedDecelerate)(0.5)).toBeGreaterThan(0.9);
    expect(cubicBezier(MATERIAL_EASING.emphasizedAccelerate)(0.5)).toBeLessThan(0.2);
  });

  it('becomes a CSS easing sampled 60 times', () => {
    const easing = linearEasing(cubicBezier('cubic-bezier(0, 0, 1, 1)'));
    expect(easing).toMatch(/^linear\(0, 0\.0167, [-\d., ]+, 1\)$/);
    expect(easing.split(',')).toHaveLength(61);
  });
});

describe('Wingman’s own spring', () => {
  it('is the one the CSS uses', () => {
    const { easing, duration } = springEasing(WINGMAN_SPRING);
    expect(tokens).toContain(`--spring: ${easing};`);
    expect(tokens).toContain(`--spring-duration: ${duration}ms;`);
  });
});
