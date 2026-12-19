import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import aFrame from '../photos/a-frame.webp';
import breakers from '../photos/breakers.webp';
import detours from '../photos/detours.webp';
import dumplings from '../photos/dumplings.webp';
import fogbound from '../photos/fogbound.webp';
import halflight from '../photos/halflight.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import mileZero from '../photos/mile-zero.webp';
import paperBoats from '../photos/paper-boats.webp';
import squallLine from '../photos/squall-line.webp';
import streetlights from '../photos/streetlights.webp';
import thousandLights from '../photos/thousand-lights.webp';
import { FLICK_EASING, FLICK_MS, HAIRLINE, MATERIALS, OFFSETS, SATURATE } from './materials';
import styles from './FrostedGlass.module.css';

/** An album of travel photos, light ones beside dark ones, so each bar is seen over both. */
const PHOTOS = [
  lakeLodge,
  thousandLights,
  fogbound,
  streetlights,
  aFrame,
  breakers,
  detours,
  paperBoats,
  dumplings,
  halflight,
  mileZero,
  squallLine,
];

const MOTION = {
  '--flick': FLICK_EASING,
  '--flick-ms': `${FLICK_MS}ms`,
  '--hairline': `light-dark(${HAIRLINE.light}, ${HAIRLINE.dark})`,
  '--saturate': SATURATE,
} as CSSProperties;

/** Each panel's material as custom properties: its tint in both themes and how far it blurs. */
const PANEL_STYLES = MATERIALS.map(
  (material) =>
    ({
      '--tint': `light-dark(${material.tint.light}, ${material.tint.dark})`,
      '--blur': `${material.blur}px`,
    }) as CSSProperties,
);

/**
 * Which rest the album is at, and how long it stays. Each rest is reached by a flick that slows to a stop; they
 * `wait` while the tile is inspected or out of view, the flick still running to its end. The last flick goes back to
 * the first rest, so the loop closes on its own.
 */
type Frame = { step: number; ms: number };

const SCRIPT: Frame[] = [
  { step: 0, ms: 2400 },
  { step: 1, ms: 2400 },
  { step: 2, ms: 2400 },
];

/** The still picture: the album part way down, a light photo and a dark one under each bar. */
const FINAL: Frame = { step: 1, ms: 0 };

function useScript(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);
  const held = final || !playing;

  useEffect(() => {
    if (held) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % SCRIPT.length), SCRIPT[index].ms);
    return () => window.clearTimeout(id);
  }, [index, held]);

  return final ? FINAL : SCRIPT[index];
}

function Chevron({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 12 20" aria-hidden="true">
      <path d="M10 2 2 10l8 8" />
    </svg>
  );
}

/** The tab bar's four tabs; Albums is open, its symbol filled in the accent. */
const TABS = [
  {
    label: 'Library',
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2.5" />
        <path d="M3.5 16.5l4.8-4.8 3.7 3.7 2.8-2.8 5.7 5.7" />
        <circle cx="16" cy="9.2" r="1.5" />
      </>
    ),
  },
  {
    label: 'For You',
    icon: <path d="M12 19.5s-7.2-4.3-7.2-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7.2 2.3c0 5.3-7.2 9.6-7.2 9.6z" />,
  },
  {
    label: 'Albums',
    open: true,
    icon: (
      <>
        <rect className={styles.filled} x="3" y="7.5" width="13.5" height="13.5" rx="2.5" />
        <path d="M7 4h11.5A2.5 2.5 0 0 1 21 6.5V18" />
      </>
    ),
  },
  {
    label: 'Search',
    icon: (
      <>
        <circle cx="10.5" cy="10.5" r="6.2" />
        <path d="M15.2 15.2 20.5 20.5" />
      </>
    ),
  },
];

/**
 * Frosted glass: the same album on three phone screens side by side, its navigation bar and tab bar in the thin, the
 * regular and the thick material. The photos scroll under the bars in a few flicks, light and dark ones passing
 * through the blur, and back. The still picture is the album part way down.
 */
export function FrostedGlass() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { step } = useScript(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={{ ...MOTION, '--offset': OFFSETS[step] } as CSSProperties}
      data-step={step}
    >
      <div className={styles.row}>
        {MATERIALS.map((material, index) => (
          <figure key={material.id} className={styles.panel} style={PANEL_STYLES[index]}>
            <div className={styles.screen}>
              <ul className={styles.feed} data-inspect="frosted-glass-feed">
                {PHOTOS.map((photo) => (
                  <li key={photo} className={styles.cell}>
                    <img className={styles.photo} src={photo} alt="" />
                  </li>
                ))}
              </ul>

              <div className={`${styles.bar} ${styles.navBar}`} data-inspect={material.inspect}>
                <span className={styles.back}>
                  <Chevron className={styles.chevron} />
                  <span className={styles.backLabel}>Albums</span>
                </span>
                <span className={styles.title}>Travels</span>
                <span className={styles.select}>Select</span>
              </div>

              <div className={`${styles.bar} ${styles.tabBar}`} data-inspect={material.inspect}>
                {TABS.map((tab) => (
                  <span key={tab.label} className={styles.tab} data-open={tab.open || undefined}>
                    <svg className={styles.tabIcon} viewBox="0 0 24 24" aria-hidden="true">
                      {tab.icon}
                    </svg>
                    <span className={styles.tabLabel}>{tab.label}</span>
                  </span>
                ))}
              </div>
            </div>
            <figcaption className={styles.caption}>{material.name}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
