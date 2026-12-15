import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './DatePicker.module.css';

/** A day in a month's grid: its date, whether it falls in the month shown, and a key like 2026-12-03. */
type Day = { date: number; inMonth: boolean; key: string };

type Month = { label: string; days: Day[] };

/** The library's demos are set on Wednesday, November 18, 2026. */
const TODAY = '2026-11-18';

const pad = (value: number) => String(value).padStart(2, '0');

/** A month as the calendar lays it out: five weeks from the Sunday on or before the 1st. */
function month(year: number, index: number): Month {
  const first = new Date(year, index, 1);
  const days = Array.from({ length: 35 }, (_, offset) => {
    const day = new Date(year, index, 1 - first.getDay() + offset);
    return {
      date: day.getDate(),
      inMonth: day.getMonth() === index,
      key: `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`,
    };
  });
  return { label: first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }), days };
}

const MONTHS = [month(2026, 10), month(2026, 11)];

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const TIMES = ['8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM'];

/** "Tue, Nov 24 · 9:00 AM": the field's value, written out. */
function written(key: string, time: string) {
  const [year, monthNumber, date] = key.split('-').map(Number);
  const day = new Date(year, monthNumber - 1, date);
  return `${day.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} · ${time}`;
}

/** Where the pointer is: off to the side, on the field, the next-month arrow, December 3 or 10:30 AM. */
type Spot = 'rest' | 'field' | 'next' | 'day' | 'time';

/**
 * One beat of the loop: where the pointer is and whether it's pressing, whether the calendar is open and on which
 * month, the day and time chosen, and how long the beat lasts. `flash` lights the field's new value; `dip` fades the
 * page out to start over.
 */
type Step = {
  pointer: Spot;
  open: boolean;
  month: number;
  day: string;
  time: string;
  press?: boolean;
  flash?: boolean;
  dip?: boolean;
  ms: number;
};

const NOV_24 = { day: '2026-11-24', time: '9:00 AM' };
const DEC_3 = { day: '2026-12-03', time: '9:00 AM' };

/**
 * The task is due Tuesday, November 24 at 9:00. The pointer opens the field: the calendar comes up on November, today
 * marked and the 24th chosen. It goes to the next month, picks Thursday, December 3, then 10:30 AM in the time list;
 * the calendar closes and the field shows the new date and time.
 */
const STEPS: Step[] = [
  { pointer: 'rest', open: false, month: 0, ...NOV_24, ms: 900 },
  { pointer: 'field', open: false, month: 0, ...NOV_24, ms: 650 },
  { pointer: 'field', open: false, month: 0, ...NOV_24, press: true, ms: 120 },
  { pointer: 'field', open: true, month: 0, ...NOV_24, ms: 850 },
  { pointer: 'next', open: true, month: 0, ...NOV_24, ms: 650 },
  { pointer: 'next', open: true, month: 0, ...NOV_24, press: true, ms: 120 },
  { pointer: 'next', open: true, month: 1, ...NOV_24, ms: 750 },
  { pointer: 'day', open: true, month: 1, ...NOV_24, ms: 650 },
  { pointer: 'day', open: true, month: 1, ...NOV_24, press: true, ms: 120 },
  { pointer: 'day', open: true, month: 1, ...DEC_3, ms: 700 },
  { pointer: 'time', open: true, month: 1, ...DEC_3, ms: 600 },
  { pointer: 'time', open: true, month: 1, ...DEC_3, press: true, ms: 120 },
  { pointer: 'time', open: true, month: 1, day: DEC_3.day, time: '10:30 AM', ms: 300 },
  { pointer: 'time', open: false, month: 1, day: DEC_3.day, time: '10:30 AM', flash: true, ms: 1700 },
  { pointer: 'rest', open: false, month: 1, day: DEC_3.day, time: '10:30 AM', ms: 600 },
  { pointer: 'rest', open: false, month: 1, day: DEC_3.day, time: '10:30 AM', dip: true, ms: 320 },
];

/** Reduced motion: the calendar open on November, today marked, the 24th and 9:00 AM chosen, the pointer on ›. */
const FINAL: Step = { pointer: 'next', open: true, month: 0, ...NOV_24, ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/** Where on its target the pointer's tip lands, as fractions of the target's width and height. */
const ANCHORS: Record<Exclude<Spot, 'rest'>, [number, number]> = {
  field: [0.3, 0.6],
  next: [0.5, 0.6],
  day: [0.55, 0.62],
  time: [0.32, 0.6],
};

/**
 * Puts the drawn pointer on its target, the element marked with the spot in `data-spot`, measured against the page
 * so it lands right at any tile size; off to the side when it rests. Measured again when the tile resizes. The
 * transition switches on once the first place is set, so the pointer doesn't fly in from the corner on load.
 */
function usePointer(page: RefObject<HTMLDivElement | null>, spot: Spot) {
  useLayoutEffect(() => {
    const node = page.current;
    if (!node) return;
    const place = () => {
      const box = node.getBoundingClientRect();
      // In case the tile is drawn scaled: positions are set in the page's own pixels
      const scale = box.width / node.offsetWidth || 1;
      let x = node.offsetWidth * 0.8;
      let y = node.offsetHeight - 44;
      const target = spot === 'rest' ? null : node.querySelector(`[data-spot="${spot}"]`);
      if (spot !== 'rest' && target) {
        const rect = target.getBoundingClientRect();
        const [fx, fy] = ANCHORS[spot];
        x = (rect.left - box.left + rect.width * fx) / scale;
        y = (rect.top - box.top + rect.height * fy) / scale;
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
  }, [page, spot]);
}

const QUICK_PICKS = [
  { label: 'Today', weekday: 'Wed', icon: 'M3 3.5h10v10H3zM3 6.5h10M8 9.25v.01' },
  { label: 'Tomorrow', weekday: 'Thu', icon: 'M8 5.25a2.75 2.75 0 1 0 0 5.5 2.75 2.75 0 0 0 0-5.5zM8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1 1M11.4 11.4l1 1M3.6 12.4l1-1M11.4 4.6l1-1' },
  { label: 'Next week', weekday: 'Mon', icon: 'M3 3.5h10v10H3zM3 6.5h10M6 10h4.25M8.75 8.5 10.25 10l-1.5 1.5' },
];

/**
 * Date picker: a task's due date in the to-do app's idiom, a field that opens a calendar under it. Quick picks first
 * (Today, Tomorrow, Next week), then the month with arrows, weekday letters, today in the accent and the chosen day
 * filled, and a list of times beside it. The loop goes to the next month, picks a day and a time, and the field shows
 * them.
 */
export function DatePicker() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const page = useRef<HTMLDivElement>(null);
  usePointer(page, step.pointer);
  const shown = MONTHS[step.month];
  const value = written(step.day, step.time);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-pointer={step.pointer}
      data-press={step.press || undefined}
      data-open={step.open || undefined}
      data-flash={step.flash || undefined}
      data-dip={step.dip || undefined}
    >
      <div ref={page} className={styles.page}>
        {/* The task's header, where the tile is tall enough: the project it's in, then more and close */}
        <header className={styles.bar}>
          <span className={styles.project}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2.5 9.5 4.4 3.9a1 1 0 0 1 .95-.65h5.3a1 1 0 0 1 .95.65l1.9 5.6v3a.75.75 0 0 1-.75.75H3.25a.75.75 0 0 1-.75-.75zM2.5 9.5h3.25l.75 1.5h3l.75-1.5h3.25" />
            </svg>
            Inbox
          </span>
          <span className={styles.barIcons}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8h.01M8 8h.01M12.5 8h.01" />
            </svg>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4.5 4.5 7 7m0-7-7 7" />
            </svg>
          </span>
        </header>
        <div className={styles.task}>
          <div className={styles.taskRow}>
            <span className={styles.check} />
            <span className={styles.taskTitle}>Send the board deck</span>
          </div>
          <p className={styles.description}>Draft it, go over it with Kofi, send it before the meeting.</p>

          <span className={styles.label}>Due date</span>
          <div className={styles.picker}>
            <span className={styles.field} data-spot="field" data-inspect="date-picker">
              <svg className={styles.fieldIcon} viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 3.5h10v10H3zM3 6.5h10M5.5 2v2.5M10.5 2v2.5" />
              </svg>
              {/* Keyed on the value, so a new date fades in */}
              <span key={value} className={styles.value}>
                {value}
              </span>
              <svg className={styles.caret} viewBox="0 0 16 16" aria-hidden="true">
                <path d="m4.5 6.5 3.5 3.5 3.5-3.5" />
              </svg>
            </span>

            <div className={styles.popover} data-inspect="date-picker-popover">
              <div className={styles.quick} data-inspect="date-picker-quick-picks">
                {QUICK_PICKS.map((pick) => (
                  <span key={pick.label} className={styles.pick}>
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d={pick.icon} />
                    </svg>
                    <span className={styles.pickLabel}>{pick.label}</span>
                    <span className={styles.pickDay}>{pick.weekday}</span>
                  </span>
                ))}
              </div>

              <div className={styles.calendar}>
                <div className={styles.header} data-inspect="date-picker-header">
                  <span key={shown.label} className={styles.month}>
                    {shown.label}
                  </span>
                  <span className={styles.arrow}>
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="m9.5 4-4 4 4 4" />
                    </svg>
                  </span>
                  <span className={styles.arrow} data-spot="next">
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="m6.5 4 4 4-4 4" />
                    </svg>
                  </span>
                </div>
                <div className={styles.weekdays} data-inspect="date-picker-weekdays">
                  {WEEKDAYS.map((letter, index) => (
                    <span key={index}>{letter}</span>
                  ))}
                </div>
                {/* Keyed on the month, so the next one slides in */}
                <div key={shown.label} className={styles.grid}>
                  {shown.days.map((day) => {
                    const today = day.key === TODAY;
                    const selected = day.key === step.day;
                    let part: string | undefined;
                    if (selected && day.inMonth) part = 'date-picker-selected';
                    else if (today && day.inMonth) part = 'date-picker-today';
                    return (
                      <span
                        key={day.key}
                        className={styles.day}
                        data-outside={!day.inMonth || undefined}
                        data-today={today || undefined}
                        data-selected={(selected && day.inMonth) || undefined}
                        data-spot={day.key === DEC_3.day && day.inMonth ? 'day' : undefined}
                        data-inspect={part}
                      >
                        {day.date}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className={styles.times} data-inspect="date-picker-time">
                <span className={styles.timesLabel}>Time</span>
                <div className={styles.timeList}>
                  {TIMES.map((time) => (
                    <span
                      key={time}
                      className={styles.time}
                      data-selected={time === step.time || undefined}
                      data-spot={time === '10:30 AM' ? 'time' : undefined}
                    >
                      {time}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* The rest of the task, under the calendar while it's open */}
          <div className={styles.subtasks}>
            <span className={styles.subtasksLabel}>Sub-tasks</span>
            {['Pull the Q4 numbers', 'Review with Kofi', 'Book the room'].map((subtask) => (
              <span key={subtask} className={styles.subtask}>
                <span className={styles.check} />
                {subtask}
              </span>
            ))}
          </div>
        </div>

        <svg className={styles.pointer} viewBox="0 0 14 20">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
      </div>
    </div>
  );
}
