import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './FareCalendar.module.css';

const pad = (value: number) => String(value).padStart(2, '0');

/** A month's days from the 1st, each with its key (2026-12-08), and how many blank cells come before the 1st. */
function month(year: number, index: number) {
  const first = new Date(year, index, 1);
  const length = new Date(year, index + 1, 0).getDate();
  return {
    name: first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    blanks: first.getDay(),
    days: Array.from({ length }, (_, offset) => ({
      date: offset + 1,
      key: `${year}-${pad(index + 1)}-${pad(offset + 1)}`,
    })),
  };
}

/** December and January: the holidays fall between them. The library's demos are set on November 18, 2026. */
const MONTHS = [month(2026, 11), month(2027, 0)];

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** A month's fares from the 1st on, as a map from each day's key. */
function fares(year: number, index: number, values: number[], from = 1) {
  return Object.fromEntries(values.map((value, offset) => [`${year}-${pad(index + 1)}-${pad(from + offset)}`, value]));
}

/**
 * Before a departure is picked, each day shows the cheapest round trip that leaves that day and comes back a week
 * later, in US dollars: cheap midweek, dearer at weekends, dearest in the week before Christmas.
 */
const WEEK_TRIPS: Record<string, number> = {
  ...fares(2026, 11, [
    412, 398, 436, 489, 455,
    468, 421, 372, 379, 418, 476, 447,
    459, 405, 381, 393, 452, 538, 612,
    644, 689, 702, 671, 598, 512, 557,
    586, 563, 534, 549, 497,
  ]),
  ...fares(2027, 0, [
    468, 512,
    539, 447, 389, 384, 409, 431, 402,
    415, 386, 364, 368, 397, 438, 421,
    429, 401, 366, 371, 394, 427, 410,
    418, 392, 369, 373, 399, 433, 414,
    426,
  ]),
};

/**
 * Once Tuesday, December 8 is the departure, each later day shows the whole round trip if the return is that day.
 * The 15th, a week later, costs the $372 the 8th showed; the 16th is cheaper still.
 */
const RETURN_TRIPS: Record<string, number> = {
  ...fares(
    2026,
    11,
    [
      524, 489, 462, 437,
      409, 391, 372, 358, 366, 418, 497,
      561, 596, 618, 587, 531, 474, 488,
      509, 496, 478, 471, 455,
    ],
    9,
  ),
  ...fares(2027, 0, [
    449, 466,
    482, 433, 408, 401, 415, 429, 412,
    424, 398, 389, 392, 407, 436, 421,
    430, 404, 387, 390, 403, 428, 411,
    419, 396, 383, 386, 401, 432, 415,
    424,
  ]),
};

/** The fares shown in green: the low ones among each set. */
const LOW = { weekTrips: 385, returnTrips: 372 };

const DEPARTURE = '2026-12-08';
const RETURN = '2026-12-16';

/** "Tue, Dec 8": a date in the fields. */
function written(key: string) {
  const [year, monthNumber, date] = key.split('-').map(Number);
  return new Date(year, monthNumber - 1, date).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/** Days between two keys, as the trip's length. */
function daysBetween(from: string, to: string) {
  const time = (key: string) => {
    const [year, monthNumber, date] = key.split('-').map(Number);
    return Date.UTC(year, monthNumber - 1, date);
  };
  return Math.round((time(to) - time(from)) / 86_400_000);
}

/**
 * How far the picking has gone: nothing picked (the Departure field waits), the departure picked (the Return field
 * waits and the fares turn into round trips that leave that day), or both picked.
 */
type Phase = 'departure' | 'return' | 'done';

/** Where the pointer is: off to the side, or on a day, by its key. */
type Spot = 'rest' | string;

/** One beat of the loop: the phase, where the pointer is and whether it's pressing, and how long the beat lasts. */
type Step = { phase: Phase; pointer: Spot; press?: boolean; dip?: boolean; ms: number };

/**
 * The calendar opens on December with a week's round trip under each day. The pointer looks at the 3rd, moves to the
 * 8th, one of the green ones, and clicks: the 8th is the departure, and every later day now shows the whole trip if it
 * comes back that day. Moving on, a band follows the pointer from the 8th, past the 13th to the 16th, the cheapest
 * return; a click there, and the footer shows the trip: eight days for $358. Then it starts over.
 */
const STEPS: Step[] = [
  { phase: 'departure', pointer: 'rest', ms: 900 },
  { phase: 'departure', pointer: '2026-12-03', ms: 750 },
  { phase: 'departure', pointer: DEPARTURE, ms: 700 },
  { phase: 'departure', pointer: DEPARTURE, press: true, ms: 120 },
  { phase: 'return', pointer: DEPARTURE, ms: 900 },
  { phase: 'return', pointer: '2026-12-13', ms: 750 },
  { phase: 'return', pointer: RETURN, ms: 700 },
  { phase: 'return', pointer: RETURN, press: true, ms: 120 },
  { phase: 'done', pointer: RETURN, ms: 2600 },
  { phase: 'done', pointer: 'rest', ms: 900 },
  { phase: 'done', pointer: 'rest', dip: true, ms: 320 },
];

/** Reduced motion: both days picked, the band between them, the trip in the footer, the pointer on the return. */
const FINAL: Step = { phase: 'done', pointer: RETURN, ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/**
 * Puts the drawn pointer on its day, the cell marked with its key in `data-spot`, measured against the dialog so it
 * lands right at any tile size; low on the right when it rests. Measured again when the tile resizes. The transition
 * switches on once the first place is set, so the pointer doesn't fly in from the corner on load.
 */
function usePointer(dialog: RefObject<HTMLDivElement | null>, spot: Spot) {
  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const place = () => {
      const box = node.getBoundingClientRect();
      // In case the tile is drawn scaled: positions are set in the dialog's own pixels
      const scale = box.width / node.offsetWidth || 1;
      let x = node.offsetWidth * 0.72;
      let y = node.offsetHeight - 36;
      const target = spot === 'rest' ? null : node.querySelector(`[data-spot="${spot}"]`);
      if (target) {
        const rect = target.getBoundingClientRect();
        // Just right of the number, so the fare under it stays in view
        x = (rect.left - box.left + rect.width * 0.7) / scale;
        y = (rect.top - box.top + rect.height * 0.34) / scale;
      }
      node.style.setProperty('--px', `${Math.round(x)}px`);
      node.style.setProperty('--py', `${Math.round(y)}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    const frame = requestAnimationFrame(() => node.setAttribute('data-ready', ''));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [dialog, spot]);
}

/**
 * How a day stands in the step: its fare (none for a day the return can't fall on), whether that fare is a low one,
 * and its place in the trip: an end of it, inside it, or inside the band that follows the pointer before the return
 * is picked.
 */
function dayState(key: string, step: Step) {
  const { phase, pointer } = step;
  const picking = phase === 'departure';
  const before = !picking && key < DEPARTURE;
  const fare = picking || key <= DEPARTURE ? WEEK_TRIPS[key] : RETURN_TRIPS[key];
  const low = !before && fare <= (picking || key === DEPARTURE ? LOW.weekTrips : LOW.returnTrips);
  // The trip's far end: the return once picked, or the day under the pointer while the return is being picked
  const end = phase === 'done' ? RETURN : phase === 'return' && pointer !== 'rest' && pointer > DEPARTURE ? pointer : null;
  const endpoint = (!picking && key === DEPARTURE) || (phase === 'done' && key === RETURN);
  let band: 'start' | 'middle' | 'end' | undefined;
  if (end && key === DEPARTURE) band = 'start';
  else if (end && key === end) band = 'end';
  else if (end && key > DEPARTURE && key < end) band = 'middle';
  return { fare: before ? null : fare, low, endpoint, band, disabled: before };
}

/**
 * Fare calendar: a flight search's date picker in the style of the big fare-search sites, with a round trip's fare
 * under every day and the low ones in green. Two fields on top, Departure and Return, then December and January side
 * by side (one month on narrow tiles), and the footer with Done. The loop picks a cheap departure, the fares turn into
 * the whole trip for each return day, a band follows the pointer, and the second click shows the trip's length and
 * price.
 */
export function FareCalendar() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const dialog = useRef<HTMLDivElement>(null);
  usePointer(dialog, step.pointer);
  const { phase } = step;
  const length = daysBetween(DEPARTURE, RETURN);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-phase={phase}
      data-press={step.press || undefined}
      data-dip={step.dip || undefined}
    >
      <div ref={dialog} className={styles.dialog} data-inspect="fare-calendar">
        <div className={styles.top}>
          <span className={styles.trip}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 5.5h9.5M10 3l2.5 2.5L10 8M13 10.5H3.5M6 8l-2.5 2.5L6 13" />
            </svg>
            Round trip
            <svg className={styles.caret} viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />
            </svg>
          </span>

          <div className={styles.fields} data-inspect="fare-calendar-fields">
            <span className={styles.field} data-active={phase === 'departure' || undefined}>
              <svg className={styles.fieldIcon} viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 3.5h10v10H3zM3 6.5h10M5.5 2v2.5M10.5 2v2.5" />
              </svg>
              {phase === 'departure' ? (
                <span className={styles.placeholder}>Departure</span>
              ) : (
                <span key="departure" className={styles.value}>
                  {written(DEPARTURE)}
                </span>
              )}
            </span>
            <span className={styles.field} data-active={phase === 'return' || undefined}>
              {phase === 'done' ? (
                <span key="return" className={styles.value}>
                  {written(RETURN)}
                </span>
              ) : (
                <span className={styles.placeholder}>Return</span>
              )}
            </span>
          </div>

          <span className={styles.reset}>Reset</span>
        </div>

        <div className={styles.months}>
          {MONTHS.map((shown, index) => (
            <div key={shown.name} className={styles.month}>
              <div className={styles.monthHeader}>
                <span className={styles.arrow} data-side="back">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m9.5 4-4 4 4 4" />
                  </svg>
                </span>
                <span className={styles.monthName}>{shown.name}</span>
                <span className={styles.arrow} data-side="next">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m6.5 4 4 4-4 4" />
                  </svg>
                </span>
              </div>
              <div className={styles.weekdays}>
                {WEEKDAYS.map((letter, column) => (
                  <span key={column}>{letter}</span>
                ))}
              </div>
              <div className={styles.grid} data-first={index === 0 || undefined}>
                {Array.from({ length: shown.blanks }, (_, blank) => (
                  <span key={`blank-${blank}`} />
                ))}
                {shown.days.map((day) => {
                  const state = dayState(day.key, step);
                  let part: string | undefined;
                  if (state.endpoint) part = 'fare-calendar-endpoint';
                  else if (state.band === 'middle' && phase === 'done') part = 'fare-calendar-range';
                  else if (state.fare !== null && state.low) part = 'fare-calendar-low';
                  else if (state.fare !== null) part = 'fare-calendar-day';
                  return (
                    <span
                      key={day.key}
                      className={styles.day}
                      data-spot={day.key}
                      data-hover={(step.pointer === day.key && phase !== 'done') || undefined}
                      data-endpoint={state.endpoint || undefined}
                      data-band={state.band}
                      data-low={state.low || undefined}
                      data-disabled={state.disabled || undefined}
                      data-inspect={part}
                    >
                      <span className={styles.number}>{day.date}</span>
                      {/* Keyed on the fare, so a new one fades in when the departure is picked */}
                      {state.fare !== null && (
                        <span key={state.fare} className={styles.fare}>
                          ${state.fare}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.footer}>
          {phase === 'done' ? (
            <span key="trip" className={styles.summary} data-inspect="fare-calendar-summary">
              <span className={styles.length}>Round trip · {length} days</span>
              <span className={styles.total}>${RETURN_TRIPS[RETURN]}</span>
            </span>
          ) : (
            <span key={phase} className={styles.note}>
              {phase === 'departure' ? 'Prices in USD for 7-day trips' : 'Round trips leaving Tue, Dec 8, in USD'}
            </span>
          )}
          <span className={styles.done}>Done</span>
        </div>

        <svg className={styles.pointer} viewBox="0 0 14 20" aria-hidden="true">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
      </div>
    </div>
  );
}
