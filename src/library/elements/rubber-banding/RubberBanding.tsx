import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import {
  ABSORB,
  ABSORB_EASING,
  ABSORB_MS,
  ANDROID_GLIDE,
  FLICK_EASING,
  FLICK_MS,
  FLICK_PX,
  HAND,
  IOS_GLIDE,
  PULL,
  PULL_EASING,
  PULL_FROM,
  PULL_MS,
  PULLED,
  RELAX,
  RETURN,
  STRETCH,
} from './physics';
import styles from './RubberBanding.module.css';

/** The physics (./physics) as custom properties for the stylesheet. */
const MOTION = {
  '--pull': PULL_EASING,
  '--pull-ms': `${PULL_MS}ms`,
  '--hand': HAND,
  '--pulled': PULLED,
  '--finger-from': PULL_FROM,
  '--finger-to': PULL_FROM + PULL,
  '--return': RETURN.easing,
  '--return-ms': `${RETURN.duration}ms`,
  '--flick': FLICK_EASING,
  '--flick-ms': `${FLICK_MS}ms`,
  '--flick-px': `${FLICK_PX}px`,
  '--glide': IOS_GLIDE.easing,
  '--glide-ms': `${IOS_GLIDE.ms}ms`,
  '--droid-glide': ANDROID_GLIDE.easing,
  '--droid-glide-ms': `${ANDROID_GLIDE.ms}ms`,
  '--stretch': STRETCH,
  '--relax': RELAX.easing,
  '--relax-ms': `${RELAX.duration}ms`,
  '--absorb': ABSORB,
  '--absorb-easing': ABSORB_EASING,
  '--absorb-ms': `${ABSORB_MS}ms`,
} as CSSProperties;

/**
 * The loop: at the top, a finger presses, drags the list down past its top and holds, then lets go and the list
 * comes back. The finger flicks the list up from low on the screen; it glides to the bottom and past it, and comes
 * back. It rests there, then a flick down takes it back to the top the same way. `still` is the picture for reduced
 * motion: the list pulled past its top, the finger on it.
 */
type Phase =
  | 'top'
  | 'press'
  | 'pull'
  | 'hold'
  | 'release'
  | 'reach'
  | 'touchLow'
  | 'flickUp'
  | 'glideDown'
  | 'bottom'
  | 'touchHigh'
  | 'flickDown'
  | 'glideUp'
  | 'still';

/**
 * One moment of the loop and how long it lasts. Moments that `wait` hold while the tile is inspected or out of view;
 * the moves in between always run to the end, so the list is never left past an edge.
 */
type Frame = { phase: Phase; ms: number; wait?: boolean };

const SCRIPT: Frame[] = [
  { phase: 'top', ms: 1300, wait: true },
  { phase: 'press', ms: 200 },
  { phase: 'pull', ms: PULL_MS },
  { phase: 'hold', ms: 350 },
  { phase: 'release', ms: RETURN.duration + 100 },
  { phase: 'reach', ms: 450 },
  { phase: 'touchLow', ms: 220 },
  { phase: 'flickUp', ms: FLICK_MS },
  { phase: 'glideDown', ms: IOS_GLIDE.ms + 100 },
  { phase: 'bottom', ms: 1400, wait: true },
  { phase: 'touchHigh', ms: 220 },
  { phase: 'flickDown', ms: FLICK_MS },
  { phase: 'glideUp', ms: IOS_GLIDE.ms + 100 },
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

/** Recent places, a week's and then older ones: enough rows for the list to scroll well past a screen. */
const SECTIONS = [
  {
    title: 'This Week',
    places: [
      ['Pier Nine', '0.4 km'],
      ['Fern Café', '0.9 km'],
      ['Old Mill', '1.2 km'],
      ['Dune Park', '2.5 km'],
      ['Lantern Row', '0.6 km'],
      ['Low Tide', '3.1 km'],
      ['Hill Steps', '1.8 km'],
      ['Glasshouse', '0.7 km'],
    ],
  },
  {
    title: 'Earlier',
    places: [
      ['North Pier', '1.1 km'],
      ['Salt Bakery', '0.5 km'],
      ['Tram Depot', '2.2 km'],
      ['Cedar Hall', '1.6 km'],
      ['Kite Beach', '4.0 km'],
      ['Moss Garden', '2.9 km'],
      ['Bell Tower', '0.8 km'],
      ['River Baths', '3.4 km'],
      ['Quarry Pool', '5.2 km'],
      ['Fig Market', '1.3 km'],
      ['Stone Bridge', '2.0 km'],
      ['Pine Station', '6.1 km'],
    ],
  },
];
const COUNT = SECTIONS.reduce((count, section) => count + section.places.length, 0);

/** A map pin, for each place's icon. */
function Pin({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21.2s-6.6-5.7-6.6-11.2a6.6 6.6 0 0 1 13.2 0c0 5.5-6.6 11.2-6.6 11.2zm0-8.7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
    </svg>
  );
}

function Icon({ children, className }: { children: ReactNode; className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

/** A fingertip: a gray touch with a light rim. */
function Finger() {
  return <span className={styles.finger} />;
}

/** The iPhone: the places in an inset grouped list under a plain navigation bar. */
function IPhone() {
  return (
    <div className={styles.device} data-os="ios">
      <div className={styles.screen}>
        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>
        <div className={styles.navBar}>Recents</div>

        <div className={styles.scroller}>
          <div className={styles.content} data-inspect="rubber-banding">
            <span className={styles.gap} data-edge="top" data-inspect="rubber-banding-gap" />
            {SECTIONS.map((section) => (
              <div key={section.title}>
                <span className={styles.header}>{section.title}</span>
                <ul className={styles.card}>
                  {section.places.map(([name, distance]) => (
                    <li key={name} className={styles.row}>
                      <span className={styles.badge}>
                        <Pin className={styles.pin} />
                      </span>
                      <span className={styles.name}>{name}</span>
                      <span className={styles.distance}>{distance}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className={styles.footer}>{COUNT} places</p>
            <span className={styles.gap} data-edge="bottom" data-inspect="rubber-banding-gap" />
          </div>
          <Finger />
        </div>
        <span className={styles.homeIndicator} />
      </div>
      <span className={styles.caption}>iOS</span>
    </div>
  );
}

/** The Android phone: the same places in a Material 3 list under a top app bar. */
function AndroidPhone() {
  return (
    <div className={styles.device} data-os="android">
      <div className={styles.screen}>
        <div className={styles.droidStatus}>
          <span>9:41</span>
          <span className={styles.camera} />
          <span className={styles.droidIndicators}>
            <Icon className={styles.statusIcon}>
              <path d="M12 20.5 1.5 8.2a15.6 15.6 0 0 1 21 0z" />
            </Icon>
            <Icon className={styles.statusIcon}>
              <path d="M2.5 20.5h18v-18z" />
            </Icon>
            <Icon className={styles.statusIcon}>
              <path d="M9.5 2.5h5v2h2a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1h2z" />
            </Icon>
          </span>
        </div>
        <div className={styles.appBar}>
          <span>Recents</span>
          <Icon className={styles.search}>
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.5 15.5 20.5 20.5" />
          </Icon>
        </div>

        <div className={styles.scroller}>
          <div className={styles.droidContent}>
            <div className={styles.stretch} data-inspect="rubber-banding-stretch">
              {SECTIONS.map((section) => (
                <div key={section.title}>
                  <span className={styles.droidHeader}>{section.title}</span>
                  <ul className={styles.droidList}>
                    {section.places.map(([name]) => (
                      <li key={name} className={styles.droidRow}>
                        <span className={styles.droidIcon}>
                          <Pin className={styles.droidPin} />
                        </span>
                        <span className={styles.droidName}>{name}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <Finger />
        </div>
        <span className={styles.gestureBar} />
      </div>
      <span className={styles.caption}>Android 12+</span>
    </div>
  );
}

/**
 * Rubber-banding: a list of recent places on an iPhone. A finger drags it past its top, the content following less
 * and less, and lets go: it springs back. A flick sends it to the bottom, where it runs on past the end and bounces
 * back; another takes it back to the top. Where the tile is wide enough, an Android phone beside it does the same
 * with Android 12's stretch: its content stretches from the edge instead. The still picture is the pull.
 */
export function RubberBanding() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { phase } = useScript(playing, final);

  return (
    <div ref={ref} className={styles.tile} style={MOTION} data-phase={phase}>
      <div className={styles.phones}>
        <IPhone />
        <AndroidPhone />
      </div>
    </div>
  );
}
