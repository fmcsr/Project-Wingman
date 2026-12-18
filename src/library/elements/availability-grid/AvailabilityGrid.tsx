import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import kofi from '../photos/kofi.webp';
import liv from '../photos/liv.webp';
import maya from '../photos/maya.webp';
import nico from '../photos/nico.webp';
import rosa from '../photos/rosa.webp';
import styles from './AvailabilityGrid.module.css';

/** The week the meeting could fall in. Narrow tiles show Tuesday to Thursday only, the edge days hidden. */
const DAYS = [
  { name: 'Mon', date: 23, edge: true },
  { name: 'Tue', date: 24, edge: false },
  { name: 'Wed', date: 25, edge: false },
  { name: 'Thu', date: 26, edge: false },
  { name: 'Fri', date: 27, edge: true },
];

/** Half-hour slots from 9:00 to 15:00. */
const SLOTS = Array.from({ length: 12 }, (_, slot) => slot);

/** The day the pointer paints, and the slots it paints there: 10:00 to 12:00. */
const WED = 2;
const FIRST = 2;
const LAST = 5;

function clock(slot: number) {
  const minutes = 9 * 60 + slot * 30;
  const hour = Math.floor(minutes / 60);
  return { hour: ((hour + 11) % 12) + 1, half: minutes % 60 === 30, noon: hour < 12 ? 'AM' : 'PM' };
}

const hourLabel = (slot: number) => `${clock(slot).hour} ${clock(slot).noon}`;

function slotTime(slot: number) {
  const { hour, half, noon } = clock(slot);
  return `${hour}:${half ? '30' : '00'} ${noon}`;
}

/** Everyone else who's filled in the poll, with the slots they're free by day, as [first, last] ranges. */
const OTHERS = [
  { name: 'Kofi', photo: kofi, free: [[[0, 5]], [[8, 11]], [[1, 5]], [], [[0, 3]]] },
  { name: 'Liv', photo: liv, free: [[[2, 3]], [[0, 3]], [[2, 6]], [[0, 1]], [[8, 11]]] },
  { name: 'Nico', photo: nico, free: [[[8, 11]], [[1, 5]], [[3, 5], [8, 9]], [], [[2, 5]]] },
  { name: 'Rosa', photo: rosa, free: [[[0, 2]], [[2, 3]], [[0, 4]], [[6, 7]], [[9, 11]]] },
];

const isFree = (ranges: number[][][], day: number, slot: number) =>
  ranges[day].some(([first, last]) => slot >= first && slot <= last);

/** Whether a slot of yours is painted, with `painted` of the slots from 10:00 down done. */
const yours = (day: number, slot: number, painted: number) => day === WED && slot >= FIRST && slot < FIRST + painted;

/** How many of the five are free in a slot: the others, and you once you've painted it. */
const countAt = (day: number, slot: number, painted: number) =>
  OTHERS.filter((person) => isFree(person.free, day, slot)).length + (yours(day, slot, painted) ? 1 : 0);

/** Where the pointer is: off to the top right, on a slot of yours, or on a slot of the group's, by its index. */
type Spot = 'rest' | `you-${number}` | `group-${number}`;

/**
 * One beat of the loop: how many slots are painted, where the pointer is and whether it's pressed, the group's slot it
 * hovers (on Wednesday), and how long the beat lasts.
 */
type Step = { painted: number; pointer: Spot; press?: boolean; hover?: number; ms: number };

/*
 * You've opened the poll with nothing marked. The pointer presses on Wednesday at 10:00 and drags down to 11:30,
 * painting each half hour green, and each one darkens on the group's grid too. Then it hovers the group's 11:30, where
 * one is busy, and moves up to 10:30, now the darkest: everyone's free. Then it starts over.
 */
const STEPS: Step[] = [
  { painted: 0, pointer: 'rest', ms: 900 },
  { painted: 0, pointer: `you-${FIRST}`, ms: 700 },
  { painted: 1, pointer: `you-${FIRST}`, press: true, ms: 280 },
  { painted: 2, pointer: `you-${FIRST + 1}`, press: true, ms: 280 },
  { painted: 3, pointer: `you-${FIRST + 2}`, press: true, ms: 280 },
  { painted: 4, pointer: `you-${LAST}`, press: true, ms: 280 },
  { painted: 4, pointer: `you-${LAST}`, ms: 600 },
  { painted: 4, pointer: 'group-5', hover: 5, ms: 2300 },
  { painted: 4, pointer: 'group-3', hover: 3, ms: 2700 },
  { painted: 4, pointer: 'rest', ms: 700 },
  { painted: 0, pointer: 'rest', ms: 700 },
];

/** Reduced motion: your four slots painted, the pointer on the group's 10:30, its card open: everyone's free. */
const FINAL: Step = { painted: 4, pointer: 'group-3', hover: 3, ms: 0 };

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
 * Puts the drawn pointer on its slot, the cell marked with its spot in `data-spot`, and the card above the hovered
 * slot (below it if there's no room), measured against the board so both land right at any tile size. Measured again
 * when the tile resizes. The transition switches on once the first place is set, so the pointer doesn't fly in.
 */
function usePlacement(board: RefObject<HTMLDivElement | null>, spot: Spot, hover: number | undefined) {
  useLayoutEffect(() => {
    const node = board.current;
    if (!node) return;
    const place = () => {
      const box = node.getBoundingClientRect();
      // In case the tile is drawn scaled: positions are set in the board's own pixels
      const scale = box.width / node.offsetWidth || 1;
      const local = (element: Element) => {
        const rect = element.getBoundingClientRect();
        return {
          x: (rect.left - box.left) / scale,
          y: (rect.top - box.top) / scale,
          width: rect.width / scale,
          height: rect.height / scale,
        };
      };
      let x = node.offsetWidth - 44;
      let y = 18;
      const target = spot === 'rest' ? null : node.querySelector(`[data-spot="${spot}"]`);
      if (target) {
        const cell = local(target);
        x = cell.x + cell.width * 0.55;
        y = cell.y + cell.height * 0.5;
      }
      node.style.setProperty('--px', `${Math.round(x)}px`);
      node.style.setProperty('--py', `${Math.round(y)}px`);

      const card = node.querySelector<HTMLElement>('[data-card]');
      const hovered = hover === undefined ? null : node.querySelector(`[data-spot="group-${hover}"]`);
      if (card && hovered) {
        const cell = local(hovered);
        const left = Math.min(
          Math.max(cell.x + cell.width / 2 - card.offsetWidth / 2, 8),
          node.offsetWidth - card.offsetWidth - 8,
        );
        let top = cell.y - card.offsetHeight - 8;
        if (top < 8) top = cell.y + cell.height + 8;
        node.style.setProperty('--cx', `${Math.round(left)}px`);
        node.style.setProperty('--cy', `${Math.round(top)}px`);
      }
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    const frame = requestAnimationFrame(() => node.setAttribute('data-ready', ''));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [board, spot, hover]);
}

/** Who's free in one of Wednesday's slots, as the card over the pointer lists them: the free first, the busy struck out. */
function Who({ slot, painted }: { slot: number; painted: number }) {
  const people = [
    { name: 'Maya (you)', photo: maya, free: yours(WED, slot, painted) },
    ...OTHERS.map((person) => ({ name: person.name, photo: person.photo, free: isFree(person.free, WED, slot) })),
  ].sort((a, b) => Number(b.free) - Number(a.free));
  const count = people.filter((person) => person.free).length;

  return (
    <div className={styles.who} data-card data-inspect="availability-grid-who">
      <span className={styles.whoHead}>
        <span className={styles.whoTitle}>
          {count === people.length ? 'Everyone’s free' : `${count} of ${people.length} free`}
        </span>
        <span className={styles.whoTime}>Wed {slotTime(slot)}</span>
      </span>
      <span className={styles.people}>
        {people.map((person) => (
          <span key={person.name} className={styles.person} data-busy={!person.free || undefined}>
            <img className={styles.face} src={person.photo} alt="" width={16} height={16} />
            {person.name}
          </span>
        ))}
      </span>
    </div>
  );
}

/**
 * Availability grid: a group scheduling poll in the style of the classic when-are-you-free sites. Your grid on the
 * left, days across and half hours down, where you drag over the times you're free; the group's on the right, darker
 * where more people are free, with a card that lists who when you hover a slot. The loop paints Wednesday morning and
 * finds the half hours that suit all five.
 */
export function AvailabilityGrid() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const board = useRef<HTMLDivElement>(null);
  usePlacement(board, step.pointer, step.hover);

  return (
    <div ref={ref} className={styles.tile} data-press={step.press || undefined} data-still={final || undefined}>
      <div ref={board} className={styles.board} data-inspect="availability-grid">
        <div className={styles.header}>
          <span className={styles.title}>Roadmap review</span>
          <span className={styles.subtitle}>5 invited · drag over the times you’re free</span>
        </div>

        <div className={styles.panels}>
          <div className={styles.panel} data-inspect="availability-grid-yours">
            <span className={styles.panelTitle}>Your availability</span>
            <span className={styles.legend}>
              <span className={styles.swatch} />
              Busy
              <span className={styles.swatch} data-free />
              Free
            </span>
            <div className={styles.grid}>
              <div className={styles.times} data-inspect="availability-grid-times">
                {SLOTS.map((slot) => (
                  <span key={slot} className={styles.time}>
                    {slot % 2 === 0 && hourLabel(slot)}
                  </span>
                ))}
              </div>
              {DAYS.map((day, index) => (
                <div key={day.name} className={styles.day} data-edge={day.edge || undefined}>
                  <span className={styles.dayHead}>
                    <span className={styles.weekday}>{day.name}</span>
                    <span className={styles.date}>{day.date}</span>
                  </span>
                  {SLOTS.map((slot) => {
                    const free = yours(index, slot, step.painted);
                    const reachable = index === WED && slot >= FIRST && slot <= LAST;
                    return (
                      <span
                        key={slot}
                        className={styles.cell}
                        data-free={free || undefined}
                        data-spot={reachable ? `you-${slot}` : undefined}
                        data-inspect={free ? 'availability-grid-free' : undefined}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className={styles.panel} data-inspect="availability-grid-group">
            <span className={styles.panelTitle}>Group’s availability</span>
            <span className={styles.legend} data-inspect="availability-grid-scale">
              0/5
              <span className={styles.scale}>
                {[0, 1, 2, 3, 4, 5].map((level) => (
                  <span key={level} className={styles.swatch} data-level={level} />
                ))}
              </span>
              5/5
            </span>
            <div className={styles.grid}>
              {DAYS.map((day, index) => (
                <div key={day.name} className={styles.day} data-edge={day.edge || undefined}>
                  <span className={styles.dayHead}>
                    <span className={styles.weekday}>{day.name}</span>
                    <span className={styles.date}>{day.date}</span>
                  </span>
                  {SLOTS.map((slot) => {
                    const count = countAt(index, slot, step.painted);
                    return (
                      <span
                        key={slot}
                        className={styles.cell}
                        data-level={count}
                        data-hovered={(index === WED && slot === step.hover) || undefined}
                        data-spot={index === WED ? `group-${slot}` : undefined}
                        data-inspect={count === 5 ? 'availability-grid-best' : undefined}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {step.hover !== undefined && <Who key={step.hover} slot={step.hover} painted={step.painted} />}

        <svg className={styles.pointer} viewBox="0 0 14 20" aria-hidden="true">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
      </div>
    </div>
  );
}
