import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { settlingTime, springProgress } from '../../../motion';
import type { Spring } from '../../../motion';
import styles from './GlassMorph.module.css';
import { CLOSE, DRAG_MS, MERGE, OPEN, PRESS, SPLIT, STAGGER_MS } from './motion';

/**
 * The two rows of glass, each in its own box (px, from the box's top left): the menu at the bottom right, a plus
 * button whose three actions bud off to its left, and the pair at the top right, two buttons that can melt into one.
 * Every piece of glass in a row sits on the same line, `y`.
 */
const MENU = { width: 280, height: 88, y: 46, plusX: 238, plusR: 26, pressedR: 24, closedR: 16, actionR: 22 };
const OPEN_X = [176, 118, 60];
const PAIR = { width: 170, height: 80, y: 38, r: 22, layersX: 132, apartX: 66, togetherX: 92, stillX: 86 };

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  plus: 'M12 5v14M5 12h14',
  pin: 'M12 20.5s-6-5.6-6-10.3a6 6 0 0 1 12 0c0 4.7-6 10.3-6 10.3zM12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z',
  camera:
    'M4.5 9A1.5 1.5 0 0 1 6 7.5h2L9.5 5.5h5L16 7.5h2A1.5 1.5 0 0 1 19.5 9v8a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 17zM12 15.8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  note: 'M14.5 6l3.5 3.5M5 19l1-4.2 9.6-9.6a1.4 1.4 0 0 1 2 0l1.2 1.2a1.4 1.4 0 0 1 0 2L9.2 18z',
  layers: 'M12 4.5 4 8.8l8 4.3 8-4.3zM4 13.2l8 4.3 8-4.3',
  location: 'M18.5 5.5 5 11.2l5.8 2 2 5.8z',
};

/** The actions, nearest the button first. */
const ACTIONS = [ICONS.note, ICONS.camera, ICONS.pin];

function Icon({ d }: { d: string }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** One circle of glass in a row: where its middle is along the row, and its radius. */
type Circle = { x: number; r: number };

/** Polynomial smooth minimum: the smaller of a and b, pulled lower where they're within MERGE of each other. */
function smoothMin(a: number, b: number) {
  const h = Math.max(MERGE - Math.abs(a - b), 0) / MERGE;
  return Math.min(a, b) - (h * h * MERGE) / 4;
}

/**
 * How far (x, y) is from the edge of the row's glass, negative inside; y is measured from the row's line. Each
 * circle's distance, blended with a smooth minimum, so shapes near each other join with a neck instead of a corner.
 */
function field(circles: Circle[], x: number, y: number) {
  let distance = Infinity;
  for (const circle of circles) distance = smoothMin(distance, Math.hypot(x - circle.x, y) - circle.r);
  return distance;
}

/** Where between `inside` and `outside` the edge is, found by halving (the field grows from one to the other). */
function edge(at: (value: number) => number, inside: number, outside: number) {
  for (let step = 0; step < 14; step++) {
    const middle = (inside + outside) / 2;
    if (at(middle) < 0) inside = middle;
    else outside = middle;
  }
  return (inside + outside) / 2;
}

/**
 * The outline of a row of glass as an SVG path, in its box's px. Every circle's middle is on the row's line, so above
 * and below the line the shape is a mirror image, and at each x it reaches a single height: the outline is found as
 * that height along x, for each separate piece, sampled densely near the ends where it turns.
 */
function outline(circles: Circle[], y: number) {
  const reach = Math.max(...circles.map((circle) => circle.r)) + MERGE;
  const left = Math.min(...circles.map((circle) => circle.x - circle.r)) - MERGE;
  const right = Math.max(...circles.map((circle) => circle.x + circle.r)) + MERGE;
  const onLine = (x: number) => field(circles, x, 0);

  // The pieces: where along the line the field is inside, to a px, then each end found exactly
  const pieces: [number, number][] = [];
  let start: number | null = null;
  for (let x = left; x <= right + 1; x++) {
    const inside = onLine(x) < 0;
    if (inside && start === null) start = edge(onLine, x, x - 1);
    if (!inside && start !== null) {
      pieces.push([start, edge(onLine, x - 1, x)]);
      start = null;
    }
  }

  const SAMPLES = 40;
  const round = (value: number) => Math.round(value * 100) / 100;
  return pieces
    .map(([from, to]) => {
      const top: string[] = [];
      const bottom: string[] = [];
      for (let index = 1; index < SAMPLES; index++) {
        const x = from + ((to - from) * (1 - Math.cos((Math.PI * index) / SAMPLES))) / 2;
        const height = edge((h) => field(circles, x, h), 0, reach);
        top.push(`L${round(x)} ${round(y - height)}`);
        bottom.unshift(`L${round(x)} ${round(y + height)}`);
      }
      return `M${round(from)} ${y}${top.join('')}L${round(to)} ${y}${bottom.join('')}Z`;
    })
    .join('');
}

/** What moves, by name: the plus button's radius and turn, each action's place, radius and how much it shows. */
type Values = Record<string, number>;

const CLOSED: Values = {
  plusR: MENU.plusR,
  turn: 0,
  ...Object.fromEntries(ACTIONS.flatMap((_, index) => [[`x${index}`, MENU.plusX], [`r${index}`, MENU.closedR], [`s${index}`, 0]])),
  locationX: PAIR.apartX,
};

const OPENED: Values = {
  turn: 45,
  ...Object.fromEntries(ACTIONS.flatMap((_, index) => [[`x${index}`, OPEN_X[index]], [`r${index}`, MENU.actionR], [`s${index}`, 1]])),
};

/**
 * One beat of the loop: whether the menu is open, whether the pair is pushed together, which button a finger is on
 * (if any), and how long the beat lasts.
 */
type Step = { open: boolean; together: boolean; press?: 'plus' | 'pair'; ms: number };

/**
 * A finger taps the plus button and three actions bud off it, the farthest first, drops of glass pulling apart. Then
 * a finger pushes the location button against the layers button: they melt into one shape, and let go, they pull
 * apart again. Last, a tap on × and the actions flow back into the button.
 */
const STEPS: Step[] = [
  { open: false, together: false, ms: 900 },
  { open: false, together: false, press: 'plus', ms: 160 },
  { open: true, together: false, ms: 1700 },
  { open: true, together: false, press: 'pair', ms: 160 },
  { open: true, together: true, press: 'pair', ms: 1100 },
  { open: true, together: false, ms: 1300 },
  { open: true, together: false, press: 'plus', ms: 160 },
  { open: false, together: false, ms: 1500 },
];

/** The still picture: the menu open, the two buttons a hair apart, so the glass between them has started to join. */
const STILL: Values = { ...CLOSED, ...OPENED, locationX: PAIR.stillX };

/** A change in one value: from where it is to where it's going, after `delay` ms, on a spring or the finger's ease. */
type Track = { key: string; from: number; to: number; delay: number; spring?: Spring };

/** How far along a track is after `elapsed` ms, and whether it has finished. */
function progress(track: Track, elapsed: number): [number, boolean] {
  const t = elapsed - track.delay;
  if (t <= 0) return [0, false];
  if (track.spring) {
    const done = t / 1000 >= settlingTime(track.spring);
    return [done ? 1 : springProgress(track.spring, t / 1000), done];
  }
  // The finger's push eases in and out, as a hand does
  const share = Math.min(t / DRAG_MS, 1);
  return [0.5 - Math.cos(Math.PI * share) / 2, share === 1];
}

/** The changes going from one beat to the next. */
function tracksBetween(before: Step, after: Step, values: Values): Track[] {
  const tracks: Track[] = [];
  const add = (key: string, to: number, delay: number, spring?: Spring) => {
    if (values[key] !== to) tracks.push({ key, from: values[key], to, delay, spring });
  };
  const target = after.open ? { ...CLOSED, ...OPENED } : CLOSED;
  if (before.open !== after.open) {
    const spring = after.open ? OPEN : CLOSE;
    add('turn', target.turn, 0, spring);
    ACTIONS.forEach((_, index) => {
      // Opening, the farthest leaves first; closing, the nearest comes back first
      const delay = (after.open ? ACTIONS.length - 1 - index : index) * STAGGER_MS;
      for (const key of [`x${index}`, `r${index}`, `s${index}`]) add(key, target[key], delay, spring);
    });
  }
  add('plusR', after.press === 'plus' ? MENU.pressedR : MENU.plusR, 0, after.press === 'plus' ? PRESS : OPEN);
  if (before.together !== after.together) {
    add('locationX', after.together ? PAIR.togetherX : PAIR.apartX, 0, after.together ? undefined : SPLIT);
  }
  return tracks;
}

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return index;
}

/** The parts each frame redraws, for one row of glass. */
type RowParts = {
  glass: HTMLDivElement | null;
  shade: SVGPathElement | null;
  cutout: SVGPathElement | null;
  rim: SVGPathElement | null;
};

/** Draws one row's glass: its outline clips the glass and shapes its shadow (outside it only) and its rim. */
function drawRow(parts: RowParts, path: string) {
  parts.glass?.style.setProperty('clip-path', `path('${path}')`);
  parts.shade?.setAttribute('d', path);
  parts.cutout?.setAttribute('d', path);
  parts.rim?.setAttribute('d', path);
}

/**
 * Glass morph: a drawn map with two rows of glass buttons in iOS 26's Liquid Glass, whose shapes merge and split like
 * drops of liquid. The menu's three actions bud off a plus button and flow back into it; the location button, pushed
 * against the layers button, melts into one shape with it. Each row is one piece of glass whose outline is redrawn
 * every frame while it moves, from springs in src/motion, and nothing is redrawn while it rests.
 */
export function GlassMorph() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const index = useSteps(playing, final);
  const step = final ? STEPS[2] : STEPS[index];
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const values = useRef<Values>(final ? { ...STILL } : { ...CLOSED });
  const shown = useRef(index);
  const menu = useRef<RowParts>({ glass: null, shade: null, cutout: null, rim: null });
  const pair = useRef<RowParts>({ glass: null, shade: null, cutout: null, rim: null });
  const plus = useRef<HTMLSpanElement>(null);
  const actions = useRef<(HTMLSpanElement | null)[]>([]);
  const location = useRef<HTMLSpanElement>(null);
  const finger = useRef<HTMLSpanElement>(null);

  /** Puts every moving part where `values` says. */
  const draw = useRef(() => {
    const current = values.current;
    const circles = [{ x: MENU.plusX, r: current.plusR }].concat(
      ACTIONS.map((_, at) => ({ x: current[`x${at}`], r: current[`r${at}`] })),
    );
    drawRow(menu.current, outline(circles, MENU.y));
    plus.current?.style.setProperty('rotate', `${current.turn}deg`);
    actions.current.forEach((action, at) => {
      if (!action) return;
      const share = Math.min(Math.max(current[`s${at}`], 0), 1);
      action.style.setProperty('translate', `${current[`x${at}`] - MENU.plusX}px 0`);
      action.style.setProperty('opacity', `${Math.min(Math.max((share - 0.35) / 0.5, 0), 1)}`);
      action.style.setProperty('scale', `${0.6 + 0.4 * share}`);
    });
    const shift = `${current.locationX - PAIR.apartX}px 0`;
    drawRow(pair.current, outline([{ x: current.locationX, r: PAIR.r }, { x: PAIR.layersX, r: PAIR.r }], PAIR.y));
    location.current?.style.setProperty('translate', shift);
    finger.current?.style.setProperty('translate', shift);
  });

  // The first picture, before the page paints: closed, or the still picture
  useLayoutEffect(() => {
    if (final) values.current = { ...STILL };
    draw.current();
  }, [final]);

  // Each beat that changes something starts its tracks from where things are, and runs them to the end
  useEffect(() => {
    const before = STEPS[shown.current];
    shown.current = index;
    if (final || before === STEPS[index]) return;
    const tracks = tracksBetween(before, STEPS[index], values.current);
    if (tracks.length === 0) return;
    const begin = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      let finished = true;
      for (const track of tracks) {
        const [share, done] = progress(track, now - begin);
        values.current[track.key] = track.from + (track.to - track.from) * share;
        finished &&= done;
      }
      draw.current();
      if (!finished) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [index, final]);

  const rowRefs = (row: typeof menu) => ({
    glass: (node: HTMLDivElement | null) => void (row.current.glass = node),
    shade: (node: SVGPathElement | null) => void (row.current.shade = node),
    cutout: (node: SVGPathElement | null) => void (row.current.cutout = node),
    rim: (node: SVGPathElement | null) => void (row.current.rim = node),
  });

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-open={step.open || undefined}
      data-together={step.together || undefined}
      data-press={step.press}
    >
      <MapBackdrop />
      <Row id={`${id}-pair`} box={PAIR} className={styles.pair} refs={rowRefs(pair)} inspect="glass-morph-pair">
        <span ref={location} className={styles.button} style={{ left: PAIR.apartX, top: PAIR.y }}>
          <Icon d={ICONS.location} />
        </span>
        <span className={styles.button} style={{ left: PAIR.layersX, top: PAIR.y }}>
          <Icon d={ICONS.layers} />
        </span>
        <span ref={finger} className={styles.finger} data-for="pair" style={{ left: PAIR.apartX, top: PAIR.y }} />
      </Row>
      <Row id={`${id}-menu`} box={MENU} className={styles.menu} refs={rowRefs(menu)} inspect="glass-morph">
        {ACTIONS.map((icon, at) => (
          <span
            key={icon}
            ref={(node) => void (actions.current[at] = node)}
            className={styles.button}
            style={{ left: MENU.plusX, top: MENU.y }}
            data-inspect="glass-morph-action"
          >
            <Icon d={icon} />
          </span>
        ))}
        <span
          ref={plus}
          className={styles.button}
          style={{ left: MENU.plusX, top: MENU.y }}
          data-inspect="glass-morph-button"
        >
          <Icon d={ICONS.plus} />
        </span>
        <span className={styles.finger} data-for="plus" style={{ left: MENU.plusX, top: MENU.y }} />
      </Row>
    </div>
  );
}

/**
 * One row of glass in its box: a soft shadow under it (cut out where the glass is, as a box shadow would be), the
 * glass itself, clipped to the row's outline, and a rim of light along that outline; the icons go on top.
 */
function Row({
  id,
  box,
  className,
  refs,
  inspect,
  children,
}: {
  id: string;
  box: { width: number; height: number };
  className: string;
  refs: {
    glass: (node: HTMLDivElement | null) => void;
    shade: (node: SVGPathElement | null) => void;
    cutout: (node: SVGPathElement | null) => void;
    rim: (node: SVGPathElement | null) => void;
  };
  inspect: string;
  children: ReactNode;
}) {
  const viewBox = `0 0 ${box.width} ${box.height}`;
  return (
    <div className={`${styles.row} ${className}`} style={{ width: box.width, height: box.height }}>
      <svg className={styles.layer} viewBox={viewBox} aria-hidden="true">
        <defs>
          <mask id={`${id}-outside`} maskUnits="userSpaceOnUse" x="0" y="0" width={box.width} height={box.height}>
            <rect width={box.width} height={box.height} fill="#fff" />
            <path ref={refs.cutout} fill="#000" />
          </mask>
        </defs>
        <g mask={`url(#${id}-outside)`}>
          <path ref={refs.shade} className={styles.shade} />
        </g>
      </svg>
      {/*
        The glass blurs a copy of the map lined up with the one behind it, rather than using a backdrop blur:
        Chrome clips a backdrop blur to the box and its corners, but not to a clip-path outline like this one
      */}
      <div ref={refs.glass} className={styles.glass} data-inspect={inspect}>
        <div className={styles.copy}>
          <MapBackdrop />
        </div>
      </div>
      <svg className={styles.layer} viewBox={viewBox} aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className={styles.rimTop} />
            <stop offset="0.55" className={styles.rimMiddle} />
            <stop offset="1" className={styles.rimBottom} />
          </linearGradient>
        </defs>
        <path ref={refs.rim} className={styles.rim} stroke={`url(#${id}-rim)`} />
      </svg>
      {children}
    </div>
  );
}

/**
 * The map under the glass, drawn: city blocks and streets on the left, a lake at the top right and a park with a
 * pond at the bottom right, so the glass has water, grass and streets to blur. It's drawn 980 × 214 and fills the
 * tile from the right, where the glass is.
 */
function MapBackdrop() {
  const blocks = [
    [8, 8, 72, 42],
    [100, 8, 120, 42],
    [240, 8, 120, 42],
    [380, 8, 120, 42],
    [520, 8, 110, 42],
    [8, 66, 72, 54],
    [240, 66, 120, 54],
    [380, 66, 56, 54],
    [446, 66, 54, 54],
    [520, 66, 110, 54],
    [8, 138, 72, 68],
    [100, 138, 120, 68],
    [240, 138, 56, 68],
    [306, 138, 54, 68],
    [380, 138, 120, 68],
    [520, 138, 110, 68],
  ];
  return (
    <svg className={styles.map} viewBox="0 0 980 214" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <rect className={styles.land} width="980" height="214" />
      {blocks.map(([x, y, width, height]) => (
        <rect key={`${x} ${y}`} className={styles.block} x={x} y={y} width={width} height={height} rx="3" />
      ))}
      <rect className={styles.park} x="100" y="66" width="120" height="54" rx="3" />
      <path
        className={styles.water}
        d="M640 0C648 38 700 92 762 96C824 100 862 70 882 40C893 22 899 9 902 0Z"
      />
      <path className={styles.park} d="M700 214C704 182 738 150 800 146L980 138V214Z" />
      <ellipse className={styles.water} cx="868" cy="190" rx="34" ry="13" />
      <path className={styles.parkPath} d="M712 214C748 186 790 176 830 180S900 164 940 150" />
      <g className={styles.casing}>
        <path d="M0 128H980M0 58H640M90 0V214M230 0V214M370 0V214M510 0V214M640 0V214" />
        <path d="M640 128L980 92" />
      </g>
      <g className={styles.street}>
        <path d="M0 128H980M0 58H640M90 0V214M230 0V214M370 0V214M510 0V214M640 0V214" />
        <path d="M640 128L980 92" />
      </g>
      <text className={styles.waterLabel} x="730" y="44">
        Larch Lake
      </text>
      <text className={styles.streetLabel} x="420" y="131.5">
        Cedar Ave
      </text>
      <circle className={styles.halo} cx="682" cy="168" r="15" />
      <circle className={styles.ring} cx="682" cy="168" r="7.5" />
      <circle className={styles.puck} cx="682" cy="168" r="5.5" />
    </svg>
  );
}
