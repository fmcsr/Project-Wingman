import { useLayoutEffect, useRef, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import erik from '../photos/erik.webp';
import styles from './MagneticButton.module.css';

type Point = readonly [x: number, y: number];

/** The scene's size, and where the button sits at rest: its middle and its radius. */
type Geometry = { width: number; height: number; cx: number; cy: number; r: number };

/** How far past its edge the button starts to pull, in px. */
const REACH = 56;
/** The button moves this share of the pointer's offset from its middle; the label this much more on top. */
const STRENGTH = 0.4;
const LABEL_EXTRA = 0.2;
/** Pressed, the button shrinks to this. */
const PRESSED = 0.92;

/** The beats of the loop, in ms. */
const T = {
  /** The pointer comes within reach and stops short of the button, which leans toward it. */
  approach: 700,
  near: 1600,
  /** It moves onto the button and once round its middle, the button following it round. */
  enter: 2100,
  circle: 2450,
  circled: 5050,
  /** It settles off-center and clicks. */
  settle: 5400,
  press: 5500,
  release: 5660,
  /** It leaves quickly, and the button springs back. */
  leave: 6300,
  gone: 6750,
};
const CYCLE = 8600;

/** Minimum-jerk easing: how a hand moves a pointer, slow out of the start, fast in the middle, gentle landing. */
function ease(u: number) {
  const v = Math.min(1, Math.max(0, u));
  return v * v * v * (10 - 15 * v + 6 * v * v);
}

function smoothstep(u: number) {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
}

/** A move from `a` to `b` on a gentle curve to one side (`bend`, a share of the distance), at `u` of the way. */
function curve(a: Point, b: Point, u: number, bend: number): Point {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const control: Point = [a[0] + dx / 2 - dy * bend, a[1] + dy / 2 + dx * bend];
  const v = 1 - u;
  return [v * v * a[0] + 2 * v * u * control[0] + u * u * b[0], v * v * a[1] + 2 * v * u * control[1] + u * u * b[1]];
}

/** A point at `distance` from the button's middle, `degrees` clockwise from the right. */
function around({ cx, cy }: Geometry, distance: number, degrees: number): Point {
  const angle = (degrees * Math.PI) / 180;
  return [cx + distance * Math.cos(angle), cy + distance * Math.sin(angle)];
}

/**
 * Where the pointer is at `t`: resting below the button's left, coming within reach of it, then onto it and once
 * round its middle, to a click just below the label, and quickly away again.
 */
function pointerAt(g: Geometry, t: number): Point {
  const rest: Point = [g.cx - g.r * 2.6, g.height * 0.9];
  const near = around(g, g.r + 26, 150);
  const ring = g.r * 0.62;
  // Below the label, so the hand doesn't cover it
  const press = around(g, g.r * 0.5, 65);
  if (t < T.approach) return rest;
  if (t < T.near) return curve(rest, near, ease((t - T.approach) / (T.near - T.approach)), 0.14);
  if (t < T.enter) return near;
  if (t < T.circle) return curve(near, around(g, ring, 150), ease((t - T.enter) / (T.circle - T.enter)), 0);
  if (t < T.circled) {
    // Once round, clockwise, easing into and out of the turn
    const u = (1 - Math.cos(Math.PI * Math.min(1, (t - T.circle) / (T.circled - T.circle)))) / 2;
    return around(g, ring, 150 + 360 * u);
  }
  if (t < T.settle) return curve(around(g, ring, 510), press, ease((t - T.circled) / (T.settle - T.circled)), 0.1);
  if (t < T.leave) return press;
  if (t < T.gone) return curve(press, rest, ease((t - T.leave) / (T.gone - T.leave)), -0.18);
  return rest;
}

/** Reduced motion: the pointer on the button's lower right, the button leaning toward it and its label further. */
const finalPointer = (g: Geometry) => around(g, g.r * 0.7, 60);

/**
 * How strongly the button pulls toward a pointer at `distance` from its middle: fully on the button, fading out over
 * REACH px past its edge, so it starts to lean before the pointer arrives and never jumps.
 */
function pullAt(g: Geometry, distance: number) {
  return smoothstep((g.r + REACH - distance) / REACH);
}

/** Where the button and its label are headed for a pointer at `p`: shares of its offset from the middle. */
function targets(g: Geometry, [x, y]: Point) {
  const [dx, dy] = [x - g.cx, y - g.cy];
  const pull = pullAt(g, Math.hypot(dx, dy));
  return {
    pull,
    button: [dx * STRENGTH * pull, dy * STRENGTH * pull] as Point,
    label: [dx * LABEL_EXTRA * pull, dy * LABEL_EXTRA * pull] as Point,
  };
}

/** A damped spring: where it is and how fast it's going. */
type Spring = { at: number; speed: number };

/** How hard a spring pulls (per s²), and how much it resists swinging (a damping ratio). */
type SpringConfig = { stiffness: number; damping: number };

/**
 * Moves a spring `ms` toward `target`. `stiffness` is how hard it pulls (per s²), `damping` how much it resists
 * swinging (a damping ratio: under 1 it overshoots and wobbles). Small steps keep it stable at any frame rate.
 */
function step(spring: Spring, target: number, ms: number, { stiffness, damping }: SpringConfig) {
  const friction = 2 * damping * Math.sqrt(stiffness);
  for (let left = ms / 1000; left > 0; left -= 0.004) {
    const dt = Math.min(0.004, left);
    spring.speed += (stiffness * (target - spring.at) - friction * spring.speed) * dt;
    spring.at += spring.speed * dt;
  }
}

/**
 * While the pointer is within reach the button follows it closely, a quick spring that barely overshoots, and the
 * label a touch behind it, so the two read as layers. Out of reach, both spring back with a few elastic wobbles.
 */
const FOLLOW = { stiffness: 260, damping: 0.72 };
const LABEL_FOLLOW = { stiffness: 190, damping: 0.62 };
const SPRING_BACK = { stiffness: 190, damping: 0.3 };
const PRESS = { stiffness: 700, damping: 0.5 };

/** The hover fill: it rises over the button when the pointer comes onto it, and leaves through the top after. */
const FILL_MS = 450;

/**
 * Magnetic button: the contact footer of a design studio's site, a big round Get in touch button on the rule under the
 * heading, with the email and phone as outlined pills. A pointer within reach pulls the button toward it, and its
 * label further, so the two separate like layers; on the button, an accent fill rises from below. The loop: the
 * pointer comes near (the button leans out to meet it), circles the button's middle (the button follows it round),
 * clicks it and leaves, and the button springs back with an elastic wobble. One clock moves the pointer; springs
 * carry the button and the label, and stop while the tile is inspected or off screen.
 */
export function MagneticButton() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const [scene, setScene] = useState<HTMLDivElement | null>(null);
  const [geometry, setGeometry] = useState<Geometry | null>(null);
  const button = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const pointer = useRef<HTMLSpanElement>(null);
  const clock = useRef(0);
  const state = useRef({
    x: { at: 0, speed: 0 },
    y: { at: 0, speed: 0 },
    labelX: { at: 0, speed: 0 },
    labelY: { at: 0, speed: 0 },
    scale: { at: 1, speed: 0 },
    /** The fill's way: 0 below the button, 1 covering it, 2 gone through the top. */
    fill: 0,
    over: false,
  });

  // The button's place comes from the stylesheet, so it's read back whenever the tile changes size
  useLayoutEffect(() => {
    if (!scene) return;
    const observer = new ResizeObserver(() => {
      const element = button.current;
      if (!element) return;
      const r = element.offsetWidth / 2;
      const next = {
        width: scene.clientWidth,
        height: scene.clientHeight,
        cx: element.offsetLeft + r,
        cy: element.offsetTop + r,
        r,
      };
      setGeometry((current) =>
        current && Object.entries(next).every(([key, value]) => current[key as keyof Geometry] === value)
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

    const draw = ([px, py]: Point, pressed: boolean) => {
      button.current?.style.setProperty('transform', `translate(${s.x.at}px, ${s.y.at}px) scale(${s.scale.at})`);
      label.current?.style.setProperty('transform', `translate(${s.labelX.at}px, ${s.labelY.at}px)`);
      // The fill is a circle half again as wide as the button: below it, then over it, then above it, slowing as it
      // arrives and speeding up as it goes
      const d = 2 * geometry.r;
      const top =
        s.fill <= 1 ? d - 1.25 * d * (1 - (1 - s.fill) ** 3) : -0.25 * d - 1.25 * d * (s.fill - 1) ** 2;
      fill.current?.style.setProperty('transform', `translateY(${top}px)`);
      pointer.current?.style.setProperty('transform', `translate(${px}px, ${py}px)`);
      pointer.current?.toggleAttribute('data-hand', s.over);
      pointer.current?.toggleAttribute('data-pressed', pressed);
      button.current?.toggleAttribute('data-over', s.over);
    };

    if (final) {
      const p = finalPointer(geometry);
      const { button: to, label: labelTo } = targets(geometry, p);
      Object.assign(s, {
        x: { at: to[0], speed: 0 },
        y: { at: to[1], speed: 0 },
        labelX: { at: labelTo[0], speed: 0 },
        labelY: { at: labelTo[1], speed: 0 },
        scale: { at: 1, speed: 0 },
        fill: 1,
        over: true,
      });
      draw(p, false);
      return;
    }
    draw(pointerAt(geometry, clock.current), false);
    if (!playing) return;

    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      // A long gap (a hidden tab) resumes where it was instead of jumping ahead, and the first frame, which can be
      // stamped a moment before `last`, doesn't run the clock backwards
      const ms = Math.max(0, Math.min(now - last, 50));
      last = now;
      clock.current = (clock.current + ms) % CYCLE;
      const t = clock.current;
      const pressed = t >= T.press && t < T.release;
      const p = pointerAt(geometry, t);
      const { pull, button: to, label: labelTo } = targets(geometry, p);
      step(s.x, to[0], ms, pull > 0 ? FOLLOW : SPRING_BACK);
      step(s.y, to[1], ms, pull > 0 ? FOLLOW : SPRING_BACK);
      step(s.labelX, labelTo[0], ms, pull > 0 ? LABEL_FOLLOW : SPRING_BACK);
      step(s.labelY, labelTo[1], ms, pull > 0 ? LABEL_FOLLOW : SPRING_BACK);
      step(s.scale, pressed ? PRESSED : 1, ms, PRESS);

      // On the button: measured against where the button is now, as the browser's own hover is
      s.over = Math.hypot(p[0] - geometry.cx - s.x.at, p[1] - geometry.cy - s.y.at) < geometry.r * s.scale.at;
      if (s.over) s.fill = s.fill >= 2 ? ms / FILL_MS : Math.min(1, s.fill + ms / FILL_MS);
      else if (s.fill > 0) s.fill = s.fill + ms / FILL_MS >= 2 ? 0 : s.fill + ms / FILL_MS;
      draw(p, pressed);
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [geometry, playing, final]);

  return (
    <div ref={ref} className={styles.tile}>
      <div ref={setScene} className={styles.scene}>
        <h3 className={styles.heading}>
          <span className={styles.lead}>
            <img className={styles.avatar} src={erik} alt="" />
            Have an idea?
          </span>
          <span>Let&rsquo;s talk.</span>
        </h3>
        <span className={styles.rule} />

        <span ref={button} className={styles.button} data-inspect="magnetic-button">
          <span ref={fill} className={styles.fill} />
          <span ref={label} className={styles.label} data-inspect="magnetic-button-label">
            Get in touch
          </span>
        </span>

        <span className={styles.pills}>
          <span className={styles.pill} data-inspect="magnetic-button-pill">
            hello@northfold.studio
          </span>
          <span className={`${styles.pill} ${styles.phone}`} data-inspect="magnetic-button-pill">
            +31 20 555 0142
          </span>
        </span>

        <span ref={pointer} className={styles.pointer}>
          <svg className={styles.arrow} viewBox="0 0 14 20">
            <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
          </svg>
          <svg className={styles.hand} viewBox="0 0 24 24">
            <path d="M8.5 3.5a1.5 1.5 0 0 1 3 0V10a1.5 1.5 0 0 1 3 0v.5a1.5 1.5 0 0 1 3 0v.8a1.25 1.25 0 0 1 2.5 0V16a6 6 0 0 1-6 6h-1.6a5 5 0 0 1-4.1-2.1l-3.7-4.5a1.6 1.6 0 0 1 2.4-2.1l1.5 1.3z" />
            <path d="M11.5 10v3.2M14.5 10.5v2.7M17.5 11.3v2.2" />
          </svg>
        </span>
      </div>
    </div>
  );
}
