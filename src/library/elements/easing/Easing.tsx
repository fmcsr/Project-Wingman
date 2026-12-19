import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import amani from '../photos/amani.webp';
import clara from '../photos/clara.webp';
import erik from '../photos/erik.webp';
import imani from '../photos/imani.webp';
import trail from '../photos/trail.webp';
import { bezierNumbers, curvePath, CURVES, FITS, MOVE_MS } from './curves';
import styles from './Easing.module.css';

/** Each column's curve: its plot and the easing its sheet and playhead move on, worked out once. */
const COLUMNS = CURVES.map((curve) => ({
  ...curve,
  path: curvePath(curve.bezier),
  numbers: bezierNumbers(curve.bezier),
}));

/** The people the share sheet offers, as on a phone's share sheet */
const PEOPLE = [amani, clara, erik, imani];

/**
 * One beat of the loop: whether the sheet is arriving or leaving, whether it's up, whether the playheads have run,
 * whether the move is playing now (only then do things move), whether the curve that suits the move is marked, and
 * how long the beat lasts. Beats that `wait` hold while the tile is inspected or out of view.
 */
type Step = {
  phase: keyof typeof FITS;
  open: boolean;
  played: boolean;
  run?: boolean;
  fit?: boolean;
  ms: number;
  wait?: boolean;
};

/**
 * A share sheet arrives over a photo in all four columns at once, each on its own curve, in the same 500ms; ease out,
 * the one that suits an arrival, is marked. The playheads go back to the start and the sheets leave the same way;
 * now ease in is marked.
 */
const STEPS: Step[] = [
  { phase: 'arrive', open: false, played: false, ms: 1000, wait: true },
  { phase: 'arrive', open: true, played: true, run: true, ms: MOVE_MS + 300 },
  { phase: 'arrive', open: true, played: true, fit: true, ms: 2400, wait: true },
  { phase: 'leave', open: true, played: false, ms: 800 },
  { phase: 'leave', open: false, played: true, run: true, ms: MOVE_MS + 300 },
  { phase: 'leave', open: false, played: true, fit: true, ms: 2400, wait: true },
];

/** The still picture: the sheets up after arriving, the playheads at the end and ease out marked. */
const FINAL: Step = { phase: 'arrive', open: true, played: true, fit: true, ms: 0 };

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

/**
 * Easing: the same move, a share sheet rising over a photo on an Android phone, run with four curves side by side in
 * the same 500ms: linear, ease in, ease out and Material's emphasized. Above each sheet its curve is plotted, and a
 * playhead runs along it as the sheet moves, all four at the same moment. The sheets arrive, and ease out is marked as
 * the curve for arriving; they leave, and ease in is marked as the curve for leaving.
 */
export function Easing() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={{ '--move': `${MOVE_MS}ms` } as CSSProperties}
      data-phase={step.phase}
      data-open={step.open || undefined}
      data-played={step.played || undefined}
      data-run={step.run || undefined}
      data-fit={step.fit || undefined}
    >
      <span className={styles.caption} data-inspect="easing-rule">
        <span className={styles.phases}>
          <span className={styles.arrive}>
            Arriving <span className={styles.verdict}>· ease out slows into place</span>
          </span>
          <span className={styles.leave}>
            Leaving <span className={styles.verdict}>· ease in speeds up as it goes</span>
          </span>
        </span>
        <span className={styles.each}>{MOVE_MS} ms each</span>
      </span>

      <div className={styles.columns}>
        {COLUMNS.map((column) => (
          <div
            key={column.id}
            className={styles.column}
            style={{ '--ease': column.css } as CSSProperties}
            data-fit={(step.fit && FITS[step.phase] === column.id) || undefined}
          >
            <span className={styles.ring} />
            <span className={styles.about} data-inspect="easing-curve">
              <span className={styles.head}>
                <span className={styles.name}>{column.name}</span>
                <svg className={styles.check} viewBox="0 0 16 16" aria-hidden="true">
                  <circle cx="8" cy="8" r="8" />
                  <path d="M4.5 8.2l2.3 2.3 4.7-4.9" />
                </svg>
                <span className={styles.numbers}>{column.numbers}</span>
              </span>
              <span className={styles.plot}>
                <svg className={styles.graph} viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
                  <path className={styles.curve} d={column.path} />
                  <path className={styles.curveFit} d={column.path} />
                </svg>
                <span className={styles.cursor} data-inspect="easing-playhead">
                  <span className={styles.cursorY}>
                    <span className={styles.dot} />
                  </span>
                </span>
              </span>
            </span>

            <span className={styles.screen}>
              <img className={styles.photo} src={trail} alt="" />
              <span className={styles.scrim} />
              <span className={styles.sheet} data-inspect="easing">
                <span className={styles.handle} />
                <span className={styles.title}>Share</span>
                <span className={styles.people}>
                  {PEOPLE.map((photo) => (
                    <img key={photo} src={photo} alt="" />
                  ))}
                </span>
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
