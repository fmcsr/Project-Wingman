import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { IOS_SPRINGS, springEasing } from '../../../motion';
import { StatusIcons } from '../StatusIcons';
import { FADE_FROM, FALL_EASING, FLIGHT_MS, LAUNCH_EASING, PIECES, STILL_AT, pieceAt } from './burst';
import styles from './Celebration.module.css';

/**
 * SwiftUI's springs as CSS easings: the box fills, the pie completes and All done arrives on the smooth spring; the
 * box and the pie's check pop on the bouncy one. The confetti flies on its own physics (./burst).
 */
const SMOOTH = springEasing(IOS_SPRINGS.smooth);
const BOUNCY = springEasing(IOS_SPRINGS.bouncy);

const MOTION = {
  '--smooth': SMOOTH.easing,
  '--smooth-ms': `${SMOOTH.duration}ms`,
  '--bouncy': BOUNCY.easing,
  '--bouncy-ms': `${BOUNCY.duration}ms`,
  '--launch': LAUNCH_EASING,
  '--fall': FALL_EASING,
  '--flight-ms': `${FLIGHT_MS}ms`,
  '--fade-ms': `${Math.round(FLIGHT_MS * (1 - FADE_FROM))}ms`,
} as CSSProperties;

/**
 * Where the project is: one task left, the finger on its box, done (the box fills, the confetti bursts, the pie
 * completes and All done arrives), settled, and the screen dimming to start over. `still` is the picture for reduced
 * motion: done, with the confetti caught in the air.
 */
type Phase = 'ready' | 'press' | 'done' | 'settled' | 'dim' | 'still';

/**
 * One moment of the loop and how long it lasts. Moments that `wait` hold while the tile is inspected or out of view;
 * the beats in between always run to the end, so the burst is never left hanging in the air.
 */
type Frame = { phase: Phase; ms: number; wait?: boolean };

/**
 * One task to go. A finger taps its box: the box fills, the confetti bursts out of it and drifts away in about a
 * second, the pie completes and All done replaces the due date. Then nothing moves for a good while: the moment is
 * over and the screen is calm. It dims, and the loop starts over.
 */
const SCRIPT: Frame[] = [
  { phase: 'ready', ms: 1800, wait: true },
  { phase: 'press', ms: 170 },
  { phase: 'done', ms: FLIGHT_MS + 300 },
  { phase: 'settled', ms: 3300, wait: true },
  { phase: 'dim', ms: 280 },
];

const FINAL: Frame = { phase: 'still', ms: 0 };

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

/** The project's tasks: seven already done, and the last one, which the loop checks off. */
const PROJECT = 'Release 2.4';
const LAST = 'Submit for review';
const DONE = [
  'Freeze the feature list',
  'Write the release notes',
  'Update the screenshots',
  'Run the regression pass',
  'Email the beta group',
  'Translate the store text',
  'Draft the launch post',
];
const TOTAL = DONE.length + 1;

/** Each piece's own flight, and where the still picture catches it, as custom properties for the stylesheet. */
const PIECE_STYLES = PIECES.map((piece) => {
  const still = pieceAt(piece, STILL_AT);
  return {
    '--dx': `${piece.dx}px`,
    '--rise': `${piece.rise}px`,
    '--drop': `${piece.drop}px`,
    '--spin': `${piece.spin}deg`,
    '--axis': piece.axis,
    '--delay': `${piece.delay}ms`,
    '--fade-delay': `${Math.round(piece.delay + FLIGHT_MS * FADE_FROM)}ms`,
    '--still': `${still.x.toFixed(1)}px ${still.y.toFixed(1)}px`,
    '--still-turn': `${Math.round(still.turn)}deg`,
  } as CSSProperties;
});

function Check({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 12.5l3.6 3.6L17.5 8.5" pathLength={1} />
    </svg>
  );
}

/**
 * Celebration: a project in a to-do app on an iPhone, its last task still open. In the loop a finger taps that
 * task's box: the box fills, a handful of confetti shapes burst out of it in the accent and two grays and drift
 * away, the project's pie completes and All done replaces the due date. Then the screen rests, calm, for longer than
 * all of that took. The still picture is the finished project with the confetti in the air.
 */
export function Celebration() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { phase } = useScript(playing, final);
  const finished = phase === 'done' || phase === 'settled' || phase === 'dim' || phase === 'still';

  return (
    <div ref={ref} className={styles.tile} style={MOTION} data-phase={phase}>
      <div className={styles.screen}>
        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>

        <div className={styles.app}>
          <div className={styles.nav}>
            <span className={styles.back}>
              <svg viewBox="0 0 12 20" aria-hidden="true">
                <path d="M10 2 2 10l8 8" />
              </svg>
              Projects
            </span>
            <svg className={styles.more} viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M7.6 12h.01M12 12h.01M16.4 12h.01" />
            </svg>
          </div>

          <div className={styles.header}>
            <span className={styles.titleRow}>
              <svg className={styles.pie} viewBox="0 0 24 24" aria-hidden="true" data-inspect="celebration-progress">
                <circle className={styles.ring} cx="12" cy="12" r="10.25" />
                <circle className={styles.wedge} cx="12" cy="12" r="4.25" pathLength={1} />
                <path className={styles.pieCheck} d="M7.6 12.4l3 3 5.8-6.4" pathLength={1} />
              </svg>
              <span className={styles.title}>{PROJECT}</span>
            </span>
            <span className={styles.status} data-inspect="celebration-message">
              <span className={styles.due}>1 to go · Due Friday</span>
              <span className={styles.allDone}>
                <Check className={styles.doneMark} />
                All done · {TOTAL} of {TOTAL}
              </span>
            </span>
          </div>

          <ul className={styles.list}>
            <li className={styles.row} data-last="" data-checked={finished || undefined}>
              <span className={styles.box} data-inspect="celebration-check">
                <span className={styles.fill} />
                <Check className={styles.check} />
                <span className={styles.finger} />
              </span>
              <span className={styles.task}>{LAST}</span>

              {/* The confetti: each piece launches, falls and tumbles on its own layer, from the middle of the box */}
              <span className={styles.burst} data-inspect="celebration">
                {PIECES.map((piece, index) => (
                  <span key={index} className={styles.launch} style={PIECE_STYLES[index]}>
                    <span className={styles.fall}>
                      <span className={styles.piece} data-shape={piece.shape} data-tone={piece.tone} />
                    </span>
                  </span>
                ))}
              </span>
            </li>
          </ul>

          <span className={styles.group}>Completed</span>
          <ul className={styles.list}>
            {DONE.map((task) => (
              <li key={task} className={styles.row} data-checked="">
                <span className={styles.box}>
                  <span className={styles.fill} />
                  <Check className={styles.check} />
                </span>
                <span className={styles.task}>{task}</span>
              </li>
            ))}
          </ul>
        </div>
        <span className={styles.homeIndicator} />
      </div>
    </div>
  );
}
