import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import alley from '../photos/alley.webp';
import nico from '../photos/nico.webp';
import cobalt from '../photos/rally-pair-cobalt.webp';
import lagoon from '../photos/rally-pair-lagoon.webp';
import smoke from '../photos/rally-pair-smoke.webp';
import ember from '../photos/rally-pair.webp';
import styles from './CircleToSearch.module.css';

/**
 * Where the loop is: the feed as it is; the finger holding the navigation handle; the screen frozen and dimmed; the
 * finger down at the circle's start, drawing it, lifted; the line turned into a selection; the results up; closing.
 */
type Phase = 'feed' | 'press' | 'armed' | 'touch' | 'draw' | 'lift' | 'select' | 'results' | 'close';

const STEPS: { phase: Phase; ms: number }[] = [
  { phase: 'feed', ms: 1000 },
  { phase: 'press', ms: 650 },
  { phase: 'armed', ms: 750 },
  { phase: 'touch', ms: 140 },
  { phase: 'draw', ms: 1000 },
  { phase: 'lift', ms: 260 },
  { phase: 'select', ms: 420 },
  { phase: 'results', ms: 2900 },
  { phase: 'close', ms: 520 },
];

function usePhase(playing: boolean, final: boolean): Phase {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  // Reduced motion: the sneakers selected and the results up
  return final ? 'results' : STEPS[index].phase;
}

/** A box in the screen's own pixels, from layout offsets, so the screenshot's lift doesn't throw it off. */
function box(node: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let at: HTMLElement | null = node; at && at !== root; at = at.offsetParent as HTMLElement | null) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { x, y, w: node.offsetWidth, h: node.offsetHeight };
}

/**
 * The line a finger draws around a box: a loop a little bigger than it, starting at its upper left, wider on one
 * side than the other, going on past its start and ending inside it, as a hand draws one. Kept inside the screen.
 */
function circle(x: number, y: number, w: number, h: number, width: number) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const points = [];
  for (let step = 0; step <= 72; step += 1) {
    const t = step / 72;
    const angle = Math.PI * 1.1 + t * Math.PI * 2.2;
    const wobble = 1 + 0.045 * Math.sin(angle * 2 + 0.7) - 0.07 * t;
    const px = Math.min(width - 5, Math.max(5, cx + Math.cos(angle) * (w / 2 + 12) * wobble));
    const py = cy + Math.sin(angle) * (h / 2 + 14) * wobble;
    points.push(`${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  return `M${points.join(' L')}`;
}

/**
 * Lays the search out on the screen it's drawn on: the selection around the sneakers in the photo, the circle the
 * finger draws around them (the stroke and the finger share one path), how tall the results sheet is and how far the
 * frozen screen moves up so the selection sits in the space above it. Measured again when the tile resizes.
 */
function useLayout(screen: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const node = screen.current;
    if (!node) return;
    const place = () => {
      const photo = node.querySelector<HTMLElement>('[data-photo]');
      const stroke = node.querySelector<SVGSVGElement>('[data-stroke]');
      const finger = node.querySelector<HTMLElement>('[data-draw]');
      if (!photo || !stroke || !finger) return;
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      // The pair of sneakers in the photo, as a share of its box
      const image = box(photo, node);
      const selection = {
        x: image.x + image.w * 0.015,
        y: image.y + image.h * 0.08,
        w: image.w * 0.97,
        h: image.h * 0.85,
      };
      // The sheet leaves room for the selection above it, but shows at least the search box and the filters
      const sheet = Math.round(Math.min(height * 0.56, Math.max(150, height - selection.h - 56)));
      const top = Math.max(8, (height - sheet - selection.h) / 2);
      const set = (name: string, value: number) => node.style.setProperty(`--${name}`, `${Math.round(value)}px`);
      set('sel-x', selection.x);
      set('sel-y', selection.y);
      set('sel-w', selection.w);
      set('sel-h', selection.h);
      set('sheet', sheet);
      set('lift', Math.max(0, selection.y - top));
      const path = circle(selection.x, selection.y, selection.w, selection.h, width);
      stroke.setAttribute('viewBox', `0 0 ${width} ${height}`);
      stroke.querySelector('path')?.setAttribute('d', path);
      finger.style.offsetPath = `path("${path}")`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    return () => observer.disconnect();
  }, [screen]);
}

function Icon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg className={className ?? styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

const HEART =
  'M12 20.4c-.4 0-.8-.2-1.1-.4C6.4 16.4 2.8 13.2 2.8 8.9 2.8 6 5 3.6 7.9 3.6c1.7 0 3.2.9 4.1 2.3.9-1.4 2.4-2.3 4.1-2.3 2.9 0 5.1 2.4 5.1 5.3 0 4.3-3.6 7.5-8.1 11.1-.3.2-.7.4-1.1.4z';
const BUBBLE = 'M20.6 11.6a8.6 8.6 0 0 1-12.4 7.7l-4.7 1.3 1.3-4.4a8.6 8.6 0 1 1 15.8-4.6z';
const PLANE = 'M21 3 10.2 13.8M21 3l-6.6 18-4.2-7.2L3 9.6z';
const SAVE = 'M18.6 20.8 12 15.9l-6.6 4.9V4.6c0-.9.7-1.6 1.6-1.6h10c.9 0 1.6.7 1.6 1.6z';
const SEARCH = 'M10.75 17.25a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5l4.25 4.25';
const MIC = 'M12 14.5a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5.5a3 3 0 0 0 3 3zM6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3.5';

/** The post's action bar: like, comment and send on the left, save on the right */
function Actions() {
  return (
    <div className={styles.actions}>
      <Icon>
        <path d={HEART} />
      </Icon>
      <Icon>
        <path d={BUBBLE} />
      </Icon>
      <Icon>
        <path d={PLANE} />
      </Icon>
      <Icon className={`${styles.icon} ${styles.save}`}>
        <path d={SAVE} />
      </Icon>
    </div>
  );
}

/** What the search finds: the same sneaker from the stores that sell it, in its other colors too */
const RESULTS = [
  { title: 'Rally Mid Court Sneaker, Ember', photo: ember, price: '$129', store: 'Stride' },
  { title: 'Rally Mid Court Sneaker, Cobalt', photo: cobalt, price: '$129', store: 'Shelf' },
  { title: 'Rally Mid Sneaker, Smoke', photo: smoke, price: '$119', store: 'Kickback' },
  { title: 'Rally Mid Sneaker, Lagoon', photo: lagoon, price: '$124', store: 'Pace & Co.' },
];

/**
 * Circle to Search: an Android phone on a social feed (Loop, the library's photo app) with a post of a pair of
 * sneakers. A finger touches and holds the navigation handle: the screen freezes and dims, and a search bar comes up
 * at the bottom. The finger draws a loop around the sneakers, leaving a white line; it turns into four corners
 * around the pair, the rest dims further, the screen moves up and a sheet of matching sneakers from different stores
 * slides up under it. The search UI is the system's, in neutral colors with no search company's marks.
 */
export function CircleToSearch() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const phase = usePhase(playing, final);
  const screen = useRef<HTMLDivElement>(null);
  useLayout(screen);

  return (
    <div ref={ref} className={styles.tile} data-phase={phase}>
      <div ref={screen} className={styles.screen}>
        {/* The screen as it was, frozen when the search starts: it dims, is drawn on and moves up */}
        <div className={styles.shot}>
          <div className={styles.statusBar}>
            <span>9:41</span>
            <span className={styles.camera} />
            <span className={styles.indicators}>
              <Icon>
                <path className={styles.filled} d="M12 20.5 1.5 8.2a15.6 15.6 0 0 1 21 0z" />
              </Icon>
              <Icon>
                <path className={styles.filled} d="M2.5 20.5h18v-18z" />
              </Icon>
              <Icon>
                <path
                  className={styles.filled}
                  d="M9.5 2.5h5v2h2a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1h2z"
                />
              </Icon>
            </span>
          </div>

          <header className={styles.topBar}>
            {/* "loop" in round strokes, its two o's linked like a chain */}
            <svg className={styles.wordmark} viewBox="0 0 50 27" aria-hidden="true">
              <path d="M3.6 2.2v16.6" />
              <circle cx="13.6" cy="13.2" r="5.5" />
              <circle cx="25.8" cy="13.2" r="5.5" />
              <circle cx="41.1" cy="13.2" r="5.5" />
              <path d="M35.6 8.2v16.4" />
            </svg>
            <span className={styles.topIcons}>
              <Icon>
                <path d={HEART} />
              </Icon>
              <Icon>
                <path d={PLANE} />
              </Icon>
            </span>
          </header>

          {/* The feed, scrolled: the end of the post before, then the post with the sneakers */}
          <div className={styles.feed}>
            <div className={styles.photoBefore}>
              <img src={alley} alt="" />
            </div>
            <Actions />
            <p className={styles.line}>
              <b>2,481 likes</b>
            </p>
            <p className={styles.line}>
              <b>ines.abroad</b> Day 3 of walking everywhere in Rome
            </p>

            <div className={styles.postHeader}>
              <img className={styles.avatar} src={nico} alt="" />
              <span className={styles.byline}>
                <b>nico.runs</b>
                <span className={styles.place}>Forest Park, Portland</span>
              </span>
              <Icon className={`${styles.icon} ${styles.more}`}>
                <path d="M5 12h.01M12 12h.01M19 12h.01" />
              </Icon>
            </div>
            <div className={styles.photo}>
              <img src={ember} alt="" data-photo />
            </div>
            <Actions />
            <p className={`${styles.line} ${styles.extra}`}>
              <b>318 likes</b>
            </p>
            <p className={`${styles.line} ${styles.extra}`}>
              <b>nico.runs</b> New pair for the long Sunday runs
            </p>
          </div>

          <span className={styles.dim} />
          <svg className={styles.stroke} data-stroke aria-hidden="true">
            <path pathLength={1} />
          </svg>
          {/* The selection: four corners around what was circled, the rest of the screen dimmed around it */}
          <span className={styles.selection} data-inspect="circle-to-search">
            {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
              <span key={corner} className={styles.corner} data-corner={corner} />
            ))}
          </span>
        </div>

        {/* The search bar that comes up with the frozen screen, before anything is circled */}
        <div className={styles.bar}>
          <Icon>
            <path d={SEARCH} />
          </Icon>
          <span className={styles.barText}>Search</span>
          <Icon>
            <path d={MIC} />
          </Icon>
        </div>

        <div className={styles.sheet} data-inspect="circle-to-search-sheet">
          <span className={styles.grabber} />
          <div className={styles.query} data-inspect="circle-to-search-query">
            <img className={styles.thumb} src={ember} alt="" />
            <span className={styles.queryText}>Add to your search</span>
            <Icon>
              <path d={MIC} />
            </Icon>
          </div>
          <div className={styles.chips} data-inspect="circle-to-search-chips">
            <span className={styles.chip} data-on>
              Products
            </span>
            <span className={styles.chip}>Visual matches</span>
            <span className={styles.chip}>About this</span>
          </div>
          <div className={styles.results}>
            {RESULTS.map((result, index) => (
              <div
                key={result.title}
                className={styles.card}
                data-inspect={index === 0 ? 'circle-to-search-result' : undefined}
              >
                <span className={styles.cardPhoto}>
                  <img src={result.photo} alt="" />
                </span>
                <span className={styles.cardTitle}>{result.title}</span>
                <span className={styles.cardMeta}>
                  <b>{result.price}</b> · {result.store}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* The system's navigation handle, over everything */}
        <span className={styles.handle} data-inspect="circle-to-search-handle" />

        {/* The finger: a touch drawn on the screen, as a screen recording shows it. One holds the handle, one draws */}
        <span className={styles.finger} data-press />
        <span className={styles.finger} data-draw />
      </div>
    </div>
  );
}
