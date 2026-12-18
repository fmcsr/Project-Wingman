import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './ColorPicker.module.css';

/** A color as the picker holds it: hue in degrees, saturation and brightness from 0 to 1. */
type Hsv = { h: number; s: number; v: number };

const toHex = ({ h, s, v }: Hsv) => {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    const value = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `${channel(5)}${channel(3)}${channel(1)}`.toUpperCase();
};

const fromHex = (hex: string): Hsv => {
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  const h = range === 0 ? 0 : max === r ? ((g - b) / range) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { h: (h * 60 + 360) % 360, s: max === 0 ? 0 : range / max, v: max };
};

/** The colors saved in the file, under "On this page" */
const SAVED = ['1F2328', 'F4F4F2', 'E8590C', 'F2C94C', '2F9E44', '1C7ED6', 'AE3EC9', 'E64980'];
const PICKED = 4;

/** The card's fill as the loop goes: a soft blue, a deeper blue, the hue dragged to a raspberry, the saved green */
const START: Hsv = { h: 222, s: 0.56, v: 0.88 };
const DEEPER: Hsv = { h: 222, s: 0.84, v: 0.72 };
const RASPBERRY: Hsv = { h: 334, s: 0.84, v: 0.72 };
const GREEN = fromHex(SAVED[PICKED]);

/** Where the pointer is: on the canvas, the fill's swatch, the color area, the hue slider, a saved color, the × */
type Spot = 'rest' | 'swatch' | 'area' | 'hue' | 'saved' | 'close';

/**
 * One beat of the loop: where the pointer is and whether it's pressing, whether the picker is open, and how long the
 * beat lasts. `to` is the color at the beat's end: `drag` slides to it along the way, otherwise it's set at the start.
 * `picked` rings the saved color that was clicked; `dip` fades the scene out to start over.
 */
type Beat = {
  pointer: Spot;
  ms: number;
  press?: boolean;
  open?: boolean;
  to?: Hsv;
  drag?: boolean;
  picked?: boolean;
  dip?: boolean;
};

/**
 * The pointer clicks the fill's swatch and the picker opens. It drags the circle in the color area right and down,
 * to a deeper blue, then the hue slider's knob right, through violet to raspberry: the swatch, the card and the hex
 * code follow every step. It clicks the saved green, closes the picker with its × and moves off to show the card.
 */
const BEATS: Beat[] = [
  { pointer: 'rest', ms: 800, to: START },
  { pointer: 'swatch', ms: 600 },
  { pointer: 'swatch', ms: 120, press: true },
  { pointer: 'swatch', ms: 450, open: true },
  { pointer: 'area', ms: 600, open: true },
  { pointer: 'area', ms: 120, open: true, press: true },
  { pointer: 'area', ms: 1100, open: true, press: true, drag: true, to: DEEPER },
  { pointer: 'area', ms: 300, open: true },
  { pointer: 'hue', ms: 550, open: true },
  { pointer: 'hue', ms: 120, open: true, press: true },
  { pointer: 'hue', ms: 1000, open: true, press: true, drag: true, to: RASPBERRY },
  { pointer: 'hue', ms: 400, open: true },
  { pointer: 'saved', ms: 600, open: true },
  { pointer: 'saved', ms: 120, open: true, press: true, to: GREEN, picked: true },
  { pointer: 'saved', ms: 1200, open: true, picked: true },
  { pointer: 'close', ms: 500, open: true, picked: true },
  { pointer: 'close', ms: 120, open: true, picked: true, press: true },
  { pointer: 'rest', ms: 1000 },
  { pointer: 'rest', ms: 380, dip: true },
];

const LOOP_MS = BEATS.reduce((sum, beat) => sum + beat.ms, 0);

type Frame = { pointer: Spot; press: boolean; open: boolean; drag: boolean; picked: boolean; dip: boolean; color: Hsv };

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Where the loop is `t` ms in: the beat, and the color, mid-drag if a drag is under way. */
function frameAt(t: number): Frame {
  let color = START;
  let start = 0;
  for (const beat of BEATS) {
    const from = color;
    if (beat.to) color = beat.to;
    if (t < start + beat.ms) {
      const share = (t - start) / beat.ms;
      // Saturation and brightness ease differently, so the circle takes a curved path, as a hand would
      const now =
        beat.drag && beat.to
          ? {
              h: from.h + (beat.to.h - from.h) * easeInOut(share),
              s: from.s + (beat.to.s - from.s) * easeInOut(share),
              v: from.v + (beat.to.v - from.v) * easeOut(share),
            }
          : color;
      return {
        pointer: beat.pointer,
        press: !!beat.press,
        open: !!beat.open,
        drag: !!beat.drag,
        picked: !!beat.picked,
        dip: !!beat.dip,
        color: now,
      };
    }
    start += beat.ms;
  }
  return frameAt(0);
}

/** Reduced motion: the picker open on the raspberry, the pointer on the hue slider's knob. */
const FINAL: Frame = { pointer: 'hue', press: false, open: true, drag: false, picked: false, dip: false, color: RASPBERRY };

const same = (a: Frame, b: Frame) =>
  a.pointer === b.pointer &&
  a.press === b.press &&
  a.open === b.open &&
  a.drag === b.drag &&
  a.picked === b.picked &&
  a.dip === b.dip &&
  a.color.h === b.color.h &&
  a.color.s === b.color.s &&
  a.color.v === b.color.v;

/** Runs the loop while `playing` and holds wherever it is otherwise; it renders only when the frame changes. */
function useFrame(playing: boolean, final: boolean) {
  const [frame, setFrame] = useState(() => frameAt(0));
  const elapsed = useRef(0);

  useEffect(() => {
    if (!playing) return;
    const begin = performance.now() - elapsed.current;
    let id = requestAnimationFrame(function tick(now) {
      elapsed.current = (now - begin) % LOOP_MS;
      const next = frameAt(elapsed.current);
      setFrame((current) => (same(current, next) ? current : next));
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing]);

  return final ? FINAL : frame;
}

/** A node's box in the scene's own pixels: layout offsets, so the picker's opening scale doesn't throw it off. */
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
 * Measures where the pointer's targets are and hands them to the stylesheet, which places the pointer: on a point
 * for a swatch or the ×, and for the color area and the hue slider at the color's own place in them, so a drag moves
 * the pointer and the circle together. Measured again when the tile resizes; the transition switches on once the
 * first place is set, so the pointer doesn't fly in from the corner on load.
 */
function useTargets(scene: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const node = scene.current;
    if (!node) return;
    const place = () => {
      const set = (name: string, value: number) => node.style.setProperty(`--${name}`, `${Math.round(value * 10) / 10}px`);
      // The first target that's laid out: the canvas, and its resting spot, aren't shown on short tiles
      const find = (spot: string) =>
        [...node.querySelectorAll<HTMLElement>(`[data-spot="${spot}"]`)].find((target) => target.offsetParent);
      for (const spot of ['swatch', 'saved', 'close', 'rest']) {
        const target = find(spot);
        if (!target) continue;
        const { x, y, w, h } = box(target, node);
        set(`${spot}-x`, x + w / 2);
        set(`${spot}-y`, y + h / 2);
      }
      const area = find('area');
      if (area) {
        const { x, y, w, h } = box(area, node);
        set('area-x', x);
        set('area-y', y);
        set('area-w', w);
        set('area-h', h);
      }
      const hue = find('hue');
      if (hue) {
        const { x, y, w, h } = box(hue, node);
        set('hue-x', x);
        set('hue-y', y + h / 2);
        set('hue-w', w);
      }
    };
    place();
    // The color area and the hue slider too: when the panel moves beside the canvas, they change size in a later
    // layout than the scene
    const observer = new ResizeObserver(place);
    for (const target of [node, ...node.querySelectorAll('[data-spot="area"], [data-spot="hue"]')]) {
      observer.observe(target);
    }
    const frame = requestAnimationFrame(() => node.setAttribute('data-ready', ''));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [scene]);
}

const PLUS = 'M8 3.5v9M3.5 8h9';

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg className={className ?? styles.icon} viewBox="0 0 16 16" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** A section of the design panel under the fill: its name and a + to add one */
function Section({ title }: { title: string }) {
  return (
    <div className={styles.section}>
      <span className={styles.heading}>{title}</span>
      <Icon d={PLUS} />
    </div>
  );
}

/**
 * Color picker: a design tool's fill color (the library's design tool: a light gray canvas, a white panel, 11px type,
 * violet for the selection), with the selected card on the canvas and the panel's Fill row beside or under it. The
 * fill's swatch opens the picker under it: the color area for saturation and brightness, the eyedropper, the hue and
 * opacity sliders, the hex code and the colors saved in the file. The loop drags in the area and along the hue, with
 * the card and the code following, then picks a saved green.
 */
export function ColorPicker() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useFrame(playing, final);
  const scene = useRef<HTMLDivElement>(null);
  useTargets(scene);
  const { color } = frame;
  const hex = toHex(color);
  const style = {
    '--h': color.h,
    '--s': color.s,
    '--v': color.v,
    '--color': `#${hex}`,
    '--pure': `hsl(${color.h} 100% 50%)`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={style}
      data-pointer={frame.pointer}
      data-press={frame.press || undefined}
      data-open={frame.open || undefined}
      data-drag={frame.drag || undefined}
      data-dip={frame.dip || undefined}
    >
      <div ref={scene} className={styles.scene}>
        <div className={styles.canvas}>
          <span className={styles.card}>
            <span className={styles.frameName}>Card</span>
            {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
              <span key={corner} className={styles.handle} data-corner={corner} />
            ))}
          </span>
          <span className={styles.rest} data-spot="rest" />
        </div>

        <div className={styles.panel}>
          <div className={styles.fill}>
            <div className={styles.fillHead}>
              <span className={styles.heading}>Fill</span>
              <Icon d="M3.5 3.5h3v3h-3zM9.5 3.5h3v3h-3zM3.5 9.5h3v3h-3zM9.5 9.5h3v3h-3z" />
              <Icon d={PLUS} />
            </div>
            <div className={styles.fillRow}>
              <span className={styles.fillField}>
                <span className={styles.swatch} data-spot="swatch" data-inspect="color-picker-swatch" />
                <span className={styles.fillHex}>{hex}</span>
                <span className={styles.fillAlpha}>100 %</span>
              </span>
              <Icon d="M1.75 8s2.25-4.25 6.25-4.25S14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8zM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
              <Icon d="M3.5 8h9" />
            </div>
          </div>
          <Section title="Stroke" />
          <Section title="Effects" />
          <Section title="Export" />
          {/* Where the pointer waits when there's no room for the canvas */}
          <span className={styles.restPanel} data-spot="rest" />

          {/* The picker, open under the fill row */}
          <div className={styles.picker} data-inspect="color-picker">
            <div className={styles.pickerHead}>
              <span className={styles.tab} data-current>
                Custom
              </span>
              <span className={styles.tab}>Libraries</span>
              <span className={styles.close} data-spot="close">
                <Icon d="m4.5 4.5 7 7m0-7-7 7" />
              </span>
            </div>
            <div className={styles.area} data-spot="area" data-inspect="color-picker-area">
              <span className={styles.areaHandle} data-inspect="color-picker-handle" />
            </div>
            <div className={styles.controls}>
              <span className={styles.eyedropper} data-inspect="color-picker-eyedropper">
                <Icon d="M9.5 3.5 12.5 6.5M10.75 2.25a1.77 1.77 0 0 1 2.5 2.5L11.5 6.5l-2-2zM9.75 5.25 4 11l-.75 1.75L5 12l5.75-5.75" />
              </span>
              <span className={styles.sliders}>
                <span className={styles.hue} data-spot="hue" data-inspect="color-picker-hue">
                  <span className={styles.knob} />
                </span>
                <span className={styles.alpha} data-inspect="color-picker-alpha">
                  <span className={styles.knob} />
                </span>
              </span>
            </div>
            <div className={styles.values}>
              <span className={styles.mode}>
                Hex
                <Icon d="m5 6.5 3 3 3-3" />
              </span>
              <span className={styles.hexField} data-inspect="color-picker-hex">
                <span className={styles.hexValue}>{hex}</span>
                <span className={styles.alphaValue}>100 %</span>
              </span>
            </div>
            <div className={styles.saved} data-inspect="color-picker-saved">
              <span className={styles.savedHead}>
                On this page
                <Icon d="m5 6.5 3 3 3-3" />
              </span>
              <span className={styles.chips}>
                {SAVED.map((saved, index) => (
                  <span
                    key={saved}
                    className={styles.chip}
                    style={{ background: `#${saved}` }}
                    data-picked={(frame.picked && index === PICKED) || undefined}
                    data-spot={index === PICKED ? 'saved' : undefined}
                  />
                ))}
              </span>
            </div>
          </div>
        </div>

        <svg className={styles.pointer} viewBox="0 0 14 20" aria-hidden="true">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
      </div>
    </div>
  );
}
