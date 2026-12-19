import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { IOS_SPRINGS, springEasing } from '../../../motion';
import styles from './OrderTracker.module.css';

/**
 * SwiftUI's springs as CSS easings: the line fills, the arrival time rolls and the check draws on the smooth spring;
 * a dot that's reached and the courier appearing pop on the bouncy one.
 */
const SMOOTH = springEasing(IOS_SPRINGS.smooth);
const BOUNCY = springEasing(IOS_SPRINGS.bouncy);

const SPRINGS = {
  '--smooth': SMOOTH.easing,
  '--smooth-ms': `${SMOOTH.duration}ms`,
  '--bouncy': BOUNCY.easing,
  '--bouncy-ms': `${BOUNCY.duration}ms`,
} as CSSProperties;

/** The order's steps, in order, each with the time it was reached. */
const STEPS = [
  { label: 'Order placed', time: '7:21 PM' },
  { label: 'Preparing your order', time: '7:24 PM' },
  { label: 'Kofi is on the way', time: '7:38 PM' },
  { label: 'Delivered', time: '7:48 PM' },
];

type Point = readonly [x: number, y: number];

/*
 * The map is drawn 1:1 in pixels on a 560 × 320 stage centered in the map's visible part, so the route, the markers
 * and the courier share its coordinates, and a wider tile shows more of the neighborhood, never a bigger one. The
 * streets run on past the stage, for the widest tiles.
 */
const STREETS_ACROSS = [-36, 36, 108, 184, 328, 396, 470, 548, 620];
const STREETS_ALONG = [-16, 44, 104, 216, 276, 336];
/** The arterials: Canal Rd runs along the map, and a wider street crosses it. */
const CANAL_RD = 160;
const ALDER_ST = 256;

/** The ride, corner by corner along the streets: from the restaurant's corner to the door, around the park. */
const ROUTE: Point[] = [
  [184, 104],
  [ALDER_ST, 104],
  [ALDER_ST, CANAL_RD],
  [328, CANAL_RD],
  [328, 216],
  [372, 216],
];
const RESTAURANT = ROUTE[0];
const HOME = ROUTE[ROUTE.length - 1];
const ROUTE_PATH = `M${ROUTE.map((point) => point.join(' ')).join('L')}`;

/** How long the courier takes from the restaurant to the door: each leg's share is its share of the distance. */
const RIDE_MS = 3200;
const LEGS = ROUTE.slice(1).map(([x, y], index) => Math.hypot(x - ROUTE[index][0], y - ROUTE[index][1]));
const DISTANCE = LEGS.reduce((sum, leg) => sum + leg, 0);

/** Where the courier is once it has gone `share` of the way. */
function along(share: number): Point {
  let left = share * DISTANCE;
  for (const [index, leg] of LEGS.entries()) {
    const [[x1, y1], [x2, y2]] = [ROUTE[index], ROUTE[index + 1]];
    if (left <= leg) return [x1 + ((x2 - x1) * left) / leg, y1 + ((y2 - y1) * left) / leg];
    left -= leg;
  }
  return HOME;
}

type Step = 0 | 1 | 2 | 3;

/**
 * One moment of the loop: the step the order has reached, the corner of the route the courier is heading for (it
 * moves at an even speed, so each leg takes its share of the ride), and how long the moment lasts. Moments that `wait`
 * hold while the tile is inspected or out of view; the ride always runs to the door. `fade` dims the sheet and the
 * courier to start over, and `instant` puts everything back while they're out of sight.
 */
type Frame = { step: Step; corner?: number; ms: number; wait?: boolean; fade?: boolean; instant?: boolean };

/**
 * Placed, then preparing; the courier picks the order up as the estimate gets 4 minutes sooner, and rides the route to
 * the door; delivered, with a check. A rest, and the order starts over.
 */
const SCRIPT: Frame[] = [
  { step: 0, ms: 1700, wait: true },
  { step: 1, ms: 2100, wait: true },
  { step: 2, corner: 0, ms: 500 },
  ...LEGS.map((leg, index) => ({ step: 2 as const, corner: index + 1, ms: Math.round((leg / DISTANCE) * RIDE_MS) })),
  { step: 3, corner: ROUTE.length - 1, ms: 2800, wait: true },
  { step: 3, corner: ROUTE.length - 1, fade: true, ms: 300 },
  { step: 0, fade: true, instant: true, ms: 60 },
];

/** The still picture: on the way, the new estimate in place and the courier a little past halfway. */
const FINAL: Frame = { step: 2, ms: 0 };
const STILL_AT = along(0.56);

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

function MapArt() {
  const streets = [
    ...STREETS_ACROSS.map((x) => `M${x} -80V400`),
    ...STREETS_ALONG.map((y) => `M-80 ${y}H640`),
  ].join('');
  const arterials = `M-80 ${CANAL_RD}H640M${ALDER_ST} -80V400`;

  return (
    <svg className={styles.art} viewBox="0 0 560 320" width="560" height="320" aria-hidden="true">
      <path className={styles.water} d="M486-40C500 30 540 62 640 74" />
      <rect className={styles.park} x="262" y="166" width="60" height="44" rx="4" />
      <path className={styles.streetCasing} d={streets} />
      <path className={styles.street} d={streets} />
      <path className={styles.arterialCasing} d={arterials} />
      <path className={styles.arterial} d={arterials} />
      <text className={styles.mapLabel} x="198" y={CANAL_RD + 3}>
        Canal Rd
      </text>
      <text className={`${styles.mapLabel} ${styles.parkLabel}`} x="292" y="191" textAnchor="middle">
        Mill Park
      </text>
      <path className={styles.routeCasing} d={ROUTE_PATH} />
      <path className={styles.routeLine} d={ROUTE_PATH} />
    </svg>
  );
}

/**
 * The arrival time's minutes, two digits that roll: the estimate gets sooner, so the new figures come down from above
 * as the old ones drop away, the way SwiftUI's numeric text transition counts down.
 */
function Minutes({ sooner }: { sooner: boolean }) {
  return (
    <span className={styles.minutes} data-sooner={sooner || undefined}>
      {[
        ['5', '4'],
        ['2', '8'],
      ].map(([before, after]) => (
        <span key={before} className={styles.digit}>
          <span className={styles.roll}>
            <span>{after}</span>
            <span>{before}</span>
          </span>
        </span>
      ))}
    </span>
  );
}

/**
 * Order tracker: a food delivery app's order screen on an iPhone, a map of the neighborhood above a sheet with the
 * estimated arrival and the order's four steps. In the loop the order moves on by itself: the line fills down to each
 * new step and its dot pulses once; when the courier picks the order up, the estimate rolls 4 minutes sooner and the
 * courier's dot rides the route to the door; delivered, the last dot turns into a check. The still picture is the
 * order on its way, the courier a little past halfway.
 */
export function OrderTracker() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useScript(playing, final);
  const { step } = frame;
  const [x, y] = final ? STILL_AT : ROUTE[frame.corner ?? 0];
  const riding = frame.corner !== undefined && frame.corner > 0 && step === 2;

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={SPRINGS}
      data-step={step}
      data-fade={frame.fade || undefined}
      data-instant={frame.instant || undefined}
      data-final={final || undefined}
    >
      <div className={styles.map} data-inspect="order-tracker-map">
        <div className={styles.stage}>
          <MapArt />
          <span className={styles.marker} style={{ left: RESTAURANT[0], top: RESTAURANT[1] }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7.5 3.5V10a2 2 0 0 0 2 2M11.5 3.5V10a2 2 0 0 1-2 2M9.5 3.5v5M9.5 12v8.5M16.5 20.5v-17c-2 1.3-3 3.8-3 7v3h3" />
            </svg>
          </span>
          <span className={`${styles.marker} ${styles.home}`} style={{ left: HOME[0], top: HOME[1] }}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4.5 11 12 5l7.5 6v8.5a1 1 0 0 1-1 1h-4v-5h-5v5h-4a1 1 0 0 1-1-1z" />
            </svg>
          </span>
          <span
            className={styles.courier}
            data-riding={riding || undefined}
            style={{ '--x': `${x}px`, '--y': `${y}px`, '--leg-ms': `${frame.ms}ms` } as CSSProperties}
            data-inspect="order-tracker-courier"
          />
        </div>
      </div>

      <div className={styles.sheet}>
        <span className={styles.grabber} />
        <div className={styles.eta} data-inspect="order-tracker-eta">
          <span className={styles.kicker}>
            <span className={styles.estimate}>Estimated arrival</span>
            <span className={styles.arrived}>Delivered at</span>
          </span>
          <span className={styles.time}>
            7:<Minutes sooner={step >= 2} /> PM
          </span>
        </div>

        {/* The steps, with the line drawn over the list and under the dots, so each can be pointed at */}
        <div className={styles.tracker}>
          <ol className={styles.steps} data-inspect="order-tracker">
            {STEPS.map((entry, index) => (
              <li
                key={entry.label}
                className={styles.step}
                data-state={index < step ? 'done' : index === step ? 'current' : undefined}
              >
                <span className={styles.dot} data-inspect={index === step ? 'order-tracker-step' : undefined}>
                  <span className={styles.pulse} />
                  {index === STEPS.length - 1 && (
                    <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 12.5l3.2 3.2L17 8.8" pathLength="1" />
                    </svg>
                  )}
                </span>
                <span className={styles.label}>{entry.label}</span>
                <span className={styles.when}>{entry.time}</span>
              </li>
            ))}
          </ol>
          <span className={styles.line} data-inspect="order-tracker-line">
            <span className={styles.fill} />
          </span>
        </div>
      </div>
    </div>
  );
}
