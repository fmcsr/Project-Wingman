import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import hills from '../photos/hills.webp';
import styles from './MagnifyingDock.module.css';

type ItemId = 'files' | 'conduit' | 'relay' | 'tempo' | 'cadence' | 'folio' | 'glyph' | 'stream' | 'trash';
type Item = { id: ItemId; name: string; running?: boolean };

/** The dock's apps, left to right: the library's own products, with a file manager first. Trash follows them. */
const APPS: Item[] = [
  { id: 'files', name: 'Files', running: true },
  { id: 'conduit', name: 'Conduit' },
  { id: 'relay', name: 'Relay', running: true },
  { id: 'tempo', name: 'Tempo' },
  { id: 'cadence', name: 'Cadence' },
  { id: 'folio', name: 'Folio' },
  { id: 'glyph', name: 'Glyph' },
  { id: 'stream', name: 'Stream' },
];
const TRASH: Item = { id: 'trash', name: 'Trash' };

/** On narrower tiles these leave the dock first, in this order, so it still fits once magnified. */
const DROPPED_FIRST: ItemId[] = ['glyph', 'stream', 'folio'];

/** The app the pointer clicks: it bounces while it launches and gets its running dot. */
const TARGET: ItemId = 'tempo';

/** The size of the icon right under the pointer, against its size at rest. */
const MAGNIFY = 1.8;
/** How far the magnification reaches, in icons from the pointer; it falls off as cos² of the distance. */
const REACH = 3;
/** The shelf's distance from the bottom of the screen. */
const DOCK_BOTTOM = 5;

/** The dock's measurements for a tile, and where each icon sits at rest. */
type Layout = {
  width: number;
  height: number;
  /** An icon's size at rest, and right under the pointer. */
  base: number;
  max: number;
  gap: number;
  /** The shelf's padding around the icons. */
  pad: number;
  /** The extra room the separator before Trash takes. */
  sep: number;
  items: Item[];
  /** Each icon's left edge at rest, in px from the tile's left. */
  rest: number[];
};

/**
 * Icons grow with the tile (32–42px), and as many apps show as fit once magnified with 6px to spare on each side.
 * Magnifying adds about REACH × (MAGNIFY − 1) icons' width wherever the pointer is, as cos² falls off evenly.
 */
function layoutFor(width: number, height: number): Layout {
  const base = Math.min(42, Math.max(32, width * 0.074));
  const gap = base * 0.16;
  const pad = base * 0.16;
  const sep = base * 0.3;
  const extra = REACH * (MAGNIFY - 1) * base;
  const fit = Math.floor((width - 12 - 2 * pad - sep - extra + gap) / (base + gap));
  const drop = Math.max(0, Math.min(DROPPED_FIRST.length, APPS.length + 1 - fit));
  const items = [...APPS.filter((app) => !DROPPED_FIRST.slice(0, drop).includes(app.id)), TRASH];
  const span = items.length * base + (items.length - 1) * gap + sep;
  const start = (width - span) / 2;
  const rest = items.map((_, index) => start + index * (base + gap) + (index === items.length - 1 ? sep : 0));
  return { width, height, base, max: base * MAGNIFY, gap, pad, sep, items, rest };
}

type Point = readonly [x: number, y: number];

/** The beats of the loop, in ms. */
const T = {
  /** The pointer sets off from the desktop, comes down to the dock's left end and glides along it to the right. */
  setOff: 900,
  glided: 3300,
  /** It comes back to Tempo and rests on it, then presses and lets go. */
  onTarget: 4300,
  press: 4700,
  release: 4850,
  /** Two hops later the app has launched: the menu bar shows its name. */
  launched: 5700,
  /** The pointer leaves for the desktop and the dock settles. */
  leave: 6400,
  away: 7300,
  /** Out of sight of the story, the app quits, so the next round launches it again. */
  quit: 9300,
};
const CYCLE = 10000;

/** Reduced motion: the pointer resting on Tempo, the dock magnified around it, its name above it. */
const FINAL = 4600;

/** The launch bounce: two hops, the second a little lower, each a ball's arc (quick off the shelf, slow at the top). */
const HOPS = [
  { ms: 440, height: 0.46 },
  { ms: 400, height: 0.36 },
];

/** Minimum-jerk easing: how a hand moves a pointer, slow out of the start, fast in the middle, gentle landing. */
function ease(u: number) {
  const v = Math.min(1, Math.max(0, u));
  return v * v * v * (10 - 15 * v + 6 * v * v);
}

/** Progress along a long glide: it speeds up over the first quarter, keeps its pace, and slows over the last 30%. */
function cruise(u: number, speedUp = 0.25, slowDown = 0.3) {
  const v = Math.min(1, Math.max(0, u));
  const pace = 1 / (1 - speedUp / 2 - slowDown / 2);
  if (v < speedUp) return (pace * v * v) / (2 * speedUp);
  if (v < 1 - slowDown) return pace * (speedUp / 2 + v - speedUp);
  return 1 - (pace * (1 - v) ** 2) / (2 * slowDown);
}

function smoothstep(u: number) {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
}

/** A cubic Bézier curve at `u`. */
function cubic(a: Point, b: Point, c: Point, d: Point, u: number): Point {
  const v = 1 - u;
  return [
    v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0],
    v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1],
  ];
}

/** A move from `a` to `b` on a gentle curve to one side (`bend`, a share of the distance), at `u` of the way. */
function curve(a: Point, b: Point, u: number, bend: number): Point {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const control: Point = [a[0] + dx / 2 - dy * bend, a[1] + dy / 2 + dx * bend];
  const v = 1 - u;
  return [v * v * a[0] + 2 * v * u * control[0] + u * u * b[0], v * v * a[1] + 2 * v * u * control[1] + u * u * b[1]];
}

/** The middle of an icon at rest; between two icons for a fractional slot. */
function slotX(layout: Layout, slot: number) {
  const last = layout.items.length - 1;
  const at = Math.min(last, Math.max(0, slot));
  const index = Math.min(last - 1, Math.floor(at));
  const center = (i: number) => layout.rest[i] + layout.base / 2;
  return center(index) + (at - index) * (center(index + 1) - center(index));
}

/** Where the pointer is at `t`: on the desktop, gliding along the dock, on Tempo, and back. */
function pointerAt(layout: Layout, t: number): Point {
  const { width, height, base, pad } = layout;
  // A little below the middle of an icon at rest, where a hand rests on the dock
  const shelfY = height - DOCK_BOTTOM - pad - base * 0.4;
  const desktop: Point = [width * 0.22, height * 0.34];
  const end: Point = [slotX(layout, layout.items.length - 1.45), shelfY];
  const target: Point = [slotX(layout, layout.items.findIndex((item) => item.id === TARGET)) + 2, shelfY + 2];

  if (t < T.setOff) return desktop;
  if (t < T.glided) {
    const u = cruise((t - T.setOff) / (T.glided - T.setOff));
    return cubic(desktop, [slotX(layout, 0), shelfY - base], [slotX(layout, 1.4), shelfY + 3], end, u);
  }
  if (t < T.onTarget) return curve(end, target, ease((t - T.glided) / (T.onTarget - T.glided)), 0.08);
  if (t < T.leave) return target;
  if (t < T.away) return curve(target, desktop, ease((t - T.leave) / (T.away - T.leave)), -0.2);
  return desktop;
}

/** Whether a point is over the dock: its shelf at rest, and a little room around it. */
function overDock(layout: Layout, [x, y]: Point) {
  const top = layout.height - DOCK_BOTTOM - layout.base - 2 * layout.pad - 4;
  const left = layout.rest[0] - layout.pad - 4;
  const right = layout.rest[layout.rest.length - 1] + layout.base + layout.pad + 4;
  return y >= top && x >= left && x <= right;
}

/** When the pointer comes onto the dock and when it leaves, found along its path. */
function dockTimes(layout: Layout) {
  let enter = T.glided;
  let leave = T.away;
  for (let t = T.setOff; t <= T.glided; t += 10) {
    if (overDock(layout, pointerAt(layout, t))) {
      enter = t;
      break;
    }
  }
  for (let t = T.leave; t <= T.away; t += 10) {
    if (!overDock(layout, pointerAt(layout, t))) {
      leave = t;
      break;
    }
  }
  return { enter, leave };
}

/** How magnified the dock is at `t`: it eases in as the pointer comes onto it and out after it leaves. */
function magnificationAt(t: number, { enter, leave }: { enter: number; leave: number }) {
  if (t < enter) return 0;
  if (t < leave) return smoothstep((t - enter) / 180);
  return 1 - smoothstep((t - leave) / 240);
}

/** How high the clicked icon is off the shelf at `t`, as a share of its size. */
function bounceAt(t: number) {
  let start = T.release;
  for (const hop of HOPS) {
    if (t >= start && t < start + hop.ms) {
      const u = (t - start) / hop.ms;
      return 4 * u * (1 - u) * hop.height;
    }
    start += hop.ms;
  }
  return 0;
}

/** Each icon's size and middle, the shelf's edges and the separator's place, for the pointer at `x`. */
function magnify(layout: Layout, x: number, amount: number) {
  const { base, gap, sep, rest, items, width } = layout;
  const last = items.length - 1;
  // Each icon grows with how close the pointer is to it at rest, in icons: cos² over REACH icons on each side
  const sizes = rest.map((left) => {
    const distance = Math.abs(x - (left + base / 2)) / (base + gap);
    const weight = distance < REACH ? Math.cos(((distance / REACH) * Math.PI) / 2) ** 2 : 0;
    return base * (1 + (MAGNIFY - 1) * amount * weight);
  });
  const lefts: number[] = [];
  let edge = rest[0];
  for (const [index, size] of sizes.entries()) {
    if (index === last) edge += sep;
    lefts.push(edge);
    edge += size + gap;
  }
  // The spot under the pointer stays under it: find where that spot of the resting dock lands once magnified, and
  // move the whole dock so it's back under the pointer. The dock grows outward on both sides of the pointer.
  let mapped = x;
  if (x <= rest[0]) mapped = lefts[0] - (rest[0] - x);
  else if (x >= rest[last] + base) mapped = lefts[last] + sizes[last] + (x - rest[last] - base);
  else {
    for (let index = 0; index <= last; index++) {
      if (x <= rest[index] + base) {
        mapped =
          x >= rest[index]
            ? lefts[index] + ((x - rest[index]) / base) * sizes[index]
            : lefts[index] - (rest[index] - x);
        break;
      }
    }
  }
  let shift = x - mapped;
  // Kept on screen, as the real dock stays: near an edge it gives up a little of the anchoring instead
  const shelfLeft = lefts[0] - layout.pad + shift;
  const shelfRight = lefts[last] + sizes[last] + layout.pad + shift;
  if (shelfLeft < 6) shift += 6 - shelfLeft;
  else if (shelfRight > width - 6) shift -= shelfRight - (width - 6);
  return {
    sizes,
    centers: lefts.map((left, index) => left + sizes[index] / 2 + shift),
    shelf: { left: lefts[0] - layout.pad + shift, right: lefts[last] + sizes[last] + layout.pad + shift },
    separator: lefts[last] - sep / 2 - gap / 2 + shift,
  };
}

/** The menu bar's menus; the fourth is the app's own. */
const MENUS = ['File', 'Edit', 'View', 'Go', 'Window', 'Help'];
const MENU_OF: Partial<Record<ItemId, string>> = { files: 'Go', tempo: 'Controls' };

/** A rounded square with continuous corners (a superellipse), the shape of a desktop app icon, on a 64-unit grid. */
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

/**
 * Each app's icon: its tile color and its mark, as each product draws it in the library (Tempo, an iPhone app without
 * one, gets a waveform), scaled from the mark's own grid to the icon's 64 units.
 */
const GLYPHS: Record<Exclude<ItemId, 'trash'>, { fill: string; art: ReactNode }> = {
  files: {
    fill: '#f3f5f8',
    art: (
      <>
        <path fill="#3f8ef0" d="M14 22a3 3 0 0 1 3-3h9.6l3.8 3.8H47a3 3 0 0 1 3 3V44a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" />
        <path fill="#78b6fb" d="M14 28.5a3 3 0 0 1 3-3h30a3 3 0 0 1 3 3V44a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" />
      </>
    ),
  },
  // A pipe that turns a corner, from one step to the next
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
  // An r passing a dot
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
  // A C that stops short of closing, and the dot where it would
  cadence: {
    fill: '#6453e0',
    art: (
      <g transform="scale(2.6667)" fill="#fff">
        <path d="M16.1 8.1a5.6 5.6 0 1 0 0 7.8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="17.4" cy="12" r="1.75" />
      </g>
    ),
  },
  // A sheet folded once, the left leaf flat and the right one lifting
  folio: {
    fill: '#0f6f8f',
    art: (
      <g transform="scale(2.909)" fill="#fff">
        <path d="M5.5 7h5.5v9.5H5.5z" />
        <path d="M11 7l5.5-2.25v9.5L11 16.5z" opacity="0.55" />
      </g>
    ),
  },
  // A lowercase g in one stroke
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
  // Five rounded bars that add up to a play arrow, smaller than the logo so they sit inside the tile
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
};

function AppIcon({ id }: { id: ItemId }) {
  if (id === 'trash') {
    return (
      <svg className={styles.art} viewBox="0 0 64 64" aria-hidden="true">
        <path className={styles.trashBody} d="M17 20h30l-2.6 31.2a4 4 0 0 1-4 3.8H23.6a4 4 0 0 1-4-3.8z" />
        <path className={styles.trashRibs} d="M25 25.5l1 23.5M32 25.5v23.5M39 25.5l-1 23.5" />
        <rect className={styles.trashLid} x="14" y="14.5" width="36" height="5" rx="2.5" />
      </svg>
    );
  }
  const { fill, art } = GLYPHS[id];
  return (
    <svg className={styles.art} viewBox="0 0 64 64" aria-hidden="true">
      <path d={SQUIRCLE} fill={fill} />
      {art}
      {/* A hairline around the edge, so a white icon still has a shape on a pale wallpaper */}
      <path className={styles.edge} d={SQUIRCLE} />
    </svg>
  );
}

/**
 * Magnifying dock: a desktop's dock of app icons on a frosted shelf, at the bottom of a misty wallpaper under the menu
 * bar. As the pointer passes, the icon under it grows to 1.8× and its neighbors less with distance, all rising out of
 * the shelf, which widens around the pointer; the name of the app under the pointer shows above it. The loop: the
 * pointer comes down to the dock and glides along it, comes back to Tempo and clicks it, which bounces twice while it
 * launches and gets its running dot (and the menu bar its name), then leaves for the desktop as the dock settles.
 * One clock drives it all and stops while the tile is inspected or off screen.
 */
export function MagnifyingDock() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const [scene, setScene] = useState<HTMLDivElement | null>(null);
  const [size, setSize] = useState<readonly [number, number] | null>(null);
  const clock = useRef(0);
  const pointer = useRef<SVGSVGElement>(null);
  const shelf = useRef<HTMLSpanElement>(null);
  const separator = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const appName = useRef<HTMLSpanElement>(null);
  const appMenu = useRef<HTMLSpanElement>(null);
  const items = useRef<Record<string, HTMLSpanElement | null>>({});

  // The dock is laid out for the tile's size, so it's measured first
  useLayoutEffect(() => {
    if (!scene) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((current) => (current && current[0] === width && current[1] === height ? current : [width, height]));
    });
    observer.observe(scene);
    return () => observer.disconnect();
  }, [scene]);

  const layout = useMemo(() => (size ? layoutFor(size[0], size[1]) : null), [size]);
  const times = useMemo(() => (layout ? dockTimes(layout) : null), [layout]);

  useLayoutEffect(() => {
    if (!layout || !times) return;
    const target = layout.items.findIndex((item) => item.id === TARGET);

    const draw = (t: number) => {
      const [x, y] = pointerAt(layout, t);
      const amount = magnificationAt(t, times);
      const { sizes, centers, shelf: edges, separator: line } = magnify(layout, x, amount);

      const pressed = t >= T.press && t < T.release;
      pointer.current?.style.setProperty('transform', `translate(${x}px, ${y}px) scale(${pressed ? 0.88 : 1})`);
      shelf.current?.style.setProperty('transform', `translateX(${edges.left}px)`);
      shelf.current?.style.setProperty('width', `${edges.right - edges.left}px`);
      separator.current?.style.setProperty('transform', `translateX(${line}px)`);

      let nearest = 0;
      for (const [index, item] of layout.items.entries()) {
        const element = items.current[item.id];
        if (!element) continue;
        const grown = sizes[index] - layout.base;
        // Rising a little as it grows, and off the shelf while it bounces
        const lift = grown * 0.1 + (index === target ? bounceAt(t) * sizes[index] : 0);
        element.style.setProperty('transform', `translateX(${centers[index]}px)`);
        element.style.setProperty('--lift', `${-lift}px`);
        element.style.setProperty('--scale', String(sizes[index] / layout.max));
        if (Math.abs(x - centers[index]) < Math.abs(x - centers[nearest])) nearest = index;
      }
      items.current[TARGET]?.toggleAttribute('data-pressed', pressed);
      items.current[TARGET]?.toggleAttribute('data-running', t >= T.release + 100 && t < T.quit);

      // The name of the app under the pointer, over its icon; gone once it's clicked
      const shown = amount > 0.6 && t < T.press;
      const top = DOCK_BOTTOM + layout.pad + sizes[nearest] + (sizes[nearest] - layout.base) * 0.1 + 8;
      label.current?.toggleAttribute('data-shown', shown);
      label.current?.style.setProperty('transform', `translate(${centers[nearest]}px, ${-top}px)`);
      if (label.current && shown) label.current.textContent = layout.items[nearest].name;

      const front = t >= T.launched && t < T.quit ? 'tempo' : 'files';
      if (appName.current) appName.current.textContent = front === 'tempo' ? 'Tempo' : 'Files';
      if (appMenu.current) appMenu.current.textContent = MENU_OF[front] ?? 'Go';
    };

    if (final) {
      draw(FINAL);
      return;
    }
    draw(clock.current);
    if (!playing) return;
    let last = performance.now();
    let id = requestAnimationFrame(function tick(now) {
      // A long gap (a hidden tab) resumes where it was instead of jumping ahead, and the first frame, which can be
      // stamped a moment before `last`, doesn't run the clock backwards
      clock.current = (clock.current + Math.max(0, Math.min(now - last, 50))) % CYCLE;
      last = now;
      draw(clock.current);
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [layout, times, playing, final]);

  return (
    <div ref={ref} className={styles.tile}>
      <img className={styles.wallpaper} src={hills} alt="" />

      <div className={styles.menuBar}>
        <span ref={appName} className={styles.appName}>
          Files
        </span>
        {MENUS.map((menu, index) => (
          <span key={menu} ref={index === 3 ? appMenu : undefined} className={styles.menu} data-index={index}>
            {menu}
          </span>
        ))}
        <span className={styles.status}>
          <svg className={styles.wifi} viewBox="0 0 16 12" aria-hidden="true">
            <path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.1-1.1A10 10 0 0 0 8 .6 10 10 0 0 0 .9 3.5L2 4.6a8.4 8.4 0 0 1 6-2.4zm0 3.3c1.4 0 2.6.5 3.6 1.4l1.1-1.1A6.8 6.8 0 0 0 8 3.9a6.8 6.8 0 0 0-4.7 1.9l1.1 1.1c1-.9 2.2-1.4 3.6-1.4zm0 3.3c.5 0 1 .2 1.3.5L8 10.6 6.7 9.3c.3-.3.8-.5 1.3-.5z" />
          </svg>
          <span className={styles.date}>Wed Nov 18</span>
          <span>9:41 AM</span>
        </span>
      </div>

      <div ref={setScene} className={styles.scene}>
        {layout && (
          <div
            className={styles.dock}
            style={
              {
                '--base': `${layout.base}px`,
                '--max': `${layout.max}px`,
                '--pad': `${layout.pad}px`,
                '--bottom': `${DOCK_BOTTOM}px`,
              } as CSSProperties
            }
          >
            <span ref={shelf} className={styles.shelf} data-inspect="magnifying-dock" />
            <span ref={separator} className={styles.separator} data-inspect="magnifying-dock-separator" />
            {layout.items.map((item) => (
              <span
                key={item.id}
                ref={(element) => {
                  items.current[item.id] = element;
                }}
                className={styles.item}
                data-running={item.running || undefined}
              >
                <span className={styles.icon} data-inspect="magnifying-dock-icon">
                  <AppIcon id={item.id} />
                </span>
                {item.id !== 'trash' && <span className={styles.dot} data-inspect="magnifying-dock-indicator" />}
              </span>
            ))}
            <span ref={label} className={styles.label} data-inspect="magnifying-dock-label">
              Tempo
            </span>
          </div>
        )}

        <svg ref={pointer} className={styles.pointer} viewBox="0 0 14 20" aria-hidden="true">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
      </div>
    </div>
  );
}
