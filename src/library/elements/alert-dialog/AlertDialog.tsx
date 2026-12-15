import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import styles from './AlertDialog.module.css';

/** Glyphs in the style of SF Symbols, on a 24px grid, drawn white on their colored circles. */
const GLYPHS = {
  today:
    'M6 5.5h12A1.5 1.5 0 0 1 19.5 7v11a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V7A1.5 1.5 0 0 1 6 5.5zM4.5 10h15M8.5 3.5v3M15.5 3.5v3M9 14.5h2',
  scheduled:
    'M6 5.5h12A1.5 1.5 0 0 1 19.5 7v11a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V7A1.5 1.5 0 0 1 6 5.5zM4.5 10h15M8.5 3.5v3M15.5 3.5v3M8.5 14h.01M12 14h.01M15.5 14h.01M8.5 17h.01M12 17h.01',
  all: 'M4.5 13.5l2-6.9A1.5 1.5 0 0 1 8 5.5h8a1.5 1.5 0 0 1 1.5 1.1l2 6.9M4.5 13.5V18A1.5 1.5 0 0 0 6 19.5h12a1.5 1.5 0 0 0 1.5-1.5v-4.5M4.5 13.5h4l1.5 2.5h4l1.5-2.5h4',
  flagged: 'M6.5 20.5v-16M6.5 5c4-2 6.5 2 11.5 0v8.5c-5 2-7.5-2-11.5 0',
  completed: 'M5.5 12.5l4 4 9-9',
  list: 'M10 7h9M10 12h9M10 17h9M5.5 7h.01M5.5 12h.01M5.5 17h.01',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
  trash:
    'M4.5 6.5h15M9.5 6.3V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 14.5 5v1.3M6.5 6.5l.9 12.6a2 2 0 0 0 2 1.9h5.2a2 2 0 0 0 2-1.9l.9-12.6M10 10.5v6.5M14 10.5v6.5',
};

function Glyph({ d }: { d: string }) {
  return (
    <svg className={styles.glyph} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** The smart lists at the top, each a card with its count; Completed only where the screen is tall enough. */
const SMART = [
  { name: 'Today', color: 'blue', glyph: GLYPHS.today, count: 3 },
  { name: 'Scheduled', color: 'red', glyph: GLYPHS.scheduled, count: 7 },
  { name: 'All', color: 'gray', glyph: GLYPHS.all, count: 36 },
  { name: 'Flagged', color: 'orange', glyph: GLYPHS.flagged, count: 2 },
  { name: 'Completed', color: 'slate', glyph: GLYPHS.completed },
];

/** The lists under My Lists; their counts add up to All. */
const LISTS = [
  { name: 'Groceries', color: 'green', count: 12 },
  { name: 'Book club', color: 'purple', count: 4 },
  { name: 'Trip to Lisbon', color: 'blue', count: 9 },
  { name: 'Home', color: 'orange', count: 6 },
  { name: 'Work', color: 'red', count: 5 },
];

/** The list the loop deletes: second, so it stays clear of the alert on every screen. */
const TARGET = LISTS[1];

/** How far the row slides to show its swipe action. */
const SWIPE = 74;

/** Where the finger is: on the row as it starts to swipe, where the swipe ends, or on a button. */
type Spot = 'grab' | 'swiped' | 'trash' | 'cancel' | 'delete';

/**
 * One beat of the loop: where the finger is, whether it's down and dragging, whether the row is swiped open, whether
 * the alert is up, whether the list has been deleted, whether the screen is dipped to start over, and how long the
 * beat lasts.
 */
type Step = {
  finger?: Spot;
  down?: boolean;
  drag?: boolean;
  swiped?: boolean;
  open?: boolean;
  deleted?: boolean;
  dip?: boolean;
  ms: number;
};

/**
 * A finger swipes Book club open and taps its trash: the alert springs in over the dimmed screen. The finger taps
 * Cancel; the alert fades and the row closes, nothing deleted. It swipes again, taps the trash again, and this time
 * Delete: the alert fades and the row folds away, taking its four reminders out of All. The screen dips and the list
 * is back for the next round.
 */
const STEPS: Step[] = [
  { ms: 1100 },
  { finger: 'grab', down: true, ms: 180 },
  { finger: 'swiped', down: true, drag: true, swiped: true, ms: 420 },
  { finger: 'swiped', swiped: true, ms: 380 },
  { finger: 'trash', down: true, swiped: true, ms: 220 },
  { finger: 'trash', swiped: true, open: true, ms: 1500 },
  { finger: 'cancel', down: true, swiped: true, open: true, ms: 220 },
  { finger: 'cancel', ms: 1000 },
  { finger: 'grab', down: true, ms: 180 },
  { finger: 'swiped', down: true, drag: true, swiped: true, ms: 420 },
  { finger: 'swiped', swiped: true, ms: 300 },
  { finger: 'trash', down: true, swiped: true, ms: 220 },
  { finger: 'trash', swiped: true, open: true, ms: 1300 },
  { finger: 'delete', down: true, swiped: true, open: true, ms: 220 },
  { finger: 'delete', swiped: true, deleted: true, ms: 1700 },
  { swiped: true, deleted: true, dip: true, ms: 320 },
  { dip: true, ms: 80 },
];

/** Reduced motion: the row swiped open and the alert up over the screen, no finger. */
const FINAL: Step = { swiped: true, open: true, ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

type Point = { x: number; y: number };

/**
 * Where the finger goes: the middle of each element marked `data-spot`, and on the row, a point near its right end
 * and the same point a swipe to the left; measured again whenever the screen changes size. Offsets leave transforms
 * out, so the alert, scaled up while it's hidden, measures where it settles.
 */
function useSpots(screen: RefObject<HTMLDivElement | null>) {
  const [spots, setSpots] = useState<Partial<Record<Spot, Point>>>({});

  useLayoutEffect(() => {
    const node = screen.current;
    if (!node) return;
    const measure = () => {
      const next: Partial<Record<Spot, Point>> = {};
      for (const element of node.querySelectorAll<HTMLElement>('[data-spot]')) {
        let x = element.offsetWidth / 2;
        let y = element.offsetHeight / 2;
        for (let part: HTMLElement | null = element; part && part !== node; part = part.offsetParent as HTMLElement) {
          x += part.offsetLeft;
          y += part.offsetTop;
        }
        if (element.dataset.spot === 'row') {
          const grab = x + element.offsetWidth / 2 - 34;
          next.grab = { x: grab, y };
          next.swiped = { x: grab - SWIPE, y };
        } else {
          next[element.dataset.spot as Spot] = { x, y };
        }
      }
      setSpots(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [screen]);

  return spots;
}

/**
 * Alert dialog: a reminders app's lists on an iPhone, after Apple's Reminders in iOS 26, and the alert it shows before
 * a list is deleted. The alert floats in the middle of the dimmed screen as a rounded, translucent panel: a bold
 * question and a line on what deleting means, set left, and two capsule buttons side by side, Cancel and a red Delete.
 * The loop: Book club's trash is tapped and Cancel puts the alert away; tapped again, Delete removes the list.
 */
export function AlertDialog() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const screen = useRef<HTMLDivElement>(null);
  const spots = useSpots(screen);
  const finger = step.finger && spots[step.finger];

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-swiped={step.swiped || undefined}
      data-open={step.open || undefined}
      data-down={step.down ? step.finger : undefined}
      data-drag={step.drag || undefined}
      data-deleted={step.deleted || undefined}
      data-dip={step.dip || undefined}
    >
      <div ref={screen} className={styles.screen}>
        <div className={styles.app}>
          <div className={styles.statusBar}>
            <span className={styles.time}>9:41</span>
            <span className={styles.island} />
            <StatusIcons className={styles.indicators} />
          </div>

          <div className={styles.nav}>
            <span className={styles.glassButton}>
              <Glyph d={GLYPHS.more} />
            </span>
          </div>

          <div className={styles.cards}>
            {SMART.map((list) => (
              <span key={list.name} className={styles.card} data-color={list.color} data-name={list.name}>
                <span className={styles.badge}>
                  <Glyph d={list.glyph} />
                </span>
                {list.count !== undefined && (
                  <span className={styles.count}>
                    {list.name === 'All' && step.deleted ? list.count - TARGET.count : list.count}
                  </span>
                )}
                <span className={styles.cardName}>{list.name}</span>
              </span>
            ))}
          </div>

          <span className={styles.section}>My Lists</span>
          <div className={styles.group}>
            {LISTS.map((list) => {
              const target = list === TARGET;
              return (
                <div
                  key={list.name}
                  className={styles.row}
                  data-target={target || undefined}
                  data-spot={target ? 'row' : undefined}
                >
                  {/* The swipe action, under the row until it slides aside */}
                  {target && (
                    <span className={styles.trash} data-spot="trash" data-inspect="alert-dialog-trigger">
                      <Glyph d={GLYPHS.trash} />
                    </span>
                  )}
                  <span className={styles.rowContent}>
                    <span className={styles.badge} data-color={list.color}>
                      <Glyph d={GLYPHS.list} />
                    </span>
                    <span className={styles.listName}>{list.name}</span>
                    <span className={styles.listCount}>{list.count}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.dimming} data-inspect="alert-dialog-dimming" />

        <div className={styles.layer}>
          <div className={styles.alert} data-inspect="alert-dialog">
            <span className={styles.title} data-inspect="alert-dialog-title">
              Delete list “{TARGET.name}”?
            </span>
            <span className={styles.message} data-inspect="alert-dialog-message">
              This will delete all reminders in this list.
            </span>
            <div className={styles.buttons}>
              <span className={styles.button} data-spot="cancel" data-inspect="alert-dialog-cancel">
                Cancel
              </span>
              <span
                className={`${styles.button} ${styles.destructive}`}
                data-spot="delete"
                data-inspect="alert-dialog-destructive"
              >
                Delete
              </span>
            </div>
          </div>
        </div>

        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span
          className={styles.finger}
          data-shown={step.down || undefined}
          style={finger && { translate: `${finger.x}px ${finger.y}px` }}
        />
      </div>
    </div>
  );
}
