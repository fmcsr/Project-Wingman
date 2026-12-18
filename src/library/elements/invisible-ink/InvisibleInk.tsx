import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { useTheme } from '../../../theme';
import styles from './InvisibleInk.module.css';

/** The loop, in ms: the ink at rest, the swipe across, the text clear for a moment, the ink back, a rest. */
const CYCLE = 7200;
const SWIPE_START = 1700;
const SWIPE_MS = 1000;
/** How long the text stays clear after the finger has passed, and how long the ink takes to fill back in. */
const HOLD = 1200;
const RETURN = 1000;
/** Reduced motion: partway through the swipe, the text clear behind the finger and still inked ahead of it. */
const FINAL = SWIPE_START + SWIPE_MS * 0.45;
/** Points along the swipe where the ink is cleared, evenly spaced in time. */
const SAMPLES = 48;

type Speck = { x: number; y: number; vx: number; vy: number; size: number; alpha: number; phase: number; rate: number };

/** One line of the hidden text, in the canvas's px: the specks gather over it, so the ink takes the text's shape. */
type Line = { x: number; y: number; width: number; height: number };

/**
 * About one speck per 4px² of each line's middle band, where the letters are, placed and set moving from a fixed seed,
 * so the ink looks the same every time. Each one keeps to its line.
 */
function makeSpecks(lines: Line[]): (Speck & { line: Line })[] {
  let seed = 41;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return lines.flatMap((line) => {
    const band = { ...line, y: line.y + 3, height: Math.max(1, line.height - 6) };
    return Array.from({ length: Math.round((band.width * band.height) / 4) }, () => {
      const angle = random() * 2 * Math.PI;
      const speed = 2 + random() * 6;
      return {
        line: band,
        x: random() * band.width,
        y: random() * band.height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 0.9 + random() * 0.5,
        alpha: 0.3 + random() * 0.7,
        phase: random() * Math.PI,
        rate: 0.0015 + random() * 0.003,
      };
    });
  });
}

/** A hand's ease: slow off the mark, quick across the middle, slow to a stop. */
function ease(u: number) {
  const v = Math.min(1, Math.max(0, u));
  return v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2;
}

/** The finger's path across the text, at `u` of the swipe: a little past each end, with a gentle wave. */
function pathAt(u: number, width: number, height: number): [number, number] {
  return [-8 + (width + 16) * ease(u), height / 2 + height * 0.12 * Math.sin(2 * Math.PI * u)];
}

/** How clear the ink is where the finger passed `age` ms ago: fully for a while, then filling back in. */
function clearness(age: number) {
  if (age < 0) return 0;
  if (age < HOLD) return 1;
  return Math.max(0, 1 - (age - HOLD) / RETURN);
}

const mod = (value: number, size: number) => ((value % size) + size) % size;

/**
 * Invisible ink: a short chat in the Messages style, where the friend's reply is a spoiler sent with invisible ink. The
 * text sits under a cloud of drifting specks in its own color; a finger swipes across, the text shows where it
 * passes, and the specks drift back over it a moment later. One canvas draws the ink; one clock drives it all and
 * stops while the tile is inspected or off screen.
 */
export function InvisibleInk() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const theme = useTheme();
  const bubble = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const finger = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ width: number; height: number; lines: Line[] } | null>(null);
  /** Where the loop is, and how long the ink has been moving in all; both stand still while the demo is held. */
  const clock = useRef(0);
  const elapsed = useRef(0);

  // The canvas covers the text, so it takes the text's size and its lines, which change as the tile does
  useLayoutEffect(() => {
    const element = canvas.current;
    const words = text.current?.firstChild;
    if (!element || !words) return;
    const observer = new ResizeObserver(() => {
      const box = element.getBoundingClientRect();
      // Client rects are in screen px; a scaled picture (a thumbnail) is measured back in the canvas's own px
      const scale = box.width ? element.clientWidth / box.width : 1;
      const range = document.createRange();
      range.selectNodeContents(words);
      const lines = [...range.getClientRects()].map((rect) => ({
        x: (rect.left - box.left) * scale,
        y: (rect.top - box.top) * scale,
        width: rect.width * scale,
        height: rect.height * scale,
      }));
      const [width, height] = [element.clientWidth, element.clientHeight];
      setSize((current) =>
        current?.width === width && current.height === height && current.lines.length === lines.length
          ? current
          : { width, height, lines },
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const specks = useMemo(() => (size ? makeSpecks(size.lines) : []), [size]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context || !size || !bubble.current) return;
    const { width, height } = size;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    element.width = Math.round(width * ratio);
    element.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    // The bubble's own colors, so the ink follows the stylesheet and the theme
    const style = getComputedStyle(bubble.current);
    const [paper, ink] = [style.backgroundColor, style.color];
    const radius = height / 2 + 10;

    const draw = (at: number, moved: number) => {
      context.globalCompositeOperation = 'source-over';
      context.globalAlpha = 1;
      context.fillStyle = paper;
      context.fillRect(0, 0, width, height);

      context.fillStyle = ink;
      for (const { line, ...speck } of specks) {
        context.globalAlpha = speck.alpha * (0.35 + 0.65 * Math.sin(speck.phase + moved * speck.rate) ** 2);
        const x = line.x + mod(speck.x + (speck.vx * moved) / 1000, line.width);
        const y = line.y + mod(speck.y + (speck.vy * moved) / 1000, line.height);
        context.fillRect(x, y, speck.size, speck.size);
      }

      // Where the finger has passed, the ink is wiped away with a soft edge, and the text under it shows
      context.globalCompositeOperation = 'destination-out';
      for (let sample = 0; sample <= SAMPLES; sample++) {
        const passed = SWIPE_START + (sample / SAMPLES) * SWIPE_MS;
        const clear = clearness(at - passed);
        if (clear <= 0) continue;
        const [x, y] = pathAt(sample / SAMPLES, width, height);
        const wipe = context.createRadialGradient(x, y, 0, x, y, radius);
        wipe.addColorStop(0, `rgb(0 0 0 / ${clear})`);
        wipe.addColorStop(0.55, `rgb(0 0 0 / ${clear})`);
        wipe.addColorStop(1, 'rgb(0 0 0 / 0)');
        context.globalAlpha = 1;
        context.fillStyle = wipe;
        context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      context.globalCompositeOperation = 'source-over';

      // The finger: down just before the swipe, lifted just after it
      const touch = finger.current;
      if (touch) {
        const [x, y] = pathAt((at - SWIPE_START) / SWIPE_MS, width, height);
        const shown = Math.min(1, (at - SWIPE_START + 150) / 120, (SWIPE_START + SWIPE_MS + 200 - at) / 200);
        touch.style.translate = `${x}px ${y}px`;
        touch.style.opacity = String(Math.max(0, shown));
      }
    };

    if (final) {
      draw(FINAL, 0);
      return;
    }
    draw(clock.current, elapsed.current);
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const step = Math.min(now - last, 100);
      last = now;
      clock.current = (clock.current + step) % CYCLE;
      elapsed.current += step;
      draw(clock.current, elapsed.current);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [size, specks, playing, final, theme]);

  return (
    <div ref={ref} className={styles.tile}>
      <div className={styles.thread}>
        <span className={styles.stamp}>
          <b>Today</b> 9:41 AM
        </span>
        <span className={`${styles.bubble} ${styles.sent}`}>No spoilers, I’m one episode behind</span>
        <span ref={bubble} className={`${styles.bubble} ${styles.received}`} data-inspect="invisible-ink">
          <span ref={text} className={styles.inked}>
            Fine. The lighthouse keeper was her brother all along.
            <canvas ref={canvas} className={styles.ink} data-inspect="invisible-ink-specks" aria-hidden="true" />
            <span ref={finger} className={styles.finger} />
          </span>
        </span>
        <span className={styles.effect} data-inspect="invisible-ink-label">
          Sent with Invisible Ink
        </span>
      </div>
    </div>
  );
}
