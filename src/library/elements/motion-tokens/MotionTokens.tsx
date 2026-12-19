import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { cubicBezier } from '../../../motion';
import { useDemoMotion } from '../../../demos/motion';
import aFrame from '../photos/a-frame.webp';
import clara from '../photos/clara.webp';
import hills from '../photos/hills.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import pinecrest from '../photos/pinecrest.webp';
import { bezierNumbers, DURATION_EASING, DURATIONS, EASINGS } from './scale';
import styles from './MotionTokens.module.css';

/** The longest duration on the sheet, which the duration bars are drawn against */
const LONGEST = Math.max(...DURATIONS.map((duration) => duration.ms));

/** A curve as SVG path data on a 1000 × 1000 glyph: time across, progress up. */
function curvePath(css: string) {
  const at = cubicBezier(css);
  return `M${Array.from({ length: 51 }, (_, step) => `${step * 20} ${(1000 * (1 - at(step / 50))).toFixed(1)}`).join('L')}`;
}

/** A card with a reply in it, over the dashed slot where it rests */
function Card() {
  return (
    <>
      <span className={styles.slot} />
      <span className={styles.card}>
        <img src={clara} alt="" />
        <span className={styles.cardText}>New reply</span>
      </span>
    </>
  );
}

/** Each sample: what plays the token, at rest and once played */
const SAMPLES: Record<string, ReactNode> = {
  // A filter chip that's selected: its check slides in and it grows to make room
  chip: (
    <span className={styles.chip}>
      <span className={styles.chipOutline} />
      <span className={styles.chipFill} />
      <svg className={styles.chipCheck} viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3.5 8.4l2.9 2.9 6.1-6.4" />
      </svg>
      <span className={styles.chipLabel}>Unread</span>
    </span>
  ),
  // A photo that fades in over its placeholder once it has loaded
  fade: (
    <>
      <span className={styles.placeholder}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
          <path d="M3.5 16l5-5 4.5 4.5 2.5-2.5 5 5" />
          <circle cx="15.5" cy="9.5" r="1.5" />
        </svg>
      </span>
      <img className={styles.photo} src={aFrame} alt="" />
    </>
  ),
  // A sheet that slides up over a screen of photos
  sheet: (
    <>
      <span className={styles.gallery}>
        {[hills, lakeLodge, pinecrest].map((photo) => (
          <img key={photo} src={photo} alt="" />
        ))}
      </span>
      <span className={styles.sheet}>
        <span className={styles.handle} />
        <span className={styles.sheetTitle}>Share to</span>
      </span>
    </>
  ),
  // A switch turned on: its thumb moves across
  switch: (
    <span className={styles.setting}>
      <span className={styles.settingLabel}>Sync</span>
      <span className={styles.switch}>
        <span className={styles.switchFill} />
        <span className={styles.thumb} />
      </span>
    </span>
  ),
  // A card that comes in from the edge, and one that goes out over it
  enter: <Card />,
  exit: <Card />,
};

/** The rows, durations first, each with its sample's timing worked out once */
const ROWS = [
  ...DURATIONS.map((duration) => ({
    name: duration.name,
    value: `${duration.ms}ms`,
    sample: duration.sample,
    visual: 'bar' as const,
    share: duration.ms / LONGEST,
    path: '',
    style: { '--ms': `${duration.ms}ms`, '--ease': DURATION_EASING } as CSSProperties,
  })),
  ...EASINGS.map((easing) => ({
    name: easing.name,
    value: bezierNumbers(easing.css),
    sample: easing.sample,
    visual: 'curve' as const,
    share: 0,
    path: curvePath(easing.css),
    style: { '--ms': `${easing.duration.ms}ms`, '--ease': easing.css } as CSSProperties,
  })),
];

/**
 * One beat of the loop: the row the pointer is on (or `rest`, off to the side), whether it's pressing, the rows whose
 * samples have played, whether the samples are faded out for the reset or snapping back unseen, and how long the beat
 * lasts. Beats that `wait` hold while the tile is inspected or out of view.
 */
type Step = {
  at: number | 'rest';
  press?: boolean;
  played: number[];
  fade?: boolean;
  snap?: boolean;
  pointer?: false;
  ms: number;
  wait?: boolean;
};

/** The pointer goes to a row's play button, presses it, and the row's sample plays. */
function tap(row: number, played: number[], hold: number): Step[] {
  return [
    { at: row, played, ms: 650 },
    { at: row, press: true, played, ms: 120 },
    { at: row, played: [...played, row], ms: hold },
  ];
}

/**
 * The sheet rests. The pointer plays the short duration (the chip), the long one (the sheet), then the two emphasized
 * curves, a card coming in and a card going out. It moves away, the samples fade and come back at rest.
 */
const STEPS: Step[] = [
  { at: 'rest', played: [], ms: 1000, wait: true },
  ...tap(0, [], 1000),
  ...tap(2, [0], 1200),
  ...tap(4, [0, 2], 1200),
  ...tap(5, [0, 2, 4], 1400),
  { at: 'rest', played: [0, 2, 4, 5], fade: true, ms: 300 },
  { at: 'rest', played: [], fade: true, snap: true, ms: 100 },
];

/** The still picture: every sample played, and no pointer. */
const FINAL: Step = { at: 'rest', played: [0, 1, 2, 3, 4, 5], pointer: false, ms: 0 };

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
 * Motion tokens: the motion page of a design system's documentation, a spec sheet of named durations (short, medium,
 * long) and curves (standard, emphasized enter and exit) with Material 3's values. Each row has a sample that plays its
 * token: a chip being selected, a fade, a sheet sliding up, a switch, a card coming in and one going out. A pointer
 * plays a few rows in turn.
 */
export function MotionTokens() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);
  const at = typeof step.at === 'number' ? step.at : undefined;

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={
        { '--row-index': at ?? 0, '--section': at !== undefined && at >= DURATIONS.length ? 1 : 0 } as CSSProperties
      }
      data-at={at === undefined ? 'rest' : 'row'}
      data-press={step.press || undefined}
      data-fade={step.fade || undefined}
      data-snap={step.snap || undefined}
      data-pointer={step.pointer ?? true}
    >
      <div className={styles.page}>
        <div className={styles.header}>
          <span className={styles.crumb}>Harbor · Foundations</span>
          <span className={styles.title}>Motion</span>
          <span className={styles.lede}>Durations and curves by name. Use the token, not the number.</span>
        </div>

        {[
          { label: 'Duration', rows: ROWS.slice(0, DURATIONS.length), first: 0 },
          { label: 'Easing', rows: ROWS.slice(DURATIONS.length), first: DURATIONS.length },
        ].map((section) => (
          <div key={section.label} className={styles.section}>
            <span className={styles.label}>
              <span>{section.label}</span>
              <span className={styles.sampleHead}>Sample</span>
            </span>
            {section.rows.map((row, index) => {
              const number = section.first + index;
              return (
                <div
                  key={row.name}
                  className={styles.row}
                  style={row.style}
                  data-played={step.played.includes(number) || undefined}
                >
                  <span className={styles.token} data-inspect="motion-tokens">
                    <span className={styles.name}>{row.name}</span>
                    <span className={styles.value}>{row.value}</span>
                  </span>
                  {row.visual === 'bar' ? (
                    <span className={styles.visual} data-inspect="motion-tokens-scale">
                      <span className={styles.bar} style={{ '--share': row.share } as CSSProperties} />
                    </span>
                  ) : (
                    <span className={styles.visual} data-inspect="motion-tokens-curve">
                      <svg
                        className={styles.glyph}
                        viewBox="0 0 1000 1000"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <path d={row.path} />
                      </svg>
                    </span>
                  )}
                  <span className={styles.sample} data-kind={row.sample} data-inspect="motion-tokens-sample">
                    <span className={styles.stage}>{SAMPLES[row.sample]}</span>
                  </span>
                  <span
                    className={styles.play}
                    data-inspect="motion-tokens-play"
                    data-pressed={(step.press && at === number) || undefined}
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M5.5 3.8v8.4l6.6-4.2z" />
                    </svg>
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <span className={styles.pointer}>
        <svg className={styles.arrow} viewBox="0 0 14 20" aria-hidden="true">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
        <svg className={styles.hand} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8.5 3.5a1.5 1.5 0 0 1 3 0V10a1.5 1.5 0 0 1 3 0v.5a1.5 1.5 0 0 1 3 0v.8a1.25 1.25 0 0 1 2.5 0V16a6 6 0 0 1-6 6h-1.6a5 5 0 0 1-4.1-2.1l-3.7-4.5a1.6 1.6 0 0 1 2.4-2.1l1.5 1.3z" />
          <path d="M11.5 10v3.2M14.5 10.5v2.7M17.5 11.3v2.2" />
        </svg>
      </span>
    </div>
  );
}
