import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { IOS_SPRINGS } from '../../../motion';
import lakeLodge from '../photos/lake-lodge.webp';
import { FLICK_MS, flickCurve, flickEasing, PLOT_MS, RELEASE_AT } from './flick';
import styles from './SpringAnimation.module.css';

/**
 * SwiftUI's three named springs, side by side: the same pace (0.5s) and more bounce from one to the next. Each column
 * gets its curve and its easing once, from the same flick model the specs quote.
 */
const COLUMNS = [
  { id: 'smooth', name: 'Smooth', spring: IOS_SPRINGS.smooth },
  { id: 'snappy', name: 'Snappy', spring: IOS_SPRINGS.snappy },
  { id: 'bouncy', name: 'Bouncy', spring: IOS_SPRINGS.bouncy },
].map((column) => ({ ...column, curve: flickCurve(column.spring), easing: flickEasing(column.spring) }));

const TIMING = {
  '--plot-ms': `${PLOT_MS}ms`,
  '--flick-ms': `${FLICK_MS}ms`,
  '--release': RELEASE_AT,
  '--release-x': `${(FLICK_MS / PLOT_MS) * 100}%`,
} as CSSProperties;

/**
 * One beat of the loop: where the cards are going (the top or the bottom), which flick's curves are drawn, whether
 * they're fading for the next flick, whether the finger is down on the cards or flicking them, where the finger is
 * (as a share of the way up) and how long the beat lasts. Beats that `wait` hold while the tile is inspected or out of
 * view; the others always run to the end, so a card is never left in the air.
 */
type Step = {
  at: 'bottom' | 'top';
  curve: 'up' | 'down';
  fading?: boolean;
  touch?: boolean;
  flick?: boolean;
  finger: number;
  ms: number;
  wait?: boolean;
};

/**
 * The cards rest at the bottom under the curves of the last flick. A finger touches all three at once (the old curves
 * fade) and flicks them up; each spring carries its card on from the finger's speed, and its curve draws as it goes.
 * A rest at the top, then the same flick back down.
 */
const STEPS: Step[] = [
  { at: 'bottom', curve: 'down', finger: 0, ms: 2000, wait: true },
  { at: 'bottom', curve: 'down', fading: true, touch: true, finger: 0, ms: 240 },
  { at: 'top', curve: 'up', flick: true, finger: RELEASE_AT, ms: PLOT_MS + 300 },
  { at: 'top', curve: 'up', finger: RELEASE_AT, ms: 2000, wait: true },
  { at: 'top', curve: 'up', fading: true, touch: true, finger: 1, ms: 240 },
  { at: 'bottom', curve: 'down', flick: true, finger: 1 - RELEASE_AT, ms: PLOT_MS + 300 },
];

/** The still picture: the cards settled at the top, each over the whole curve that brought it there. */
const FINAL: Step = { at: 'top', curve: 'up', finger: RELEASE_AT, ms: 0 };

/** Steps through the loop; each step lasts its own time, and a waiting step held while not playing starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);
  const held = final || (STEPS[index].wait === true && !playing);

  useEffect(() => {
    if (held) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, held]);

  return final ? FINAL : STEPS[index];
}

/** One flick's curve, revealed from the left as time passes; the flick down draws the same curve upside down. */
function Trace({ dir, line, fill }: { dir: 'up' | 'down'; line: string; fill: string }) {
  return (
    <span className={styles.trace} data-dir={dir}>
      <svg className={styles.curve} viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <g transform={dir === 'down' ? 'matrix(1 0 0 -1 0 1000)' : undefined}>
          <path className={styles.overshoot} d={fill} />
          <path className={styles.line} d={line} />
        </g>
      </svg>
      <span className={styles.release} data-inspect="spring-animation-release" />
    </span>
  );
}

/**
 * Spring animation: SwiftUI's smooth, snappy and bouncy springs side by side, each moving the same photo card. In the
 * loop a finger flicks all three cards up at once and lets go: each spring carries its card on at the finger's speed,
 * past its resting place as far as its bounce allows, and settles; beside each card its position is drawn against
 * time as it moves, so the overshoot and the settling show. Then the same flick back down.
 */
export function SpringAnimation() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={{ ...TIMING, '--finger': step.finger } as CSSProperties}
      data-at={step.at}
      data-curve={step.curve}
      data-fading={step.fading || undefined}
      data-touch={step.touch || undefined}
      data-flick={step.flick || undefined}
    >
      {COLUMNS.map((column) => (
        <div key={column.id} className={styles.column} style={{ '--ease': column.easing } as CSSProperties}>
          <span className={styles.head} data-inspect="spring-animation-preset">
            <span className={styles.name}>{column.name}</span>
            <span className={styles.bounce}>bounce {column.spring.bounce}</span>
          </span>

          <div className={styles.stage}>
            <div className={styles.plot} data-inspect="spring-animation-curve">
              <span className={styles.rest} data-inspect="spring-animation-rest" />
              <span className={styles.start} />
              <Trace dir="up" {...column.curve} />
              <Trace dir="down" {...column.curve} />
              <span className={styles.pen} data-dir="up">
                <span className={styles.penY}>
                  <span className={styles.dot} />
                </span>
              </span>
              <span className={styles.pen} data-dir="down">
                <span className={styles.penY}>
                  <span className={styles.dot} />
                </span>
              </span>
              <span className={styles.ticks}>
                <span>0</span>
                <span className={styles.half}>{PLOT_MS / 2000}</span>
                <span>{PLOT_MS / 1000} s</span>
              </span>
            </div>

            <span className={styles.card} data-inspect="spring-animation">
              <img src={lakeLodge} alt="" />
            </span>
            {/* The finger: a touch drawn on the screen, as a screen recording shows it, the same flick on each card */}
            <span className={styles.finger} />
          </div>
        </div>
      ))}
    </div>
  );
}
