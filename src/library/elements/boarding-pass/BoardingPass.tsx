import { useEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import styles from './BoardingPass.module.css';

/** Juniper Air's mark: three berries on a 24px grid. */
function JuniperMark({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.6" />
      <circle cx="7.9" cy="15" r="3.6" />
      <circle cx="16.1" cy="15" r="3.6" />
    </svg>
  );
}

/**
 * The pass's 2D barcode: a 25-module code with three finder squares in its corners, an alignment square, the dotted
 * timing lines between the finders, and data modules from a fixed seed, so it's the same code every time. Drawn once,
 * as one path.
 */
const BARCODE = (() => {
  const size = 25;
  const dark = Array.from({ length: size }, () => Array<boolean | null>(size).fill(null));
  const square = (x: number, y: number, outer: number) => {
    for (let row = -1; row <= outer; row++) {
      for (let col = -1; col <= outer; col++) {
        const [cx, cy] = [x + col, y + row];
        if (cx < 0 || cy < 0 || cx >= size || cy >= size) continue;
        const ring = Math.min(row, col, outer - 1 - row, outer - 1 - col);
        // A dark ring, a light ring, a dark core, and a light border around it all
        dark[cy][cx] = ring >= 0 && ring !== 1;
      }
    }
  };
  square(0, 0, 7);
  square(size - 7, 0, 7);
  square(0, size - 7, 7);
  square(size - 9, size - 9, 5);
  for (let i = 8; i < size - 8; i++) {
    dark[6][i] = i % 2 === 0;
    dark[i][6] = i % 2 === 0;
  }
  // A small linear congruential generator, so the data modules never change
  let seed = 20_251_120;
  const random = () => {
    seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
    return seed / 2_147_483_648;
  };
  let path = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const on = dark[y][x] ?? random() < 0.48;
      if (on) path += `M${x} ${y}h1v1h-1z`;
    }
  }
  return path;
})();

/**
 * Where the loop is: the pass as issued; the gate just changed, highlighted, with the notification in; the highlight
 * faded and the notification still in; the notification gone; and a dip to start over.
 */
type Phase = 'issued' | 'changed' | 'noted' | 'settled' | 'dip';

/**
 * The pass rests with gate D7. Then an update arrives: the notification slides down saying the gate has changed, and
 * the gate field on the pass turns to D12 with a short highlight. The notification slides away, the pass rests with
 * the new gate, and it dips out and back to start over.
 */
const STEPS: { phase: Phase; ms: number }[] = [
  { phase: 'issued', ms: 1900 },
  { phase: 'changed', ms: 1500 },
  { phase: 'noted', ms: 1900 },
  { phase: 'settled', ms: 2200 },
  { phase: 'dip', ms: 380 },
];

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean): Phase {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing]);

  // The still picture: the gate just changed, with the notification in view
  return final ? 'changed' : STEPS[index].phase;
}

/** One field of the pass: a small uppercase label over its value. */
function Field({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <span className={`${styles.field} ${className ?? ''}`}>
      <span className={styles.fieldLabel}>{label}</span>
      <span className={styles.fieldValue}>{value}</span>
    </span>
  );
}

/** Stroke icons on a 24px grid, in the style of the system's symbols. */
const BACK = 'M14.5 4.5 7 12l7.5 7.5';
const SHARE =
  'M12 3.5v11M8 7.5l4-4 4 4M7.5 10.5H6.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6.5a2 2 0 0 0-2-2h-1';
const INFO = 'M12 10.5v7M12 6.6v.1';

/**
 * Boarding pass: a flight's pass as a Wallet-style app shows it on an iPhone screen (on a squarer picture, the top of
 * a phone). In the layout of a Wallet boarding pass: the airline's logo with the seat and gate, the airports' codes
 * with a plane between them, notches where a paper pass would be torn, two rows of the flight's details, and a 2D
 * barcode to scan at the gate. In the loop the airline changes the gate: its notification arrives and the gate on the
 * pass turns to the new one with a short highlight.
 */
export function BoardingPass() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const phase = useSteps(playing, final);

  return (
    <div ref={ref} className={styles.tile} data-phase={phase}>
      <div className={styles.screen}>
        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>

        {/* Back on the left; Share and the pass's details share one capsule on the right */}
        <div className={styles.topBar}>
          <span className={styles.glass}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={BACK} />
            </svg>
          </span>
          <span className={styles.glass}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={SHARE} />
            </svg>
            <svg viewBox="0 0 24 24" data-icon="info" aria-hidden="true">
              <path d={INFO} />
            </svg>
          </span>
        </div>

        <div className={styles.passPlace}>
          <div className={styles.pass} data-inspect="boarding-pass">
            <div className={styles.header} data-inspect="boarding-pass-header">
              <span className={styles.airline}>
                <JuniperMark className={styles.logo} />
                Juniper Air
              </span>
              <Field label="Seat" value="14A" className={styles.seat} />
              <span className={`${styles.field} ${styles.gate}`} data-inspect="boarding-pass-gate">
                <span className={styles.fieldLabel}>Gate</span>
                <span className={styles.gateValues}>
                  <span className={styles.fieldValue} data-gate="old">
                    D7
                  </span>
                  <span className={styles.fieldValue} data-gate="new">
                    D12
                  </span>
                </span>
              </span>
            </div>

            <div className={styles.route} data-inspect="boarding-pass-route">
              <span className={styles.airport}>
                <span className={styles.fieldLabel}>Amsterdam</span>
                <span className={styles.code}>AMS</span>
              </span>
              <svg className={styles.plane} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21.2 12c0-.8-.6-1.3-1.4-1.3h-5L9.8 3.4H7.9l2.7 7.3H5.6L4 8.6H2.6l1 3.4-1 3.4H4l1.6-2.1h5l-2.7 7.3h1.9l5-7.3h5c.8 0 1.4-.5 1.4-1.3z" />
              </svg>
              <span className={styles.airport} data-side="arrival">
                <span className={styles.fieldLabel}>Lisbon</span>
                <span className={styles.code}>LIS</span>
              </span>
            </div>

            <div className={styles.details} data-inspect="boarding-pass-fields">
              <span className={styles.row}>
                <Field label="Boards" value="10:05" />
                <Field label="Departs" value="10:40" />
                <Field label="Group" value="B" />
                <Field label="Flight" value="JN 482" />
              </span>
              <span className={styles.row}>
                <Field label="Passenger" value="Leila Haddad" />
                <Field label="Date" value="Nov 20" />
                <Field label="Class" value="Economy" />
              </span>
            </div>

            <div className={styles.barcode} data-inspect="boarding-pass-barcode">
              <span className={styles.code2d}>
                <svg viewBox="0 0 25 25" shapeRendering="crispEdges" aria-hidden="true">
                  <path d={BARCODE} />
                </svg>
              </span>
              <span className={styles.booking}>QX7R2M</span>
            </div>
          </div>
        </div>

        {/* The pass's update arrives as a notification with the airline's change message */}
        <div className={styles.banner} data-inspect="boarding-pass-notification">
          <span className={styles.bannerIcon}>
            <JuniperMark className={styles.bannerMark} />
          </span>
          <span className={styles.bannerText}>
            <span className={styles.bannerTop}>
              <span className={styles.bannerTitle}>Juniper Air</span>
              <span className={styles.bannerTime}>now</span>
            </span>
            <span className={styles.bannerBody}>Gate changed to D12.</span>
          </span>
        </div>

        <span className={styles.homeIndicator} />
      </div>
    </div>
  );
}
