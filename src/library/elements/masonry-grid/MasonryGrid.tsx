import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import aFrame from '../photos/a-frame.webp';
import alley from '../photos/alley.webp';
import beach from '../photos/beach.webp';
import breakers from '../photos/breakers.webp';
import cook from '../photos/cook.webp';
import detours from '../photos/detours.webp';
import dumplings from '../photos/dumplings.webp';
import elderwood from '../photos/elderwood.webp';
import fogbound from '../photos/fogbound.webp';
import form from '../photos/form.webp';
import halflight from '../photos/halflight.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import marlow from '../photos/marlow.webp';
import maya from '../photos/maya.webp';
import mileZero from '../photos/mile-zero.webp';
import paperBoats from '../photos/paper-boats.webp';
import sawmill from '../photos/sawmill.webp';
import squallLine from '../photos/squall-line.webp';
import streetlights from '../photos/streetlights.webp';
import thousandLights from '../photos/thousand-lights.webp';
import trail from '../photos/trail.webp';
import styles from './MasonryGrid.module.css';

/**
 * A pin: its photo, its shape (width ÷ height, so each card is as tall as its photo wants), and the photo's main
 * color, which fills the card until the photo has loaded.
 */
type Pin = { photo: string; ratio: number; tint: string };

const PINS: Pin[] = [
  { photo: halflight, ratio: 2 / 3, tint: '#2a5da8' },
  { photo: marlow, ratio: 4 / 5, tint: '#e6e2de' },
  { photo: aFrame, ratio: 1, tint: '#5d6b4c' },
  { photo: beach, ratio: 3 / 5, tint: '#c8692c' },
  { photo: dumplings, ratio: 1, tint: '#c4a983' },
  { photo: thousandLights, ratio: 4 / 5, tint: '#3b2614' },
  { photo: alley, ratio: 3 / 4, tint: '#6e5c4b' },
  { photo: trail, ratio: 4 / 5, tint: '#6f8758' },
  { photo: cook, ratio: 3 / 5, tint: '#2e2622' },
  { photo: lakeLodge, ratio: 3 / 4, tint: '#55809f' },
  { photo: streetlights, ratio: 4 / 5, tint: '#0f2a3a' },
  { photo: form, ratio: 1, tint: '#d8d2ca' },
  { photo: mileZero, ratio: 3 / 4, tint: '#2b2340' },
  { photo: fogbound, ratio: 1, tint: '#8c9a98' },
  { photo: squallLine, ratio: 4 / 5, tint: '#34404a' },
  { photo: paperBoats, ratio: 3 / 4, tint: '#2c1d12' },
  { photo: elderwood, ratio: 2 / 3, tint: '#3f5a46' },
  { photo: detours, ratio: 1, tint: '#3e5f7c' },
  { photo: sawmill, ratio: 4 / 5, tint: '#6b5239' },
  { photo: breakers, ratio: 3 / 4, tint: '#2e4b5c' },
];

/** The pin the pointer saves: the second, which always starts at the top of the second column. */
const SAVED_PIN = 1;

const SIDE = 12;
const GAP = 8;

/** Fewer, wider columns on a narrow tile and more on a wide one, as the feed does at each window size. */
function columnsFor(width: number) {
  if (width < 400) return 2;
  if (width < 520) return 3;
  if (width < 760) return 4;
  return 5;
}

/**
 * Places the pins in order, each in whichever column is shortest so far, so the columns grow evenly. Returns each
 * pin's box in px within the grid, its column, and how many came before it in that column.
 */
function layout(width: number) {
  const columns = columnsFor(width);
  const size = (width - SIDE * 2 - GAP * (columns - 1)) / columns;
  const heights: number[] = Array.from({ length: columns }, () => 0);
  const counts: number[] = Array.from({ length: columns }, () => 0);
  const boxes = PINS.map((pin) => {
    const column = heights.indexOf(Math.min(...heights));
    const box = {
      x: SIDE + column * (size + GAP),
      y: heights[column],
      width: size,
      height: size / pin.ratio,
      column,
      row: counts[column],
    };
    heights[column] += box.height + GAP;
    counts[column] += 1;
    return box;
  });
  return { boxes, columns };
}

/**
 * The stage of the feed: hidden, its first screen of pins in, or moved up with more pins filling in below. The
 * pointer rests at the side or is on the second pin's Save button.
 */
type Step = {
  stage: 'out' | 'in' | 'more';
  pointer: 'away' | 'save';
  move?: boolean;
  press?: boolean;
  saved?: boolean;
  ms: number;
};

/**
 * The pins fade in column by column, each a block of its photo's color until the photo shows. The pointer moves onto
 * the second pin, whose Save button, board and menu show over a dark scrim, and clicks Save: Saved. It moves away,
 * the feed scrolls up, and more pins fill in at the bottom, each in the shortest column.
 */
const STEPS: Step[] = [
  { stage: 'out', pointer: 'away', ms: 400 },
  { stage: 'in', pointer: 'away', ms: 1700 },
  { stage: 'in', pointer: 'save', move: true, ms: 600 },
  { stage: 'in', pointer: 'save', ms: 500 },
  { stage: 'in', pointer: 'save', press: true, ms: 140 },
  { stage: 'in', pointer: 'save', saved: true, ms: 1100 },
  { stage: 'in', pointer: 'away', move: true, saved: true, ms: 600 },
  { stage: 'more', pointer: 'away', saved: true, ms: 2600 },
];

/** Reduced motion: the first screen of pins, the pointer on the second one's Save button, just clicked. */
const FINAL: Step = { stage: 'in', pointer: 'save', saved: true, ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/** The tile's width and the grid's height, whenever the tile changes size. */
function useSize(tile: HTMLDivElement | null) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useLayoutEffect(() => {
    if (!tile) return;
    const grid = tile.querySelector<HTMLElement>('[data-grid]');
    if (!grid) return;
    const measure = () => setSize({ width: tile.clientWidth, height: grid.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(tile);
    return () => observer.disconnect();
  }, [tile]);

  return size;
}

function Chevron() {
  return (
    <svg className={styles.chevron} viewBox="0 0 12 12" aria-hidden="true">
      <path d="m3 4.5 3 3 3-3" />
    </svg>
  );
}

/**
 * Masonry grid: a photo feed in columns of cards as tall as their photos, each new card going to the shortest
 * column, with round corners and a narrow gap. On hover a card darkens and shows its board, a Save button and a menu.
 * The loop: the cards fade in column by column, the pointer clicks Save on one (Saved), and the feed moves up while
 * more cards fill in at the bottom.
 */
export function MasonryGrid() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const [tile, setTile] = useState<HTMLDivElement | null>(null);
  const tileRef = useCallback(
    (node: HTMLDivElement | null) => {
      ref(node);
      setTile(node);
    },
    [ref],
  );
  const size = useSize(tile);
  const placed = useMemo(() => (size ? layout(size.width) : null), [size]);

  // The feed moves up by about two fifths of a screen, as far as the pins go
  const bottom = placed ? Math.max(...placed.boxes.map((box) => box.y + box.height)) : 0;
  const scroll = size ? Math.max(0, Math.min(size.height * 0.42, bottom - size.height + GAP)) : 0;
  const hovered = step.pointer === 'save' && !step.move;

  // Where the pointer goes: a little into the second pin's Save button, measured once the pins are placed
  useLayoutEffect(() => {
    if (!tile || !placed) return;
    const save = tile.querySelector<HTMLElement>('[data-save]');
    const card = save?.closest<HTMLElement>('[data-card]');
    const grid = tile.querySelector<HTMLElement>('[data-grid]');
    if (!save || !card || !grid) return;
    tile.style.setProperty('--save-x', `${card.offsetLeft + save.offsetLeft + save.offsetWidth * 0.55}px`);
    tile.style.setProperty(
      '--save-y',
      `${grid.offsetTop + card.offsetTop + save.offsetTop + save.offsetHeight * 0.6}px`,
    );
  }, [tile, placed]);

  return (
    <div
      ref={tileRef}
      className={styles.tile}
      data-stage={step.stage}
      data-pointer={step.pointer}
      data-press={step.press || undefined}
      data-hand={hovered || undefined}
      data-ready={placed ? '' : undefined}
    >
      <header className={styles.bar}>
        <span className={styles.home}>Home</span>
        <span className={styles.search}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.6" />
            <path d="m10.4 10.4 3.4 3.4" />
          </svg>
          Search
        </span>
        <img className={styles.avatar} src={maya} alt="" />
      </header>

      <section className={styles.grid} data-grid data-inspect="masonry-grid">
        <div className={styles.pins} style={{ '--scroll': `${scroll}px` } as CSSProperties}>
          {placed?.boxes.map((box, index) => {
            const pin = PINS[index];
            const first = size !== null && box.y < size.height;
            const isSaved = index === SAVED_PIN;
            // The first screen comes in column by column, top to bottom; the rest one after another as they're reached
            const delay = first ? box.column * 140 + box.row * 60 : 250 + (index % placed.columns) * 90 + box.row * 40;
            return (
              <div
                key={index}
                className={styles.card}
                style={
                  {
                    left: box.x,
                    top: box.y,
                    width: box.width,
                    height: box.height,
                    '--tint': pin.tint,
                    '--delay': `${delay}ms`,
                  } as CSSProperties
                }
                data-card
                data-batch={first ? 'first' : 'more'}
                data-hover={(isSaved && hovered) || undefined}
                data-inspect="masonry-grid-card"
              >
                <img className={styles.photo} src={pin.photo} alt="" />
                {isSaved && (
                  <span className={styles.overlay}>
                    <span className={styles.board} data-inspect="masonry-grid-board">
                      Ideas
                      <Chevron />
                    </span>
                    <span
                      className={styles.save}
                      data-save
                      data-saved={step.saved || undefined}
                      data-inspect="masonry-grid-save"
                    >
                      {step.saved ? 'Saved' : 'Save'}
                    </span>
                    <span className={styles.tools}>
                      <span className={styles.tool}>
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M8 10.5V2.5m-3 3 3-3 3 3M3.5 9v3.5a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V9" />
                        </svg>
                      </span>
                      <span className={styles.tool} data-inspect="masonry-grid-menu">
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <circle cx="3.5" cy="8" r="1.3" />
                          <circle cx="8" cy="8" r="1.3" />
                          <circle cx="12.5" cy="8" r="1.3" />
                        </svg>
                      </span>
                    </span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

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
