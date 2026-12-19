import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { IOS_SPRINGS, springEasing } from '../../../motion';
import styles from './Streak.module.css';

/**
 * SwiftUI's springs as CSS easings: the flame grows on the bouncy one, the count rolls on the snappy one, and today's
 * dot pops on the bouncy one as its check draws on the smooth one.
 */
const SMOOTH = springEasing(IOS_SPRINGS.smooth);
const SNAPPY = springEasing(IOS_SPRINGS.snappy);
const BOUNCY = springEasing(IOS_SPRINGS.bouncy);

const MOTION = {
  '--smooth': SMOOTH.easing,
  '--smooth-ms': `${SMOOTH.duration}ms`,
  '--snappy': SNAPPY.easing,
  '--snappy-ms': `${SNAPPY.duration}ms`,
  '--bouncy': BOUNCY.easing,
  '--bouncy-ms': `${BOUNCY.duration}ms`,
} as CSSProperties;

/**
 * Where the day is: today's goal not met yet (the flame gray, the streak at 6), the last minutes going in, the goal
 * met (the flame lights, the count rolls to 7, today's dot fills), the lit streak at rest, and the card dimming to
 * start over. `still` is the picture for reduced motion: the goal met and everything lit.
 */
type Phase = 'ready' | 'goal' | 'lit' | 'rest' | 'dim' | 'still';

/**
 * One moment of the loop, how many of today's minutes are in, and how long it lasts. Moments that `wait` hold while
 * the tile is inspected or out of view; the beats in between always run to the end.
 */
type Frame = { phase: Phase; minutes: number; ms: number; wait?: boolean };

/** Today's goal, in minutes, and the streak before today. */
const GOAL = 15;
const STREAK = 6;

/**
 * Twelve of fifteen minutes in, the flame gray. The last three go in a minute at a time, the goal is met, and the
 * flame lights and grows, the count rolls up and today's dot pops in one after another. The lit streak rests a good
 * while, then the card dims and the day starts over.
 */
const SCRIPT: Frame[] = [
  { phase: 'ready', minutes: 12, ms: 1800, wait: true },
  { phase: 'goal', minutes: 13, ms: 240 },
  { phase: 'goal', minutes: 14, ms: 240 },
  { phase: 'goal', minutes: 15, ms: 320 },
  { phase: 'lit', minutes: 15, ms: 1100 },
  { phase: 'rest', minutes: 15, ms: 3200, wait: true },
  { phase: 'dim', minutes: 15, ms: 300 },
];

const FINAL: Frame = { phase: 'still', minutes: GOAL, ms: 0 };

/** Steps through the script; each frame lasts its own time, and a waiting frame held while not playing starts over. */
function useScript(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);
  const held = final || (SCRIPT[index].wait === true && !playing);

  useEffect(() => {
    if (held) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % SCRIPT.length), SCRIPT[index].ms);
    return () => window.clearTimeout(id);
  }, [index, held]);

  return final ? FINAL : SCRIPT[index];
}

/** This week, Monday first: four days done, today (Friday), and two still to come. */
const WEEK = [
  { label: 'M', state: 'done' },
  { label: 'T', state: 'done' },
  { label: 'W', state: 'done' },
  { label: 'T', state: 'done' },
  { label: 'F', state: 'today' },
  { label: 'S', state: 'later' },
  { label: 'S', state: 'later' },
] as const;

/**
 * The flame, drawn for this card: a tall tongue with a smaller one at its left, and a core inside. The gray one is
 * underneath; the lit one fades in over it.
 */
const FLAME =
  'M20 46C11.2 46 5 40 5 31.6 5 25.2 8.4 20.6 11.6 16.2c.8 3.4 2.2 5.8 4.6 7.2C16.2 14.2 19.2 7.6 23.6 2c1 7 4.8 11.6 7.8 16.4 2.3 3.8 3.6 8 3.6 12.6C35 40 28.8 46 20 46z';
const CORE =
  'M20 43.4c-4.3 0-7.2-3-7.2-7.1 0-4 3-6.6 5.1-9.8.7 2.4 2 4 3.8 4.8.4-2.4 1.2-4.4 2.6-6.2 1.9 2.9 3 6.6 3 10.4 0 4.9-3 7.9-7.3 7.9z';

function Check({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 12.6l3.3 3.3L17.2 9" pathLength={1} />
    </svg>
  );
}

/**
 * Streak: a card from a habit app with a flame, the number of days in a row and this week as a row of dots. In the
 * loop the last minutes of today's goal go in, and the moment it's met the gray flame lights and grows, the count
 * rolls from 6 to 7 and today's dot fills with a small pop. The still picture is the lit streak, today done.
 */
export function Streak() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { phase, minutes } = useScript(playing, final);
  const lit = phase === 'lit' || phase === 'rest' || phase === 'dim' || phase === 'still';

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={{ ...MOTION, '--goal': minutes / GOAL } as CSSProperties}
      data-phase={phase}
      data-lit={lit || undefined}
    >
      <div className={styles.card}>
        <div className={styles.streak} data-inspect="streak">
          <svg className={styles.flame} viewBox="0 0 40 48" aria-hidden="true" data-inspect="streak-flame">
            <g className={styles.unlit}>
              <path d={FLAME} />
              <path className={styles.unlitCore} d={CORE} />
            </g>
            <g className={styles.lit}>
              <path d={FLAME} />
              <path className={styles.litCore} d={CORE} />
            </g>
          </svg>
          <span className={styles.count}>
            <span className={styles.digits} data-inspect="streak-days">
              <span className={styles.roll}>
                <span>{STREAK}</span>
                <span>{STREAK + 1}</span>
              </span>
            </span>
            <span className={styles.label}>day streak</span>
          </span>
        </div>

        <ol className={styles.week} data-inspect="streak-week">
          {WEEK.map((day, index) => (
            <li key={index} className={styles.day} data-state={day.state}>
              <span className={styles.dayLabel}>{day.label}</span>
              <span className={styles.dot}>
                <span className={styles.dotFill} />
                {day.state !== 'later' && <Check className={styles.dotCheck} />}
              </span>
            </li>
          ))}
        </ol>

        <div className={styles.goal} data-inspect="streak-goal">
          <span className={styles.goalText}>
            <span>{minutes >= GOAL ? 'Goal met' : 'Today’s goal'}</span>
            <span className={styles.minutes}>
              {minutes} of {GOAL} min
            </span>
          </span>
          <span className={styles.bar}>
            <span className={styles.barFill} />
          </span>
        </div>
      </div>
    </div>
  );
}
