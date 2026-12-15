import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import condensedRoboto from '@fontsource-variable/roboto/files/roboto-latin-wdth-normal.woff2';
import { useDemoMotion } from '../../../demos/motion';
import styles from './SplitFlap.module.css';

// The board's letters are Roboto at its narrowest width. The site's Roboto has no width axis, so this file, the one
// with it, comes in under a name of its own, for the board alone. If it doesn't load, the CSS falls back to other
// condensed faces.
if (typeof FontFace !== 'undefined') {
  const face = new FontFace('Split Flap Roboto', `url(${condensedRoboto})`, { weight: '100 900', stretch: '75% 100%' });
  document.fonts.add(face);
  face.load().catch(() => undefined);
}

/** The characters on every module's drum, in the order its flaps come round. */
const DRUM = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * At most this many flaps fall to reach a new character. A module further round its drum than that starts as if it
 * had been closer, so an update never runs much past a second.
 */
const MAX_FLIPS = 7;

/** Each module starts a little after the one to its left; in a shift, each row a little after the one above. */
const COLUMN_STAGGER = 24;
const ROW_STAGGER = 140;

/** A departure's fields, in the board's order, with how many character modules each one has. */
const FIELDS = [
  { key: 'time', label: 'Time', size: 4 },
  { key: 'destination', label: 'Destination', size: 12 },
  { key: 'flight', label: 'Flight', size: 6 },
  { key: 'gate', label: 'Gate', size: 3 },
  { key: 'status', label: 'Remarks', size: 8 },
] as const;

type Field = (typeof FIELDS)[number]['key'];
type Departure = Record<Field, string>;

/** Remarks that need the traveler's attention print in amber; the rest in white. */
const ALERTS = ['BOARDING', 'DELAYED', 'NEW GATE'];

const LISBON: Departure = { time: '0910', destination: 'LISBON', flight: 'JN 214', gate: 'B12', status: 'BOARDING' };
const ISTANBUL: Departure = { time: '0925', destination: 'ISTANBUL', flight: 'KS 731', gate: 'A21', status: 'ON TIME' };
const OSLO: Departure = { time: '0940', destination: 'OSLO', flight: 'JN 508', gate: 'C04', status: 'ON TIME' };
const NEW_YORK: Departure = { time: '0955', destination: 'NEW YORK', flight: 'QV 102', gate: 'D07', status: 'ON TIME' };
const TOKYO: Departure = { time: '1020', destination: 'TOKYO', flight: 'KS 880', gate: 'E15', status: 'ON TIME' };
const NAIROBI: Departure = { time: '1035', destination: 'NAIROBI', flight: 'JN 316', gate: 'B03', status: 'ON TIME' };

const DELAYED: Departure = { ...ISTANBUL, status: 'DELAYED' };
const MOVED: Departure = { ...NEW_YORK, gate: 'E11', status: 'NEW GATE' };
const GONE: Departure = { ...LISBON, status: 'DEPARTED' };

/** What the board shows: its clock (hours and minutes) and five departures. */
type Board = { clock: string; rows: Departure[] };

/**
 * One beat of the loop: the board it updates to and how long the beat lasts. `shift` moves every row up one (a
 * departure leaves the top), so the rows update one after another from the top; `dip` fades the rows out so the
 * board can start over; `instant` shows its board without flipping, as it comes back from the dip.
 */
type Step = { board: Board; ms: number; shift?: boolean; dip?: boolean; instant?: boolean };

const START: Board = { clock: '0904', rows: [LISBON, ISTANBUL, OSLO, NEW_YORK, TOKYO] };
const SHIFTED: Board = { clock: '0905', rows: [DELAYED, OSLO, MOVED, TOKYO, NAIROBI] };

/**
 * The board rests, then updates one row at a time: Istanbul's remarks flip to DELAYED; New York moves to gate E11
 * with NEW GATE; the clock turns to 09:05 as Lisbon departs; then Lisbon leaves the top and every row moves up, with
 * Nairobi coming in at the bottom. The rows fade and the board starts over.
 */
const STEPS: Step[] = [
  { board: START, ms: 1500, instant: true },
  { board: { clock: '0904', rows: [LISBON, DELAYED, OSLO, NEW_YORK, TOKYO] }, ms: 2300 },
  { board: { clock: '0904', rows: [LISBON, DELAYED, OSLO, MOVED, TOKYO] }, ms: 2300 },
  { board: { clock: '0905', rows: [GONE, DELAYED, OSLO, MOVED, TOKYO] }, ms: 2000 },
  { board: SHIFTED, ms: 3000, shift: true },
  { board: SHIFTED, ms: 400, dip: true },
];

/** The still picture: DELAYED and NEW GATE in, the last letter of DELAYED caught on its last flap (FROZEN). */
const FINAL = 2;

/** The module that's always marked as one flap to inspect: the last letter of Istanbul's remarks. */
const MARKED = { row: 1, field: 'status', index: 6 } as const;

/** In the still picture, that module shows its last flap falling: C's top half on its way down over D. */
const FROZEN = 'C';

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : index;
}

/**
 * The characters a module shows on its way from `from` to `to`, both included: the drum only turns forward, one flap
 * at a time, and starts at most MAX_FLIPS flaps before the new character.
 */
function sequence(from: string, to: string) {
  if (from === to) return [to];
  const start = DRUM.indexOf(from);
  const end = DRUM.indexOf(to);
  const flips = Math.min((end - start + DRUM.length) % DRUM.length, MAX_FLIPS);
  return [from, ...Array.from({ length: flips }, (_, k) => DRUM[(end - flips + 1 + k + DRUM.length) % DRUM.length])];
}

/** A value as the board prints it: upper case, padded with blank flaps to `size`. */
function cells(value: string, size: number) {
  return value.toUpperCase().padEnd(size, ' ').slice(0, size).split('');
}

type HalfProps = {
  side: 'top' | 'bottom';
  char: string;
  alert?: boolean;
  /** A flap that falls (a top half) or lands (a bottom half) as the `k`-th flip of its module's update. */
  motion?: 'fall' | 'land' | 'frozen';
  k?: number;
  z?: number;
};

/** The top or bottom half of a flap, showing that half of its character. */
function Half({ side, char, alert, motion, k = 0, z }: HalfProps) {
  return (
    <span
      className={styles.half}
      data-side={side}
      data-motion={motion}
      data-alert={alert || undefined}
      style={motion ? ({ '--k': k, zIndex: z } as CSSProperties) : undefined}
    >
      <span className={styles.glyph}>{char}</span>
    </span>
  );
}

type ModuleProps = {
  from: string;
  to: string;
  /** When its first flap falls, from the start of the update, in ms. */
  delay: number;
  fromAlert?: boolean;
  toAlert?: boolean;
  frozen?: boolean;
  inspect?: string;
};

/**
 * One character module: the new character's top half and the old one's bottom half, and over them the flaps that
 * fall in turn. Each top half falls toward the viewer over the hinge, and the next character's bottom half lands under
 * it, until the new character is whole. The falling halves stack with the first on top; the landing ones with the
 * last on top.
 */
function Module({ from, to, delay, fromAlert, toAlert, frozen, inspect }: ModuleProps) {
  const chars = frozen ? [FROZEN, to] : sequence(from, to);
  const last = chars.length - 1;
  return (
    <span className={styles.module} style={{ '--delay': `${delay}ms` } as CSSProperties} data-inspect={inspect}>
      <Half side="top" char={to} alert={toAlert} />
      <Half side="bottom" char={chars[0]} alert={frozen ? toAlert : fromAlert} />
      {chars.slice(0, last).map((char, k) => (
        <Half
          key={`fall-${k}`}
          side="top"
          char={char}
          alert={k === 0 && !frozen ? fromAlert : toAlert}
          motion={frozen ? 'frozen' : 'fall'}
          k={k}
          z={last - k + 1}
        />
      ))}
      {!frozen &&
        chars
          .slice(1)
          .map((char, k) => (
            <Half key={`land-${k}`} side="bottom" char={char} alert={toAlert} motion="land" k={k} z={k + 2} />
          ))}
    </span>
  );
}

type ModulesProps = {
  next: string[];
  previous: string[];
  /** When each module's update starts, from its index. */
  delay: (i: number) => number;
  /** A time: a colon after the hours. */
  time?: boolean;
  /** Changed modules get a new key per step, so their flaps start falling as the step comes in. */
  step: number;
  fromAlert?: boolean;
  toAlert?: boolean;
  frozenAt?: number;
  markedAt?: number;
};

/** A run of modules showing one value, updating from `previous` to `next`. */
function Modules({ next, previous, delay, time, step, fromAlert, toAlert, frozenAt, markedAt }: ModulesProps) {
  return next.map((char, i) => {
    const changed = char !== previous[i];
    const module = (
      <Module
        key={changed ? `${i}-${step}` : `${i}`}
        from={previous[i]}
        to={char}
        delay={delay(i)}
        fromAlert={fromAlert}
        toAlert={toAlert}
        frozen={frozenAt === i}
        inspect={markedAt === i ? 'split-flap-flap' : undefined}
      />
    );
    return time && i === 2 ? [<span key="colon" className={styles.colon} />, module] : module;
  });
}

function PlaneIcon() {
  return (
    <svg className={styles.plane} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2.5 20.5h19M4.2 12.6l2.2-.8 2.2 1.7 3.3-1.2-3.7-5.2 2.3-.8 5.6 4.5 3.6-1.3a1.8 1.8 0 0 1 1.3 3.3l-12.2 4.6a2.3 2.3 0 0 1-2.6-.7z" />
    </svg>
  );
}

/**
 * Split-flap display: an airport's departures board, in the style of the Solari boards in stations and terminals.
 * Every character sits on a module of flaps split by a hinge line; to change, a module's top flaps fall one after
 * another, each turning its drum one character further, until the new one is whole. The modules of an update start
 * one after another from the left. The loop: Istanbul is delayed, New York moves gate, Lisbon departs and every row
 * moves up. With reduced motion the board shows DELAYED and NEW GATE in, the last D caught on its last flap.
 */
export function SplitFlap() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const index = useSteps(playing, final);
  const step = STEPS[index];
  const before = final || step.instant ? step.board : STEPS[(index - 1 + STEPS.length) % STEPS.length].board;

  /** When each module's update starts, from the start of the step, before the first one is moved to 0. */
  const start = (row: number, column: number) => column * COLUMN_STAGGER + (step.shift ? row * ROW_STAGGER : 0);
  const starts: number[] = [];
  step.board.clock.split('').forEach((char, i) => {
    if (char !== before.clock[i]) starts.push(start(0, i));
  });
  step.board.rows.forEach((row, r) => {
    let column = 0;
    for (const field of FIELDS) {
      const previous = cells(before.rows[r][field.key], field.size);
      cells(row[field.key], field.size).forEach((char, i) => {
        if (char !== previous[i]) starts.push(start(r, column + i));
      });
      column += field.size;
    }
  });
  const first = starts.length > 0 ? Math.min(...starts) : 0;

  return (
    <div ref={ref} className={styles.tile} data-paused={playing ? undefined : ''} data-dip={step.dip || undefined}>
      <div className={styles.board} data-inspect="split-flap">
        <div className={styles.title}>
          <PlaneIcon />
          <span className={styles.name}>Departures</span>
          <span className={styles.clock} data-inspect="split-flap-clock">
            <Modules
              next={step.board.clock.split('')}
              previous={before.clock.split('')}
              delay={(i) => start(0, i) - first}
              time
              step={index}
            />
          </span>
        </div>

        <div className={styles.table}>
          <div className={styles.head} data-inspect="split-flap-header">
            {FIELDS.map((field) => (
              <span key={field.key} className={styles.label} data-field={field.key}>
                {field.label}
              </span>
            ))}
          </div>

          {step.board.rows.map((row, r) => {
            let column = 0;
            return (
              <div key={r} className={styles.row}>
                {FIELDS.map((field) => {
                  const from = column;
                  column += field.size;
                  const status = field.key === 'status';
                  const marked = r === MARKED.row && field.key === MARKED.field;
                  return (
                    <span
                      key={field.key}
                      className={styles.field}
                      data-field={field.key}
                      data-inspect={status ? 'split-flap-status' : undefined}
                    >
                      <Modules
                        next={cells(row[field.key], field.size)}
                        previous={cells(before.rows[r][field.key], field.size)}
                        delay={(i) => start(r, from + i) - first}
                        time={field.key === 'time'}
                        step={index}
                        fromAlert={status && ALERTS.includes(before.rows[r].status)}
                        toAlert={status && ALERTS.includes(row.status)}
                        frozenAt={final && marked ? MARKED.index : undefined}
                        markedAt={marked ? MARKED.index : undefined}
                      />
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
