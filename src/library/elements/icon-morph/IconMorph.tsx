import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';
import breakers from '../photos/breakers.webp';
import detours from '../photos/detours.webp';
import halflight from '../photos/halflight.webp';
import paperBoats from '../photos/paper-boats.webp';
import styles from './IconMorph.module.css';

type Point = readonly [x: number, y: number];

/**
 * An icon that morphs: its strokes in the first state and in the second, each stroke with the same number of points
 * in both, so every point has somewhere to go. `closed` strokes are filled shapes. With `turn`, each stroke is a
 * single line that turns about its center on the way, rather than its ends sliding: `along` turns it as it moves,
 * `after` moves it first and turns it once it's nearly there. The stroke in `fade` fades out as it goes.
 */
type Morph = { from: Point[][]; to: Point[][]; closed?: boolean; turn?: 'along' | 'after'; fade?: number };

/**
 * Play into pause: the triangle is cut in two down the middle, and each half straightens into a bar. The right half
 * is a triangle with its tip doubled, so it has the four corners a bar needs.
 */
const PLAY_PAUSE: Morph = {
  from: [
    [[8, 5], [13.5, 8.5], [13.5, 15.5], [8, 19]],
    [[13.5, 8.5], [19, 12], [19, 12], [13.5, 15.5]],
  ],
  to: [
    [[6.5, 5], [10, 5], [10, 19], [6.5, 19]],
    [[14, 5], [17.5, 5], [17.5, 19], [14, 19]],
  ],
  closed: true,
};

/**
 * Menu into close: the top and bottom lines close in on the middle one, which fades as they cover it, then turn 45°
 * each way into the two strokes of the ×. Turning only once they've met keeps them from crossing into a > on the way.
 */
const MENU_CLOSE: Morph = {
  from: [
    [[4, 7], [20, 7]],
    [[4, 12], [20, 12]],
    [[4, 17], [20, 17]],
  ],
  to: [
    [[6, 6], [18, 18]],
    [[4, 12], [20, 12]],
    [[6, 18], [18, 6]],
  ],
  turn: 'after',
  fade: 1,
};

/** Plus into check: the bar across turns into the check's short stroke, the upright into its long one. */
const PLUS_CHECK: Morph = {
  from: [
    [[5, 12], [19, 12]],
    [[12, 19], [12, 5]],
  ],
  to: [
    [[5.5, 12.5], [10, 17]],
    [[10, 17], [19, 7]],
  ],
  turn: 'along',
};

/** Material's standard easing, `cubic-bezier(x1, y1, x2, y2)`, as a function from time (0 to 1) to progress. */
function easing(curve: string) {
  const [x1, y1, x2, y2] = (curve.match(/-?[\d.]+/g) ?? []).map(Number);
  const along = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  const slope = (a: number, b: number, t: number) =>
    3 * a * (1 - t) ** 2 + 6 * (b - a) * t * (1 - t) + 3 * (1 - b) * t * t;
  return (x: number) => {
    // Newton's method finds the curve's t for this x; the curve's y there is the progress
    let t = x;
    for (let step = 0; step < 8; step++) {
      const error = along(x1, x2, t) - x;
      const gradient = slope(x1, x2, t);
      if (Math.abs(error) < 1e-6 || gradient === 0) break;
      t = Math.min(1, Math.max(0, t - error / gradient));
    }
    return along(y1, y2, t);
  };
}

const EASE = easing(MATERIAL_EASING.standard);
const DURATION = MATERIAL_DURATION.medium1;

/**
 * Material's values for the stylesheet: the save button's tint fades in with the icon's morph, and the menu comes in
 * on the emphasized decelerate curve and leaves on the accelerate one, a little quicker.
 */
const MOTION = {
  '--standard': MATERIAL_EASING.standard,
  '--standard-ms': `${MATERIAL_DURATION.medium1}ms`,
  '--enter': MATERIAL_EASING.emphasizedDecelerate,
  '--enter-ms': `${MATERIAL_DURATION.medium2}ms`,
  '--exit': MATERIAL_EASING.emphasizedAccelerate,
  '--exit-ms': `${MATERIAL_DURATION.short4}ms`,
} as CSSProperties;

/** A line as its center, angle and length, so it can turn on its way from one place to another. */
function line([[x1, y1], [x2, y2]]: Point[]) {
  return {
    x: (x1 + x2) / 2,
    y: (y1 + y2) / 2,
    angle: Math.atan2(y2 - y1, x2 - x1),
    length: Math.hypot(x2 - x1, y2 - y1),
  };
}

const between = (a: number, b: number, at: number) => a + (b - a) * at;
const point = (x: number, y: number) => `${x.toFixed(2)} ${y.toFixed(2)}`;

/**
 * How far a turning line has moved and turned `at` a point of the morph. Turning `after`, it moves in the first 35% of
 * the way and turns from 25% on, so the turn starts as the lines meet.
 */
function stages(turn: Morph['turn'], at: number) {
  if (turn !== 'after') return { move: at, spin: at };
  return { move: Math.min(1, at / 0.35), spin: Math.max(0, (at - 0.25) / 0.75) };
}

/** One stroke of a morph `at` 0 (the first state), 1 (the second) or anywhere between, as path data. */
function strokeAt({ from, to, closed, turn }: Morph, index: number, at: number) {
  if (turn) {
    const a = line(from[index]);
    const b = line(to[index]);
    const { move, spin } = stages(turn, at);
    const angle = between(a.angle, b.angle, spin);
    const half = between(a.length, b.length, move) / 2;
    const [x, y] = [between(a.x, b.x, move), between(a.y, b.y, move)];
    const [dx, dy] = [Math.cos(angle) * half, Math.sin(angle) * half];
    return `M${point(x - dx, y - dy)}L${point(x + dx, y + dy)}`;
  }
  const points = from[index].map(([x, y], corner) => {
    const [x2, y2] = to[index][corner];
    return point(between(x, x2, at), between(y, y2, at));
  });
  return `M${points.join('L')}${closed ? 'Z' : ''}`;
}

/**
 * An icon that morphs between its two states: when `at` changes, every point moves to its place in the other state
 * over 250ms on Material's standard easing, drawn a frame at a time. It starts from wherever it is, so a tap during
 * a morph turns it back smoothly.
 */
function MorphIcon({ morph, at, className }: { morph: Morph; at: 0 | 1; className: string }) {
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const shown = useRef<number>(at);
  // The first drawing only: after that the paths are drawn by the effect below, a frame at a time, and a render
  // must not put them back where `at` says before the morph gets there
  const [initial] = useState(() =>
    morph.from.map((_, index) => ({
      d: strokeAt(morph, index, at),
      opacity: index === morph.fade ? 1 - stages(morph.turn, at).move : undefined,
    })),
  );

  useLayoutEffect(() => {
    const draw = (value: number) => {
      shown.current = value;
      paths.current.forEach((path, index) => {
        path?.setAttribute('d', strokeAt(morph, index, value));
        if (index === morph.fade) path?.setAttribute('opacity', String(1 - stages(morph.turn, value).move));
      });
    };
    const start = shown.current;
    if (start === at) {
      draw(at);
      return;
    }
    const begin = performance.now();
    let frame = requestAnimationFrame(function tick() {
      const t = Math.min(1, (performance.now() - begin) / DURATION);
      draw(start + (at - start) * EASE(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [at, morph]);

  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {initial.map(({ d, opacity }, index) => (
        <path
          key={index}
          ref={(path) => {
            paths.current[index] = path;
          }}
          d={d}
          opacity={opacity}
        />
      ))}
    </svg>
  );
}

/** Where the finger taps: the menu button, the save button or play. */
type Touch = 'menu' | 'save' | 'play';

/** One moment of the loop: playing or paused, saved or not, the menu open or shut, where the finger is down. */
type Step = { playing: boolean; saved: boolean; menu: boolean; touch?: Touch; ms: number };

/**
 * A finger taps play and the triangle becomes pause as the episode starts; taps + and it becomes a check; opens the
 * menu, whose lines swing into a ×, and closes it again. Then it takes the save back and pauses, each icon turning
 * back into the one it was.
 */
const STEPS: Step[] = [
  { playing: false, saved: false, menu: false, ms: 1100 },
  { playing: false, saved: false, menu: false, touch: 'play', ms: 160 },
  { playing: true, saved: false, menu: false, ms: 1100 },
  { playing: true, saved: false, menu: false, touch: 'save', ms: 160 },
  { playing: true, saved: true, menu: false, ms: 1100 },
  { playing: true, saved: true, menu: false, touch: 'menu', ms: 160 },
  { playing: true, saved: true, menu: true, ms: 1700 },
  { playing: true, saved: true, menu: true, touch: 'menu', ms: 160 },
  { playing: true, saved: true, menu: false, ms: 900 },
  { playing: true, saved: true, menu: false, touch: 'save', ms: 160 },
  { playing: true, saved: false, menu: false, ms: 700 },
  { playing: true, saved: false, menu: false, touch: 'play', ms: 160 },
  { playing: false, saved: false, menu: false, ms: 900 },
];

/** The still picture: the episode playing (so the button shows pause) and saved, the menu shut. */
const FINAL: Step = { playing: true, saved: true, menu: false, ms: 0 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing]);

  return final ? FINAL : STEPS[index];
}

/** The shows played lately, as square covers. */
const RECENT = [
  { title: 'Halflight', photo: halflight },
  { title: 'Paper Boats', photo: paperBoats },
  { title: 'Breakers', photo: breakers },
  { title: 'Detours', photo: detours },
];

const MENU = ['Home', 'Browse', 'Your library'];

/** A fingertip on the screen while it touches, centered on what it touches. */
function Finger({ down }: { down: boolean }) {
  return <span className={styles.finger} data-down={down || undefined} />;
}

/**
 * Icon morph: a podcast site on a phone, with a menu button in its header and a mini player at the bottom. In the
 * loop a finger taps play, and the triangle splits and straightens into pause; taps + to save the episode, and the
 * plus bends into a check; opens the menu, its lines swinging into a ×, and closes it. Then each icon turns back the
 * same way. Every morph takes 250ms on Material's standard easing.
 */
export function IconMorph() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={MOTION}
      data-menu={step.menu || undefined}
      data-playing={step.playing || undefined}
      data-paused={playing ? undefined : ''}
      data-final={final ? '' : undefined}
    >
      <header className={styles.header}>
        <span className={styles.brand}>
          <svg className={styles.logo} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 12h2.5l2-5 3 10 3-14 3 13 2-4H21" />
          </svg>
          Longwave
        </span>
        <span className={styles.iconButton} data-inspect="icon-morph-menu">
          <MorphIcon morph={MENU_CLOSE} at={step.menu ? 1 : 0} className={styles.strokes} />
          <Finger down={step.touch === 'menu'} />
        </span>
      </header>

      <div className={styles.page}>
        <span className={styles.heading}>Recently played</span>
        <span className={styles.covers}>
          {RECENT.map((show) => (
            <img key={show.title} className={styles.cover} src={show.photo} alt="" />
          ))}
        </span>
      </div>

      <nav className={styles.menu}>
        {MENU.map((item) => (
          <span key={item} className={styles.menuItem}>
            {item}
          </span>
        ))}
      </nav>

      <div className={styles.player}>
        <img className={styles.art} src={halflight} alt="" />
        <span className={styles.episode}>
          <span className={styles.title}>Night shift</span>
          <span className={styles.show}>Halflight · Ep. 12</span>
        </span>
        <span className={styles.save} data-saved={step.saved || undefined} data-inspect="icon-morph-add">
          <span className={styles.saved} />
          <MorphIcon morph={PLUS_CHECK} at={step.saved ? 1 : 0} className={styles.strokes} />
          <Finger down={step.touch === 'save'} />
        </span>
        <span className={styles.play} data-inspect="icon-morph">
          <MorphIcon morph={PLAY_PAUSE} at={step.playing ? 1 : 0} className={styles.shape} />
          <Finger down={step.touch === 'play'} />
        </span>
        <span className={styles.progress} />
      </div>
    </div>
  );
}
