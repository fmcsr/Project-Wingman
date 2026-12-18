import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './SegmentedControl.module.css';

type Range = 'day' | 'week' | 'month' | 'year';

const SEGMENTS: { range: Range; label: string }[] = [
  { range: 'day', label: 'Day' },
  { range: 'week', label: 'Week' },
  { range: 'month', label: 'Month' },
  { range: 'year', label: 'Year' },
];

/** Steps an hour today, Wednesday, November 18, up to the hour in progress at 6 PM; the evening is still to come. */
const TODAY = [0, 0, 0, 0, 0, 0, 35, 580, 1210, 290, 230, 160, 910, 440, 190, 250, 360, 790, 1180, 0, 0, 0, 0, 0];

/** Steps a day from Thursday, November 12, to today, which is still going. */
const WEEK = [8420, 9310, 11240, 6180, 7950, 8870, TODAY.reduce((sum, steps) => sum + steps, 0)];

/** Steps a day over the 30 days to today: October 20 to November 18, the week above at its end. */
const MONTH = [
  7210, 9840, 6530, 10420, 12880, 5410, 7760, 8340, 9120, 6870, 7450, 11630, 13210, 6020, 8090, 7680, 9540, 8810,
  7020, 10960, 12140, 5890, 7330, ...WEEK,
];

type Series = {
  /** What the figure is: the day's total, or the average day in the range. */
  label: 'Total' | 'Average';
  dates: string;
  bars: number[];
  /** The top of the scale; gridlines at each third of it. */
  max: number;
  /** Labels under the bars: the bar each one starts at. */
  ticks: { at: number; text: string }[];
};

const SERIES: Partial<Record<Range, Series>> = {
  day: {
    label: 'Total',
    dates: 'Today',
    bars: TODAY,
    max: 1500,
    ticks: [
      { at: 0, text: '12 AM' },
      { at: 6, text: '6' },
      { at: 12, text: '12 PM' },
      { at: 18, text: '6' },
    ],
  },
  week: {
    label: 'Average',
    dates: 'Nov 12–18, 2026',
    bars: WEEK,
    max: 15000,
    ticks: ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'].map((text, at) => ({ at, text })),
  },
  month: {
    label: 'Average',
    dates: 'Oct 20 – Nov 18, 2026',
    bars: MONTH,
    max: 15000,
    ticks: [
      { at: 0, text: '20' },
      { at: 7, text: '27' },
      { at: 14, text: '3' },
      { at: 21, text: '10' },
      { at: 28, text: '17' },
    ],
  },
};

/** The figure above the chart: the day's total, or the average of the days shown. */
function figure({ label, bars }: Series) {
  const total = bars.reduce((sum, steps) => sum + steps, 0);
  return Math.round(label === 'Total' ? total : total / bars.length).toLocaleString('en-US');
}

/**
 * One beat of the loop: the range picked, the segment the finger is over and whether it's down (it shows only then),
 * and how long the beat lasts. A finger that lifts stays where it was while it fades.
 */
type Step = { range: Range; finger: Range; down?: boolean; ms: number };

/**
 * A finger taps Week: the selected segment slides over from Day and the chart below redraws for the week. It taps
 * Month, and the chart fills with thirty days; then Day again, and the hours of today come back.
 */
const STEPS: Step[] = [
  { range: 'day', finger: 'day', ms: 1700 },
  { range: 'day', finger: 'week', down: true, ms: 200 },
  { range: 'week', finger: 'week', ms: 2300 },
  { range: 'week', finger: 'month', down: true, ms: 200 },
  { range: 'month', finger: 'month', ms: 2500 },
  { range: 'month', finger: 'day', down: true, ms: 200 },
];

/** Reduced motion: Week picked, no finger. */
const FINAL: Step = { range: 'week', finger: 'week', ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/**
 * Segmented control: a step counter's chart in the style of the iOS Health app, on iOS 26's capsule control. Day,
 * Week, Month and Year sit side by side in one gray track, and a raised white segment marks the one picked; the
 * figure and the chart under it show that range. The loop: a finger taps Week, Month, then Day, and each time the
 * selected segment slides over while the chart redraws.
 */
export function SegmentedControl() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const selected = SEGMENTS.findIndex((segment) => segment.range === step.range);
  const finger = SEGMENTS.findIndex((segment) => segment.range === step.finger);

  return (
    <div ref={ref} className={styles.tile}>
      <div
        className={styles.control}
        role="radiogroup"
        aria-label="Range"
        style={{ '--selected': selected, '--finger': finger } as CSSProperties}
        data-inspect="segmented-control"
      >
        <span className={styles.thumb} data-inspect="segmented-control-thumb" />
        {SEGMENTS.map((segment, index) => (
          <span
            key={segment.range}
            className={styles.segment}
            role="radio"
            aria-checked={index === selected}
            data-pressed={(step.down && index === finger) || undefined}
            data-inspect={index === selected ? undefined : 'segmented-control-segment'}
          >
            {segment.label}
          </span>
        ))}
        <span className={styles.finger} data-down={step.down || undefined} />
      </div>

      <div className={styles.content} data-inspect="segmented-control-content">
        {Object.entries(SERIES).map(([range, series]) => (
          <div key={range} className={styles.view} data-shown={range === step.range || undefined}>
            <div className={styles.summary}>
              <span className={styles.label}>{series.label}</span>
              <span className={styles.figure}>
                {figure(series)}
                <span className={styles.unit}>steps</span>
              </span>
              <span className={styles.dates}>{series.dates}</span>
            </div>
            <div className={styles.chart}>
              <div className={styles.plot}>
                {[0, 1, 2, 3].map((line) => (
                  <span key={line} className={styles.gridline} style={{ bottom: `${(line / 3) * 100}%` }}>
                    <span className={styles.scale}>{((series.max / 3) * line).toLocaleString('en-US')}</span>
                  </span>
                ))}
                <div className={styles.bars} data-range={range}>
                  {series.bars.map((steps, index) => (
                    <span
                      key={index}
                      className={styles.bar}
                      style={{ height: `${(steps / series.max) * 100}%`, '--i': index } as CSSProperties}
                    />
                  ))}
                </div>
              </div>
              <div className={styles.ticks} data-range={range}>
                {series.bars.map((_, index) => (
                  <span key={index} className={styles.tick}>
                    {series.ticks.find((tick) => tick.at === index)?.text}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
