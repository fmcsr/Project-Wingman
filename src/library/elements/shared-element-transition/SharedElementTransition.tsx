import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { IOS_SPRINGS, springEasing } from '../../../motion';
import aFrame from '../photos/a-frame.webp';
import hills from '../photos/hills.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import sofia from '../photos/sofia.webp';
import timberline from '../photos/timberline.webp';
import { StatusIcons } from '../StatusIcons';
import styles from './SharedElementTransition.module.css';

/**
 * SwiftUI's smooth spring as a CSS easing, the one the specs quote: the photo flies on it both ways, and the page
 * fades on it, as everything in one SwiftUI animation does.
 */
const FLIGHT = springEasing(IOS_SPRINGS.smooth);

const MOTION = {
  '--flight': FLIGHT.easing,
  '--flight-time': `${FLIGHT.duration}ms`,
} as CSSProperties;

/** Where the finger touches: the second place's photo, then the back button. */
type Touch = 'cell' | 'back';

type Step = { open: boolean; touch?: Touch; ms: number };

/**
 * The loop: the finger taps the A-frame's photo and it flies into the header of the place's page while the grid
 * fades into the page around it. A rest on the page, then the finger taps back and the photo flies down into its cell.
 */
const STEPS: Step[] = [
  { open: false, ms: 1300 },
  { open: false, touch: 'cell', ms: 160 },
  { open: true, ms: 2800 },
  { open: true, touch: 'back', ms: 160 },
  { open: false, ms: 1600 },
];

/** The still picture: the place's page, the photo in its header. */
const FINAL: Step = { open: true, ms: 0 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

function Icon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg className={`${styles.icon} ${className ?? ''}`} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

/** The saved places, two to a row. The second one's photo is the one that flies, drawn over its empty cell. */
const PLACES = [
  { name: 'Mistfield Farm', dates: 'Sep 26–28', photo: hills },
  { name: 'Hollow Pine', dates: 'Oct 10–12', photo: null },
  { name: 'Larchmere', dates: 'Nov 2–5', photo: lakeLodge },
  { name: 'Timberline Hut', dates: 'Dec 12–14', photo: timberline },
];

/**
 * Shared element transition: an iPhone app's grid of saved places in iOS 26. A tap on the A-frame's photo carries
 * that one photo from its square cell into the wide header of the place's page, its crop and corners changing on the
 * way, while the grid and the page simply fade into each other around it. Back flies it down into its cell.
 */
export function SharedElementTransition() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={MOTION}
      data-open={step.open || undefined}
      data-touch={step.touch}
    >
      <div className={styles.screen}>
        <div className={styles.app}>
          {/* The grid: a large title, then the places with their names and dates */}
          <div className={styles.grid}>
            <div className={styles.titleRow}>
              <span className={styles.largeTitle}>Saved</span>
              <span className={styles.glassButton}>
                <Icon>
                  <path className={styles.filled} d="M6 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm6 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm6 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
                </Icon>
              </span>
            </div>
            <span className={styles.subtitle}>Autumn trips · 4 places</span>
            <div className={styles.cells}>
              {PLACES.map((place) => (
                <span key={place.name} className={styles.cell}>
                  {place.photo ? <img className={styles.cellPhoto} src={place.photo} alt="" /> : <span className={styles.cellPhoto} />}
                  <span className={styles.cellName}>{place.name}</span>
                  <span className={styles.cellDates}>{place.dates}</span>
                </span>
              ))}
            </div>
          </div>

          {/* The place's page: everything but the photo, which flies in over its header */}
          <div className={styles.detail} data-inspect="shared-element-transition-detail">
            <div className={styles.detailBody}>
              <span className={styles.placeName}>Hollow Pine</span>
              <span className={styles.placeKind}>A-frame cabin in Kettle Valley</span>
              <span className={styles.meta}>
                <Icon className={styles.star}>
                  <path className={styles.filled} d="m12 3.2 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z" />
                </Icon>
                4.94 · 212 reviews
              </span>
              <span className={styles.host}>
                <img className={styles.hostPhoto} src={sofia} alt="" />
                <span className={styles.hostText}>
                  <span className={styles.hostName}>Hosted by Sofia</span>
                  <span className={styles.hostYears}>6 years hosting</span>
                </span>
              </span>
              <span className={styles.about}>
                A small cabin at the end of a forest road, with a wood stove, a loft bed and a deck over the creek.
              </span>
            </div>
            <div className={styles.reserveBar}>
              <span className={styles.price}>
                <strong>$186</strong> night
              </span>
              <span className={styles.reserve}>Reserve</span>
            </div>
          </div>

          {/*
           * The shared element: the photo, laid out as the page's header. In the grid it's scaled down and cropped to
           * its square cell; opening, the crop, the corners, the scale and the place all spring to the header's.
           */}
          <div className={styles.photo} data-inspect="shared-element-transition">
            <img src={aFrame} alt="" />
            <span className={styles.press} />
          </div>

          {/* The page's buttons, glass over the photo; they fade in with the page */}
          <div className={styles.headerButtons}>
            <span className={styles.glassButton} data-inspect="shared-element-transition-back">
              <Icon>
                <path d="M14.5 5 7.5 12l7 7" />
              </Icon>
            </span>
            <span className={styles.headerEnd}>
              <span className={styles.glassButton}>
                <Icon>
                  <path d="M12 14.5V3.5M8 7l4-4 4 4M7 10.5H5.5v10h13v-10H17" />
                </Icon>
              </span>
              <span className={styles.glassButton}>
                <Icon className={styles.saved}>
                  <path
                    className={styles.filled}
                    d="M12 20.3 4.6 13a4.6 4.6 0 0 1 6.5-6.6l.9.9.9-.9a4.6 4.6 0 0 1 6.5 6.6z"
                  />
                </Icon>
              </span>
            </span>
          </div>

          <div className={styles.statusBar}>
            <span className={styles.clock}>9:41</span>
            <span className={styles.island} />
            <StatusIcons className={styles.indicators} />
          </div>
          <span className={styles.homeIndicator} />

          {/* The finger: a touch drawn on the screen, as a screen recording shows it, on the photo and then on back */}
          <span className={styles.finger} data-for="cell" />
          <span className={styles.finger} data-for="back" />
        </div>
      </div>
    </div>
  );
}
