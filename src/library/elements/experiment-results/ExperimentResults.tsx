import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './ExperimentResults.module.css';

/** The users the test was planned for, split evenly between Control and Variant B, and how many it has at the start. */
const TARGET = 90_000;
const START = 18_000;

/** The lift axis runs from −10% to +10%, with no difference in the middle. */
const AXIS = 10;

/**
 * The test's metrics. `lift` is Variant B's change relative to Control and `margin` the half-width of its 95%
 * confidence interval with all 90,000 users in (sized as a real test of these rates would give); `early` is where the
 * lift stood at 18,000. Early numbers wander: revenue led at first and came back toward zero.
 */
const METRICS = [
  { name: 'Conversion', about: 'Users who ordered', primary: true, control: 12.4, unit: '%', lift: 5.6, margin: 3.5, early: 3 },
  {
    name: 'Revenue per user',
    about: 'Order value per user',
    primary: false,
    control: 8.42,
    unit: '$',
    lift: 3.4,
    margin: 4.1,
    early: 6.1,
  },
  {
    name: '7-day retention',
    about: 'Users back within 7 days',
    primary: false,
    control: 31.2,
    unit: '%',
    lift: -0.6,
    margin: 1.9,
    early: 1.2,
  },
];

type Metric = (typeof METRICS)[number];

/**
 * A metric with `share` of the remaining users in: the lift drifts from where it started to where it ends, and the
 * interval narrows with the square root of the sample, as in a real test (four times the users, half the width).
 * It's significant when the whole interval sits on one side of zero.
 */
function reading(metric: Metric, share: number) {
  const users = START + (TARGET - START) * share;
  const lift = metric.lift + (metric.early - metric.lift) * (1 - share) ** 2;
  const margin = metric.margin * Math.sqrt(TARGET / users);
  const low = lift - margin;
  const high = lift + margin;
  let verdict: 'win' | 'loss' | 'unclear' = 'unclear';
  if (low > 0) verdict = 'win';
  else if (high < 0) verdict = 'loss';
  return { lift, margin, low, high, verdict };
}

const signed = (value: number) => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(1)}%`;

function formatValue(metric: Metric, value: number) {
  return metric.unit === '$' ? `$${value.toFixed(2)}` : `${value.toFixed(1)}%`;
}

/** A point on the axis as a share of its width, kept within the ends. */
const onAxis = (lift: number) => Math.min(Math.max((lift + AXIS) / (2 * AXIS), 0), 1);

/** One moment of the loop: how far the sample has filled, whether the planned size is reached, and the fade. */
type Frame = { share: number; reached: boolean; dim: boolean };

/*
 * The loop, in ms: the sample fills from 18,000 to 90,000 users while the intervals narrow and the lifts settle; at
 * the planned size the rows take their colors and the decision follows (its delay is in the CSS); then it all fades
 * and starts over.
 */
const FILL_AT = 500;
const FILL_MS = 3400;
const DIP_AT = 9700;
const LOOP_MS = 10_000;

const clamp = (t: number) => Math.min(Math.max(t, 0), 1);
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function frameAt(t: number): Frame {
  if (t >= DIP_AT) return { share: 1, reached: true, dim: true };
  if (t >= FILL_AT + FILL_MS) return { share: 1, reached: true, dim: false };
  // In steps of 180 users, so it renders only when the count moves
  return { share: Math.round(easeInOut(clamp((t - FILL_AT) / FILL_MS)) * 400) / 400, reached: false, dim: false };
}

/** Reduced motion: every user in, the rows in their colors, the decision shown. */
const FINAL: Frame = { share: 1, reached: true, dim: false };

const same = (a: Frame, b: Frame) => a.share === b.share && a.reached === b.reached && a.dim === b.dim;

/** Runs the loop while `playing` and holds wherever it is otherwise; it renders only while something changes. */
function useFrame(playing: boolean, final: boolean) {
  const [frame, setFrame] = useState(() => frameAt(0));
  const elapsed = useRef(0);

  useEffect(() => {
    if (!playing) return;
    const begin = performance.now() - elapsed.current;
    let id = requestAnimationFrame(function tick(now) {
      elapsed.current = (now - begin) % LOOP_MS;
      const next = frameAt(elapsed.current);
      setFrame((current) => (same(current, next) ? current : next));
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing]);

  return final ? FINAL : frame;
}

/**
 * Experiment results: an A/B test's scorecard, as the experimentation platforms show it. The sample size on top, then
 * a row per metric with Control's and Variant B's values and the lift as a 95% confidence interval around a zero line.
 * The loop fills the sample while the intervals narrow; the colors wait for the planned size, since calling a test at
 * the first bar clear of zero finds winners that aren't there. Then conversion turns green, the others stay gray, and
 * the decision appears: Variant B wins on conversion.
 */
export function ExperimentResults() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useFrame(playing, final);
  const users = Math.round((START + (TARGET - START) * frame.share) / 10) * 10;

  return (
    <div ref={ref} className={styles.tile} data-reached={frame.reached || undefined} data-dim={frame.dim || undefined}>
      <div className={styles.card} data-inspect="experiment-results">
        <div className={styles.header}>
          <span className={styles.titleRow}>
            <span className={styles.title}>One-page checkout</span>
            <span className={styles.status} data-inspect="experiment-results-status">
              <span className={styles.statusDot} />
              {frame.reached ? 'Complete' : 'Running'}
            </span>
          </span>
          <span className={styles.subtitle}>A/B test · Control vs Variant B · 50/50 split</span>
        </div>

        <div className={styles.progress} data-inspect="experiment-results-progress">
          <span className={styles.progressLabel}>
            {frame.reached && (
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m3.5 8.5 3 3 6-7" />
              </svg>
            )}
            {frame.reached ? 'Sample size reached' : 'Sample size'}
          </span>
          <span className={styles.progressCount}>
            {users.toLocaleString('en-US')} of {TARGET.toLocaleString('en-US')} users
          </span>
          <span className={styles.progressTrack}>
            <span className={styles.progressFill} style={{ '--share': users / TARGET } as CSSProperties} />
          </span>
        </div>

        <div className={styles.table}>
          <div className={styles.head}>
            <span>Metric</span>
            <span className={styles.valueHead}>Control</span>
            <span className={styles.valueHead}>Variant B</span>
            <span className={styles.axis}>
              <span>−{AXIS}%</span>
              <span>0</span>
              <span>+{AXIS}%</span>
            </span>
            <span className={styles.liftHead}>Lift</span>
          </div>

          {METRICS.map((metric) => {
            const result = reading(metric, frame.share);
            const variant = metric.control * (1 + result.lift / 100);
            const from = onAxis(result.low);
            const to = onAxis(result.high);
            // The best guess, as a share of the bar's own width
            const point = (onAxis(result.lift) - from) / Math.max(to - from, 0.001);
            return (
              <div key={metric.name} className={styles.row} data-verdict={frame.reached ? result.verdict : undefined}>
                <span className={styles.metric} data-inspect="experiment-results-metric">
                  <span className={styles.metricName}>
                    {metric.name}
                    {metric.primary && <span className={styles.primary}>Primary</span>}
                  </span>
                  {/* Narrow tiles: both values under the name instead of in columns of their own */}
                  <span className={styles.inline}>
                    {formatValue(metric, metric.control)} → {formatValue(metric, variant)}
                  </span>
                  <span className={styles.about}>{metric.about}</span>
                </span>
                <span className={styles.value} data-inspect="experiment-results-values">
                  {formatValue(metric, metric.control)}
                </span>
                <span className={styles.value} data-inspect="experiment-results-values">
                  {formatValue(metric, variant)}
                </span>
                <span className={styles.chart}>
                  <span className={styles.zero} data-inspect="experiment-results-zero" />
                  <span
                    className={styles.interval}
                    style={{ '--from': from, '--to': to, '--point': point } as CSSProperties}
                    data-inspect="experiment-results-interval"
                  />
                </span>
                <span className={styles.lift} data-inspect="experiment-results-lift">
                  <span className={styles.liftValue}>{signed(result.lift)}</span>
                  <span className={styles.margin}>±{result.margin.toFixed(1)}%</span>
                </span>
              </div>
            );
          })}
        </div>

        <div className={styles.summary} data-inspect="experiment-results-summary">
          <span className={styles.message} data-message="pending">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="7.75" />
              <path d="M10 6v4.25l2.75 1.75" />
            </svg>
            <span className={styles.messageText}>
              <span className={styles.verdict}>Not enough data yet</span>
              <span className={styles.detail}>Wait for all 90,000 users: early leads often shrink.</span>
            </span>
          </span>
          <span className={styles.message} data-message="decided">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="7.75" />
              <path d="m6.75 10.25 2.25 2.25 4.25-4.75" />
            </svg>
            <span className={styles.messageText}>
              <span className={styles.verdict}>Variant B wins on conversion</span>
              <span className={styles.detail}>
                Conversion up 5.6% (+2.1% to +9.1%). No clear change in revenue or retention.
              </span>
            </span>
          </span>
        </div>

        <span className={styles.legend}>
          <span className={styles.key} data-verdict="win" />
          Significant
          <span className={styles.key} />
          Not significant
          <span className={styles.legendNote}>Bars show 95% confidence intervals</span>
        </span>
      </div>
    </div>
  );
}
