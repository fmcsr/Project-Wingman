import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import aFrame from '../photos/a-frame.webp';
import noah from '../photos/noah.webp';
import { StatusIcons } from '../StatusIcons';
import { CROSSFADE_MS, SLIDE, ZOOM } from './timing';
import styles from './ReduceMotion.module.css';

const TIMING = {
  '--zoom': `${ZOOM.duration}ms`,
  '--spring': ZOOM.easing,
  '--slide': `${SLIDE}px`,
  '--crossfade': `${CROSSFADE_MS}ms`,
} as CSSProperties;

type Side = 'full' | 'reduced';
type Target = 'card' | 'close' | 'switch';

/**
 * One beat of the loop: whether Reduce Motion is on, which phone has the story open (`both` only in the still
 * picture), what the finger is pressing and on which side, and how long the beat lasts. Beats that `wait` hold while
 * the tile is inspected or out of view.
 */
type Step = {
  reduce: boolean;
  open: Side | 'none' | 'both';
  touch?: { side: Side | 'settings'; target: Target };
  ms: number;
  wait?: boolean;
};

const press = (side: Side | 'settings', target: Target) => ({ side, target });

/**
 * Reduce Motion is off: a finger taps the story card on the left phone and it zooms open, its text sliding up; the ×
 * zooms it closed. The finger turns Reduce Motion on in Settings, and on the right phone the same tap cross-fades the
 * story in and out, nothing zooming or sliding. Then it turns the setting off again.
 */
const STEPS: Step[] = [
  { reduce: false, open: 'none', ms: 900, wait: true },
  { reduce: false, open: 'none', touch: press('full', 'card'), ms: 200 },
  { reduce: false, open: 'full', ms: 1700, wait: true },
  { reduce: false, open: 'full', touch: press('full', 'close'), ms: 200 },
  { reduce: false, open: 'none', ms: 1100 },
  { reduce: false, open: 'none', touch: press('settings', 'switch'), ms: 200 },
  { reduce: true, open: 'none', ms: 1000, wait: true },
  { reduce: true, open: 'none', touch: press('reduced', 'card'), ms: 200 },
  { reduce: true, open: 'reduced', ms: 1700, wait: true },
  { reduce: true, open: 'reduced', touch: press('reduced', 'close'), ms: 200 },
  { reduce: true, open: 'none', ms: 800 },
  { reduce: true, open: 'none', touch: press('settings', 'switch'), ms: 200 },
];

/** The still picture: the setting on and the story open on both phones, each finished. */
const FINAL: Step = { reduce: true, open: 'both', ms: 0 };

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

/** The story: a photo with its headline and, below, the start of the article; as a card, only the photo shows. */
function Story({ className }: { className: string }) {
  return (
    <span className={className}>
      <span className={styles.hero}>
        <img src={aFrame} alt="" />
        <span className={styles.heroText}>
          <span className={styles.kicker}>Weekend</span>
          <span className={styles.headline}>Cabins worth the drive</span>
        </span>
        <span className={styles.close}>
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M3 3l6 6M9 3l-6 6" />
          </svg>
        </span>
      </span>
      <span className={styles.body}>
        Three small places within two hours of the city, each by a lake and quiet enough to hear it. Book early: they
        fill up by spring.
      </span>
    </span>
  );
}

/** A phone showing a Today page with the story card; `side` decides how the story opens. */
function Phone({ side, step }: { side: Side; step: Step }) {
  const open = step.open === side || step.open === 'both';
  const active = step.open === 'both' || step.reduce === (side === 'reduced');
  const touch = step.touch?.side === side ? step.touch.target : undefined;

  return (
    <div
      className={styles.phone}
      data-side={side}
      data-open={open || undefined}
      data-active={active || undefined}
      data-touch={touch}
      data-inspect={side === 'full' ? 'reduce-motion-full' : 'reduce-motion-reduced'}
    >
      <span className={styles.caption}>
        <span className={styles.captionLong}>Reduce Motion {side === 'full' ? 'off' : 'on'}</span>
        <span className={styles.captionShort}>{side === 'full' ? 'Off' : 'On'}</span>
      </span>
      <div className={styles.screen}>
        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>
        <div className={styles.today}>
          <span className={styles.date}>
            <span className={styles.weekday}>Tuesday </span>22 December
          </span>
          <span className={styles.todayTitle}>
            Today
            <img src={noah} alt="" />
          </span>
        </div>

        {side === 'full' ? (
          <Story className={`${styles.story} ${styles.zooming}`} />
        ) : (
          <>
            <Story className={styles.story} />
            <Story className={`${styles.story} ${styles.fading}`} />
          </>
        )}

        <span className={styles.finger} data-for="card" />
        <span className={styles.finger} data-for="close" />
      </div>
    </div>
  );
}

/**
 * Reduce Motion: the same screen change, a story card opening on a phone, shown with the system setting off (left)
 * and on (right), and between them the setting's switch in Settings › Accessibility › Motion. With the setting off
 * the card zooms open on a spring and its text slides up; a finger flips the switch, and on the other phone the same
 * tap only cross-fades the story in. The phone the setting applies to is the bright one.
 */
export function ReduceMotion() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div ref={ref} className={styles.tile} style={TIMING}>
      <Phone side="full" step={step} />

      <div className={styles.settings}>
        <span className={styles.nav}>
          <svg viewBox="0 0 12 20" aria-hidden="true">
            <path d="M10 2L2 10l8 8" />
          </svg>
          <span className={styles.navTitle}>Motion</span>
        </span>
        <span
          className={styles.group}
          data-inspect="reduce-motion"
          data-touch={step.touch?.side === 'settings' || undefined}
        >
          <span className={styles.rowLabel}>Reduce Motion</span>
          <span className={styles.switch} data-on={step.reduce || undefined}>
            <span className={styles.switchFill} />
            <span className={styles.thumb} />
            <span className={styles.finger} data-for="switch" />
          </span>
        </span>
        <span className={styles.footer}>Cuts zooms, slides and the parallax of icons across the system and apps.</span>
      </div>

      <Phone side="reduced" step={step} />
    </div>
  );
}
