import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import aFrame from '../photos/a-frame.webp';
import alley from '../photos/alley.webp';
import beach from '../photos/beach.webp';
import dumplings from '../photos/dumplings.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import maya from '../photos/maya.webp';
import squallLine from '../photos/squall-line.webp';
import styles from './RadialMenu.module.css';

/**
 * What the finger and the menu are doing: resting on the feed; pressing and holding the cabin photo; the menu open
 * around the finger; dragged toward Share, then toward Save; let go, with Save done and its note at the top.
 */
type Phase = 'rest' | 'press' | 'open' | 'share' | 'save' | 'done';

type Step = { phase: Phase; ms: number };

/**
 * The finger presses on the cabin and holds; the items fan out above it one after another. It drags toward Share,
 * which lights up with its name, swings over to Save, and lets go: the menu folds away and a note says where the photo
 * went.
 */
const STEPS: Step[] = [
  { phase: 'rest', ms: 700 },
  { phase: 'press', ms: 550 },
  { phase: 'open', ms: 800 },
  { phase: 'share', ms: 1100 },
  { phase: 'save', ms: 1300 },
  { phase: 'done', ms: 2300 },
  { phase: 'rest', ms: 1100 },
];

/** The still picture: the menu open, the finger dragged toward Save, Save lit with its name. */
const FINAL = 4;

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : index;
}

/** The menu's items, left to right along the arc above the finger, each at its angle from the finger. */
const ITEMS = [
  { key: 'hide', label: 'Hide', angle: -150, icon: <path d="M3.5 12s3-6 8.5-6c1.6 0 3 .5 4.2 1.2M20.5 12s-1.1 2.2-3.2 3.9M9.9 17.6c.7.2 1.4.4 2.1.4 5.5 0 8.5-6 8.5-6M10 14a2.8 2.8 0 0 1 4-4M4 20 20 4" /> },
  { key: 'share', label: 'Share', angle: -110, icon: <path d="M12 15V3.8M8 7.6l4-3.8 4 3.8M7.5 11H6.2A1.7 1.7 0 0 0 4.5 12.7v6.1c0 1 .8 1.7 1.7 1.7h11.6c.9 0 1.7-.8 1.7-1.7v-6.1c0-1-.8-1.7-1.7-1.7h-1.3" /> },
  { key: 'save', label: 'Save', angle: -70, icon: <path d="M7 3.8h10c.8 0 1.5.7 1.5 1.5v15l-6.5-4.6-6.5 4.6v-15c0-.8.7-1.5 1.5-1.5z" /> },
  { key: 'similar', label: 'Similar', angle: -30, icon: <path d="M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20.5 20.5l-5-5M10.5 7.2l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z" /> },
] as const;

/** Which item each phase lights, by key: the one the finger points toward once it's out of the middle. */
const LIT: Partial<Record<Phase, string>> = { share: 'share', save: 'save' };

/** The direction the finger points in each phase, in degrees, toward its item; it lifts off where it was. */
const DIRECTION: Partial<Record<Phase, number>> = { share: -110, save: -70, done: -70 };

type PinProps = {
  src: string;
  /** The photo's width over its height in the feed. */
  ratio: number;
  /** Where the photo's crop sits, as object-position. */
  position?: string;
  className?: string;
  children?: ReactNode;
  inspect?: string;
};

/** A photo in the feed, with its rounded corners and the "more" dots under it. */
function Pin({ src, ratio, position, className, children, inspect }: PinProps) {
  return (
    <div className={`${styles.pin} ${className ?? ''}`} style={{ '--ratio': ratio } as CSSProperties} data-inspect={inspect}>
      <span className={styles.photo}>
        <img src={src} alt="" style={position ? { objectPosition: position } : undefined} />
      </span>
      <span className={styles.more}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </svg>
      </span>
      {children}
    </div>
  );
}

/**
 * Radial menu: a pie menu that opens around the finger on a press and hold, in the style of a photo feed's long-press
 * menu (Pinterest's), with the direction rules of Blender's pie menus. The items fan out in an arc above the finger;
 * dragging picks an item by its direction, not by how far the finger goes, and letting go chooses it. The loop:
 * press on the cabin, the menu opens, drag toward Share, swing to Save, let go and the photo is saved. With reduced
 * motion the menu stays open with Save lit.
 */
export function RadialMenu() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const index = useSteps(playing, final);
  const { phase } = STEPS[index];
  const lit = LIT[phase];
  const direction = DIRECTION[phase];

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-phase={phase}
      style={direction === undefined ? undefined : ({ '--direction': `${direction}deg` } as CSSProperties)}
    >
      <div className={styles.screen}>
        <div className={styles.app}>
          <div className={styles.statusBar}>
            <span className={styles.clock}>9:41</span>
            <span className={styles.island} />
            <StatusIcons className={styles.indicators} />
          </div>

          <div className={styles.tabs}>
            <span className={styles.tab} data-active="">
              For you
            </span>
            <span className={styles.tab}>Cabins</span>
            <span className={styles.tab}>Food</span>
            <span className={styles.tab}>Travel</span>
          </div>

          <div className={styles.feed}>
            <div className={styles.column}>
              <Pin src={dumplings} ratio={4 / 3} className={styles.first} />
              <Pin src={aFrame} ratio={4 / 5} position="38% 50%" className={styles.target} inspect="radial-menu-target">
                {/* The menu, around the point where the finger pressed */}
                <div className={styles.menu} data-inspect="radial-menu">
                  <span className={styles.center} data-inspect="radial-menu-center">
                    <svg viewBox="0 0 48 48" aria-hidden="true">
                      <circle className={styles.ring} cx="24" cy="24" r="21" />
                      <circle className={styles.hold} cx="24" cy="24" r="21" pathLength="100" />
                      <circle className={styles.pointer} cx="24" cy="24" r="21" pathLength="100" />
                    </svg>
                  </span>
                  {ITEMS.map((item, i) => (
                    <span
                      key={item.key}
                      className={styles.item}
                      style={{ '--angle': `${item.angle}deg`, '--i': i } as CSSProperties}
                      data-lit={lit === item.key || undefined}
                      data-inspect={lit === item.key ? 'radial-menu-highlight' : 'radial-menu-item'}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        {item.icon}
                      </svg>
                      <span className={styles.label} data-inspect="radial-menu-label">
                        {item.label}
                      </span>
                    </span>
                  ))}
                  {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
                  <span className={styles.finger} />
                </div>
              </Pin>
              <Pin src={squallLine} ratio={1} position="30% 50%" />
            </div>
            <div className={styles.column}>
              <Pin src={beach} ratio={3 / 5} />
              <Pin src={alley} ratio={5 / 6} />
              <Pin src={lakeLodge} ratio={1} />
            </div>
          </div>

          <span className={styles.scrim} data-inspect="radial-menu-scrim" />

          <div className={styles.toast}>
            <img className={styles.thumb} src={aFrame} alt="" />
            <span className={styles.note}>
              Saved to <b>Cabins</b>
            </span>
            <span className={styles.change}>Change</span>
          </div>

          <div className={styles.nav}>
            <svg viewBox="0 0 24 24" aria-hidden="true" data-active="">
              <path d="M3.8 10.4 12 3.6l8.2 6.8v9a1.1 1.1 0 0 1-1.1 1.1h-4.6v-6.3h-5v6.3H4.9a1.1 1.1 0 0 1-1.1-1.1z" />
            </svg>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10.8 18a7.2 7.2 0 1 0 0-14.4 7.2 7.2 0 0 0 0 14.4zM20.4 20.4l-4.5-4.5" />
            </svg>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 4.5v15M4.5 12h15" />
            </svg>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 20.2c4.8 0 8.5-3.4 8.5-7.8S16.8 4.6 12 4.6s-8.5 3.4-8.5 7.8c0 2 .8 3.9 2.2 5.2l-.7 3 3.3-1.2c1.1.5 2.4.8 3.7.8z" />
            </svg>
            <img className={styles.avatar} src={maya} alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}
