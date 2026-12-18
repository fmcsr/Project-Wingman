import { useLayoutEffect, useRef, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import beach from '../photos/beach.webp';
import detours from '../photos/detours.webp';
import halflight from '../photos/halflight.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import overclock from '../photos/overclock.webp';
import squallLine from '../photos/squall-line.webp';
import styles from './TiltCard.module.css';

type Point = readonly [x: number, y: number];

/** The scene's size, and the focused card's middle and half its size, at rest. */
type Geometry = { width: number; height: number; cx: number; cy: number; hw: number; hh: number };

/** The card turns at most this far, with the pointer at its edge. */
const MAX_TILT = 12;
/** Under the pointer, the card comes forward to this size. */
const LIFTED = 1.05;
/**
 * How far each layer shifts at the most, as a share of the card's width. The photo, deepest, shifts toward the side
 * that comes forward; the title, nearest, shifts away from it, so the two part as layers at different depths do.
 */
const PHOTO_SHIFT = 0.025;
const TITLE_SHIFT = 0.03;

/** The beats of the loop, in ms. */
const T = {
  /** The pointer comes from below the card's right to its middle. */
  enter: 900,
  centered: 1700,
  /** It traces a figure eight across the card, once. */
  traced: 5900,
  /** It leaves the way it came, and the card settles flat. */
  left: 6600,
};
const CYCLE = 9200;

/** Minimum-jerk easing: how a hand moves a pointer, slow out of the start, fast in the middle, gentle landing. */
function ease(u: number) {
  const v = Math.min(1, Math.max(0, u));
  return v * v * v * (10 - 15 * v + 6 * v * v);
}

/** A move from `a` to `b` on a gentle curve to one side (`bend`, a share of the distance), at `u` of the way. */
function curve(a: Point, b: Point, u: number, bend: number): Point {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const control: Point = [a[0] + dx / 2 - dy * bend, a[1] + dy / 2 + dx * bend];
  const v = 1 - u;
  return [v * v * a[0] + 2 * v * u * control[0] + u * u * b[0], v * v * a[1] + 2 * v * u * control[1] + u * u * b[1]];
}

/** Where the pointer is at `t`: off the card, to its middle, a figure eight across it, and off again. */
function pointerAt(g: Geometry, t: number): Point {
  const rest: Point = [g.cx + g.hw * 1.12, g.cy + g.hh * 1.75];
  const middle: Point = [g.cx, g.cy];
  if (t < T.enter) return rest;
  if (t < T.centered) return curve(rest, middle, ease((t - T.enter) / (T.centered - T.enter)), 0.12);
  if (t < T.traced) {
    // A figure eight on its side: across to the right and down, back through the middle, out to the left and down;
    // eased at both ends, where it leaves and rejoins the middle at rest
    const angle = 2 * Math.PI * ease((t - T.centered) / (T.traced - T.centered));
    return [g.cx + g.hw * 0.84 * Math.sin(angle), g.cy - g.hh * 0.68 * Math.sin(2 * angle)];
  }
  if (t < T.left) return curve(middle, rest, ease((t - T.traced) / (T.left - T.traced)), -0.12);
  return rest;
}

/** Reduced motion: the pointer near the card's top right corner, the card turned toward it. */
const finalPointer = (g: Geometry): Point => [g.cx + g.hw * 0.62, g.cy - g.hh * 0.52];

/** A damped spring: where it is and how fast it's going. */
type Spring = { at: number; speed: number };

/** How hard a spring pulls (per s²), and how much it resists swinging (a damping ratio). */
type SpringConfig = { stiffness: number; damping: number };

/**
 * Moves a spring `ms` toward `target`. `stiffness` is how hard it pulls (per s²), `damping` how much it resists
 * swinging (a damping ratio: at 1 it arrives without overshooting). Small steps keep it stable at any frame rate.
 */
function step(spring: Spring, target: number, ms: number, { stiffness, damping }: SpringConfig) {
  const friction = 2 * damping * Math.sqrt(stiffness);
  for (let left = ms / 1000; left > 0; left -= 0.004) {
    const dt = Math.min(0.004, left);
    spring.speed += (stiffness * (target - spring.at) - friction * spring.speed) * dt;
    spring.at += spring.speed * dt;
  }
}

/** The card follows the pointer with a little weight, and comes forward and settles back without a wobble. */
const TILT = { stiffness: 150, damping: 0.9 };
const LIFT = { stiffness: 170, damping: 1 };

/**
 * Tilt card: a TV app's Up Next shelf, its middle card (Halflight, a show) focused, the neighbors cut off at the
 * edges, and Top Shows below. Under the pointer the card comes forward and turns in 3D, the side under the pointer
 * rising toward it, up to 12°; the photo and the title shift apart like layers at different depths, and a soft white
 * sheen follows the pointer. The loop: the pointer comes onto the card, traces a figure eight across it while the card
 * follows, and leaves, and the card settles flat. One clock moves the pointer; springs carry the card, and stop while
 * the tile is inspected or off screen.
 */
export function TiltCard() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const [scene, setScene] = useState<HTMLDivElement | null>(null);
  const [geometry, setGeometry] = useState<Geometry | null>(null);
  const stage = useRef<HTMLSpanElement>(null);
  const card = useRef<HTMLSpanElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const layer = useRef<HTMLSpanElement>(null);
  const sheen = useRef<HTMLSpanElement>(null);
  const caption = useRef<HTMLSpanElement>(null);
  const pointer = useRef<SVGSVGElement>(null);
  const clock = useRef(0);
  const state = useRef({ x: { at: 0, speed: 0 }, y: { at: 0, speed: 0 }, lift: { at: 0, speed: 0 } });

  // The card's place comes from the stylesheet, so it's read back whenever the tile changes size
  useLayoutEffect(() => {
    if (!scene) return;
    const observer = new ResizeObserver(() => {
      const element = stage.current;
      if (!element) return;
      const box = element.getBoundingClientRect();
      const origin = scene.getBoundingClientRect();
      const next: Geometry = {
        width: origin.width,
        height: origin.height,
        cx: box.left - origin.left + box.width / 2,
        cy: box.top - origin.top + box.height / 2,
        hw: box.width / 2,
        hh: box.height / 2,
      };
      setGeometry((current) =>
        current && (Object.keys(next) as (keyof Geometry)[]).every((key) => current[key] === next[key])
          ? current
          : next,
      );
    });
    observer.observe(scene);
    return () => observer.disconnect();
  }, [scene]);

  useLayoutEffect(() => {
    if (!geometry) return;
    const s = state.current;

    /** Where the pointer is on the card, from −1 to 1 across it, and whether it's on it at all. */
    const onCard = ([x, y]: Point) => {
      const [u, v] = [(x - geometry.cx) / geometry.hw, (y - geometry.cy) / geometry.hh];
      return {
        u: Math.max(-1, Math.min(1, u)),
        v: Math.max(-1, Math.min(1, v)),
        over: Math.abs(u) <= 1 && Math.abs(v) <= 1,
      };
    };

    const draw = ([px, py]: Point) => {
      // s.x and s.y are where the card leans, −1 to 1: the side under the pointer comes forward
      const [x, y, lift] = [s.x.at, s.y.at, s.lift.at];
      const width = geometry.hw * 2;
      card.current?.style.setProperty(
        'transform',
        `perspective(900px) rotateX(${y * MAX_TILT}deg) rotateY(${-x * MAX_TILT}deg) scale(${1 + (LIFTED - 1) * lift})`,
      );
      card.current?.style.setProperty('--lift', String(lift));
      photo.current?.style.setProperty(
        'transform',
        `translate(${x * PHOTO_SHIFT * width}px, ${y * PHOTO_SHIFT * width}px)`,
      );
      layer.current?.style.setProperty(
        'transform',
        `translate(${-x * TITLE_SHIFT * width}px, ${-y * TITLE_SHIFT * width}px)`,
      );
      sheen.current?.style.setProperty('left', `${50 + x * 50}%`);
      sheen.current?.style.setProperty('top', `${50 + y * 50}%`);
      sheen.current?.style.setProperty('opacity', String(lift));
      caption.current?.style.setProperty('transform', `translateY(${geometry.hh * (LIFTED - 1) * lift + 2 * lift}px)`);
      pointer.current?.style.setProperty('transform', `translate(${px}px, ${py}px)`);
    };

    if (final) {
      const p = finalPointer(geometry);
      const { u, v } = onCard(p);
      Object.assign(s, { x: { at: u, speed: 0 }, y: { at: v, speed: 0 }, lift: { at: 1, speed: 0 } });
      draw(p);
      return;
    }
    draw(pointerAt(geometry, clock.current));
    if (!playing) return;

    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      // A long gap (a hidden tab) resumes where it was instead of jumping ahead, and the first frame, which can be
      // stamped a moment before `last`, doesn't run the clock backwards
      const ms = Math.max(0, Math.min(now - last, 50));
      last = now;
      clock.current = (clock.current + ms) % CYCLE;
      const p = pointerAt(geometry, clock.current);
      const { u, v, over } = onCard(p);
      step(s.x, over ? u : 0, ms, TILT);
      step(s.y, over ? v : 0, ms, TILT);
      step(s.lift, over ? 1 : 0, ms, LIFT);
      draw(p);
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [geometry, playing, final]);

  return (
    <div ref={ref} className={styles.tile}>
      <div ref={setScene} className={styles.scene}>
        <span className={styles.shelfTitle}>Up Next</span>
        <span className={styles.row}>
          <span className={`${styles.neighbor} ${styles.before}`}>
            <img src={overclock} alt="" />
          </span>
          <span ref={stage} className={styles.stage}>
            <span ref={card} className={styles.card} data-inspect="tilt-card">
              <img ref={photo} className={styles.photo} src={halflight} alt="" />
              <span ref={layer} className={styles.layer} data-inspect="tilt-card-layer">
                <span className={styles.kicker}>New episode</span>
                <span className={styles.title}>Halflight</span>
              </span>
              <span ref={sheen} className={styles.sheen} data-inspect="tilt-card-highlight" />
            </span>
          </span>
          <span className={`${styles.neighbor} ${styles.after}`}>
            <img src={detours} alt="" />
          </span>
        </span>
        <span ref={caption} className={styles.caption}>
          <span className={styles.name}>Halflight</span>
          <span className={styles.meta}>Season 2 · Episode 4</span>
        </span>

        <span className={`${styles.shelfTitle} ${styles.second}`}>Top Shows</span>
        <span className={styles.shelf}>
          {[squallLine, beach, lakeLodge, overclock].map((src) => (
            <span key={src} className={styles.small}>
              <img src={src} alt="" />
            </span>
          ))}
        </span>

        <svg ref={pointer} className={styles.pointer} viewBox="0 0 14 20" aria-hidden="true">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
      </div>
    </div>
  );
}
