import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import aFrame from '../photos/a-frame.webp';
import halflight from '../photos/halflight.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import mileZero from '../photos/mile-zero.webp';
import overclock from '../photos/overclock.webp';
import streetlights from '../photos/streetlights.webp';
import thousandLights from '../photos/thousand-lights.webp';
import styles from './Carousel.module.css';

/** A rounded square with continuous corners (a superellipse), an app icon's shape, on a 64-unit grid. */
const SQUIRCLE = (() => {
  const points: string[] = [];
  for (let step = 0; step < 128; step++) {
    const angle = (step / 128) * 2 * Math.PI;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const x = 32 + 32 * Math.sign(cos) * Math.abs(cos) ** 0.4;
    const y = 32 + 32 * Math.sign(sin) * Math.abs(sin) ** 0.4;
    points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return `M${points.join('L')}Z`;
})();

/** The library's own apps, with the marks they carry elsewhere (the magnifying dock draws the same ones). */
const MARKS: Record<string, { fill: string; art: ReactNode }> = {
  stream: {
    fill: '#161616',
    art: (
      <path
        transform="translate(32 32) scale(1.9) translate(-11.5 -12)"
        d="M4 3.5h3.5M4 8h9M4 12h15M4 16h9M4 20.5h3.5"
        fill="none"
        stroke="#f6b12d"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    ),
  },
  tempo: {
    fill: '#ff5c93',
    art: (
      <g fill="#1f0a12">
        <rect x="12.25" y="26" width="5.5" height="12" rx="2.75" />
        <rect x="20.75" y="20" width="5.5" height="24" rx="2.75" />
        <rect x="29.25" y="15" width="5.5" height="34" rx="2.75" />
        <rect x="37.75" y="22" width="5.5" height="20" rx="2.75" />
        <rect x="46.25" y="27" width="5.5" height="10" rx="2.75" />
      </g>
    ),
  },
  cadence: {
    fill: '#6453e0',
    art: (
      <g transform="scale(2.6667)" fill="#fff">
        <path d="M16.1 8.1a5.6 5.6 0 1 0 0 7.8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="17.4" cy="12" r="1.75" />
      </g>
    ),
  },
  folio: {
    fill: '#0f6f8f',
    art: (
      <g transform="scale(2.909)" fill="#fff">
        <path d="M5.5 7h5.5v9.5H5.5z" />
        <path d="M11 7l5.5-2.25v9.5L11 16.5z" opacity="0.55" />
      </g>
    ),
  },
  relay: {
    fill: '#c2501c',
    art: (
      <g transform="scale(2.6667)" fill="#fff">
        <path
          d="M8.6 17.4v-5.9a4.3 4.3 0 0 1 4.3-4.3h.9"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="15.9" cy="15.9" r="1.9" />
      </g>
    ),
  },
  glyph: {
    fill: '#0e7c5f',
    art: (
      <path
        transform="scale(4)"
        d="M7.6 4.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM10.2 4.25v6.35a2.5 2.5 0 0 1-2.5 2.5H5.9"
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    ),
  },
  conduit: {
    fill: '#2e5ce6',
    art: (
      <g transform="scale(3.2)" fill="#fff">
        <circle cx="6" cy="6.5" r="2" />
        <path d="M8 6.5h2.5a3 3 0 0 1 3 3v2.25" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <path d="M10.75 11.5h5.5l-2.75 3.5z" />
      </g>
    ),
  },
};

/** The stories, one card each: what it's about, its photo, and the app it features. */
const CARDS = [
  {
    label: 'New season',
    title: 'Halflight is back for the night shift',
    photo: halflight,
    focus: '62% 60%',
    app: 'stream',
    name: 'Stream',
    about: 'Series and films',
  },
  {
    label: 'Today’s pick',
    title: 'Music for the walk home in the rain',
    photo: streetlights,
    focus: '50% 70%',
    app: 'tempo',
    name: 'Tempo',
    about: 'Music and podcasts',
  },
  {
    label: 'Get organized',
    title: 'Plan a weekend away, hour by hour',
    photo: aFrame,
    focus: '50% 40%',
    app: 'cadence',
    name: 'Cadence',
    about: 'Calendar',
  },
  {
    label: 'Meet the makers',
    title: 'Notes that stay out of your way',
    photo: lakeLodge,
    focus: '50% 55%',
    app: 'folio',
    name: 'Folio',
    about: 'Notes and docs',
  },
  {
    label: 'What we’re using',
    title: 'One group chat for the whole trip',
    photo: thousandLights,
    focus: '50% 45%',
    app: 'relay',
    name: 'Relay',
    about: 'Team chat',
  },
  {
    label: 'Made for coders',
    title: 'A code editor that fits in a pocket',
    photo: overclock,
    focus: '50% 50%',
    app: 'glyph',
    name: 'Glyph',
    about: 'Code editor',
  },
  {
    label: 'How to',
    title: 'Put the boring parts on autopilot',
    photo: mileZero,
    focus: '50% 70%',
    app: 'conduit',
    name: 'Conduit',
    about: 'Automations',
  },
];

/**
 * The loop's swipes: when each starts and which card it lands on, on to the third card and back to the first. The
 * finger drags for DRAG ms, lets go, and the row snaps to the card in SNAP ms.
 */
const SWIPES = [
  { at: 900, to: 1 },
  { at: 3000, to: 2 },
  { at: 5300, to: 1 },
  { at: 7300, to: 0 },
];
const DRAG = 520;
const SNAP = 460;
const CYCLE = 9300;

/** How far the finger drags before letting go, in px. */
const PULL = 84;

/** The still picture: during the second swipe's drag, the finger on the card and the row following it. */
const FINAL = 3360;

function ease(u: number) {
  const v = Math.min(1, Math.max(0, u));
  return v < 0.5 ? 2 * v * v : 1 - (-2 * v + 2) ** 2 / 2;
}

/** The snap: quick out of the release, gently into place, as a scroll view decelerates. */
const settle = (u: number) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 3;

/**
 * Where the row is: the card at its leading edge (fractional during a snap) and how far the finger has pulled it;
 * where the finger is, which stays where it let go while it fades; and the card the dots show.
 */
function stateAt(t: number) {
  let from = 0;
  for (const swipe of SWIPES) {
    if (t < swipe.at) break;
    const back = swipe.to < from;
    const sign = back ? 1 : -1;
    const dragging = t < swipe.at + DRAG;
    if (dragging) {
      const pulled = sign * PULL * ease((t - swipe.at) / DRAG);
      return { pos: from, drag: pulled, finger: pulled, down: true, back, target: from };
    }
    if (t < swipe.at + DRAG + SNAP) {
      const u = settle((t - swipe.at - DRAG) / SNAP);
      const drag = sign * PULL * (1 - u);
      return { pos: from + (swipe.to - from) * u, drag, finger: sign * PULL, down: false, back, target: swipe.to };
    }
    from = swipe.to;
  }
  return { pos: from, drag: 0, finger: 0, down: false, back: false, target: from };
}

function AppIcon({ id }: { id: string }) {
  const { fill, art } = MARKS[id];
  return (
    <svg className={styles.icon} viewBox="0 0 64 64" aria-hidden="true">
      <path d={SQUIRCLE} fill={fill} />
      {art}
      <path className={styles.edge} d={SQUIRCLE} />
    </svg>
  );
}

/**
 * Carousel: an app store's row of story cards, the next one peeking in at the edge, with page dots under the row. A
 * finger swipes; the row follows it, then snaps so the next card lines up with the edge, and the dots follow. A second
 * swipe goes one further, then it swipes back twice. One clock drives it all and stops while the tile is inspected or
 * off screen.
 */
export function Carousel() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const tile = useRef<HTMLDivElement | null>(null);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const clockRef = useRef(0);

  useLayoutEffect(() => {
    const draw = (t: number) => {
      const element = tile.current;
      if (!element) return;
      const { pos, drag, finger, down, back, target } = stateAt(t);
      element.style.setProperty('--pos', pos.toFixed(4));
      element.style.setProperty('--drag', drag.toFixed(2));
      element.style.setProperty('--finger', finger.toFixed(2));
      element.toggleAttribute('data-down', down);
      element.dataset.direction = back ? 'back' : 'forward';
      for (const [index, dot] of dots.current.entries()) dot?.toggleAttribute('data-current', index === target);
    };

    if (final) {
      draw(FINAL);
      return;
    }
    draw(clockRef.current);
    if (!playing) return;
    let last = performance.now();
    let id = requestAnimationFrame(function step(now) {
      // A long gap (a hidden tab) resumes where it was instead of jumping ahead; the first frame's time can come
      // before the effect ran, so the clock never steps back
      clockRef.current = (clockRef.current + Math.max(0, Math.min(now - last, 50))) % CYCLE;
      last = now;
      draw(clockRef.current);
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, final]);

  return (
    <div
      ref={(element) => {
        tile.current = element;
        ref(element);
      }}
      className={styles.tile}
    >
      <div className={styles.header}>
        <span className={styles.heading}>Worth a look</span>
        <span className={styles.seeAll} data-inspect="carousel-see-all">
          See All
        </span>
      </div>

      <div className={styles.viewport} data-inspect="carousel">
        <div className={styles.track}>
          {CARDS.map((card) => (
            <div key={card.app} className={styles.card} data-inspect="carousel-card">
              <img className={styles.photo} src={card.photo} alt="" style={{ objectPosition: card.focus }} />
              <span className={styles.label}>{card.label}</span>
              <span className={styles.title}>{card.title}</span>
              <span className={styles.app}>
                <AppIcon id={card.app} />
                <span className={styles.appText}>
                  <span className={styles.appName}>{card.name}</span>
                  <span className={styles.appAbout}>{card.about}</span>
                </span>
                <span className={styles.get}>Get</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.dots} data-inspect="carousel-dots">
        {CARDS.map((card, index) => (
          <span
            key={card.app}
            ref={(dot) => {
              dots.current[index] = dot;
            }}
            className={styles.dot}
          />
        ))}
      </div>

      {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
      <span className={styles.finger} />
    </div>
  );
}
