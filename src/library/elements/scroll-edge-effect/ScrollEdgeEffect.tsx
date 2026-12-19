import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { springEasing } from '../../../motion';
import { StatusIcons } from '../StatusIcons';
import aFrame from '../photos/a-frame.webp';
import breakers from '../photos/breakers.webp';
import detours from '../photos/detours.webp';
import fogbound from '../photos/fogbound.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import mileZero from '../photos/mile-zero.webp';
import paperBoats from '../photos/paper-boats.webp';
import timberline from '../photos/timberline.webp';
import trail from '../photos/trail.webp';
import styles from './ScrollEdgeEffect.module.css';
import { DRAG_MS, FADE, TITLE_IN_MS, TITLE_OUT_MS } from './motion';

/** The small title's fade as a CSS easing and duration (see ./motion, which specs.ts quotes too). */
const FADE_CSS = springEasing(FADE);

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  back: 'M15 4.5 7.5 12l7.5 7.5',
  plus: 'M12 5v14M5 12h14',
  more: 'M6.5 12h.01M12 12h.01M17.5 12h.01',
};

function Icon({ d }: { d: string }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** The saved places: a photo of each, what it is and how far away, light and dark photos mixed. */
const PLACES = [
  { photo: lakeLodge, name: 'Larch Lake Lodge', detail: 'Lodge · 2 hr 10 min' },
  { photo: aFrame, name: 'Hollow Pine A-frame', detail: 'Cabin · 3 hr' },
  { photo: trail, name: 'Meadow Loop Trail', detail: 'Hike · 4.2 mi' },
  { photo: breakers, name: 'Gull Point', detail: 'Beach · 1 hr 40 min' },
  { photo: mileZero, name: 'Starfall Highway', detail: 'Scenic drive · 62 mi' },
  { photo: timberline, name: 'Timberline Pass', detail: 'Viewpoint · 2 hr 30 min' },
  { photo: paperBoats, name: 'Lantern Harbor', detail: 'Festival · Sat, Dec 27' },
  { photo: detours, name: 'Dry Creek Road', detail: 'Scenic drive · 48 mi' },
  { photo: fogbound, name: 'Fogwell Valley', detail: 'Viewpoint · 1 hr 15 min' },
];

/** One beat of the loop: whether the list is scrolled, whether the finger is down, and how long the beat lasts. */
type Step = { scrolled: boolean; finger?: boolean; ms: number };

/**
 * At the top of the list there's nothing under the bar. A finger drags the list up: the large title and the first
 * rows slide under the bar and blur and fade softly into the edge, and the small title comes into the bar. A rest,
 * and the finger drags the list back down.
 */
const STEPS: Step[] = [
  { scrolled: false, ms: 1200 },
  { scrolled: false, finger: true, ms: 160 },
  { scrolled: true, finger: true, ms: DRAG_MS },
  { scrolled: true, ms: 2300 },
  { scrolled: true, finger: true, ms: 160 },
  { scrolled: false, finger: true, ms: DRAG_MS },
  { scrolled: false, ms: 1300 },
];

/** The still picture: scrolled, rows under the bar fading into the edge, the small title in the bar. */
const FINAL: Step = { scrolled: true, ms: 0 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return index;
}

/**
 * Scroll edge effect: a list of saved places on an iPhone screen in iOS 26's look (on a squarer picture, the upper
 * part of a phone), with a navigation bar of glass buttons and no background. As the list scrolls under the bar, the
 * rows blur and fade softly into the top edge instead of meeting a hard line, so the bar stays readable.
 */
export function ScrollEdgeEffect() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const index = useSteps(playing, final);
  const step = final ? FINAL : STEPS[index];
  const timing = {
    '--fade': FADE_CSS.easing,
    '--fade-ms': `${FADE_CSS.duration}ms`,
    '--drag-ms': `${DRAG_MS}ms`,
    '--title-in': `${TITLE_IN_MS}ms`,
    '--title-out': `${TITLE_OUT_MS}ms`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={timing}
      data-scrolled={step.scrolled || undefined}
      data-finger={step.finger || undefined}
    >
      <div className={styles.screen}>
        <div className={styles.content}>
          <span className={styles.largeTitle} data-inspect="scroll-edge-effect-title">
            Saved
          </span>
          <span className={styles.count}>9 places</span>
          <ul className={styles.list} data-inspect="scroll-edge-effect-list">
            {PLACES.map((place) => (
              <li key={place.name} className={styles.row}>
                <img className={styles.thumb} src={place.photo} alt="" />
                <span className={styles.text}>
                  <span className={styles.name}>{place.name}</span>
                  <span className={styles.detail}>{place.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* The soft edge: one layer that blurs and fades what's under the bar, strongest at the top */}
        <span className={styles.edge} data-inspect="scroll-edge-effect" />

        <div className={styles.bar} data-inspect="scroll-edge-effect-bar">
          <span className={styles.glass} data-inspect="scroll-edge-effect-button">
            <Icon d={ICONS.back} />
          </span>
          <span className={styles.inlineTitle} data-inspect="scroll-edge-effect-title">
            Saved
          </span>
          <span className={`${styles.glass} ${styles.capsule}`} data-inspect="scroll-edge-effect-button">
            <Icon d={ICONS.plus} />
            <Icon d={ICONS.more} />
          </span>
        </div>

        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>

        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span className={styles.finger} />
      </div>
    </div>
  );
}
