import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import clara from '../photos/clara.webp';
import noah from '../photos/noah.webp';
import styles from './CoachMarks.module.css';

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  home: 'M4 10.5L12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z',
  inbox:
    'M3.5 13.5l2.4-7.1A2 2 0 0 1 7.8 5h8.4a2 2 0 0 1 1.9 1.4l2.4 7.1M3.5 13.5V18a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5v-4.5M3.5 13.5h4.3l1.4 2.5h5.6l1.4-2.5h4.3',
  page: 'M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20V4a.5.5 0 0 1 .5-.5zM14 3.5V8h4',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
  star: 'M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z',
  check: 'M6 12.5l4 4 8-8.5',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** The tour's three stops, in order; each points at the element marked with its number. */
const TOUR = [
  { title: 'Create a page', text: 'Start a doc, a wiki or a task list. Pages can live inside other pages.' },
  { title: 'Share with your team', text: 'Invite people to edit, comment or just read along.' },
  { title: 'Type / for anything', text: 'Add headings, to-dos, tables and more from one menu.' },
];

/** Where the pointer is: resting on the page, on the beacon, or on the card's Next (Done on the last stop). */
type Spot = 'rest' | 'beacon' | 'next';

/**
 * One beat of the loop: where the pointer is, which stop the tour is at (0 before it starts and after it ends),
 * whether the beacon is out, whether the pointer is pressing, and how long the beat lasts.
 */
type Step = { at: Spot; stop: number; beacon: boolean; press?: boolean; ms: number };

/**
 * The beacon pulses on New page. The pointer clicks it and the tour starts: the page dims around a spotlight on New
 * page, with a card beside it. Next moves the spotlight and the card to Share, then to the page's empty line; Done
 * ends the tour, the dimming lifts, and after a pause the beacon comes back for the next round.
 */
const STEPS: Step[] = [
  { at: 'rest', stop: 0, beacon: true, ms: 1400 },
  { at: 'beacon', stop: 0, beacon: true, ms: 700 },
  { at: 'beacon', stop: 0, beacon: true, press: true, ms: 140 },
  { at: 'beacon', stop: 1, beacon: true, ms: 1200 },
  { at: 'next', stop: 1, beacon: true, ms: 800 },
  { at: 'next', stop: 1, beacon: true, press: true, ms: 140 },
  { at: 'next', stop: 2, beacon: false, ms: 900 },
  { at: 'next', stop: 2, beacon: false, ms: 1100 },
  { at: 'next', stop: 2, beacon: false, press: true, ms: 140 },
  { at: 'next', stop: 3, beacon: false, ms: 900 },
  { at: 'next', stop: 3, beacon: false, ms: 1000 },
  { at: 'next', stop: 3, beacon: false, press: true, ms: 140 },
  { at: 'next', stop: 0, beacon: false, ms: 700 },
  { at: 'rest', stop: 0, beacon: false, ms: 900 },
];

/** Reduced motion: the tour's first stop, its card out, the beacon still on New page and the pointer on Next. */
const FINAL = STEPS.findIndex((step) => step.at === 'next' && step.stop === 1 && !step.press);

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return STEPS[final ? FINAL : index];
}

type Box = { x: number; y: number; width: number; height: number };
type Point = { x: number; y: number };

/** Where everything that follows the tour goes, worked out from where the stops and the card are. */
type Geometry = {
  width: number;
  height: number;
  beacon: Point;
  spotlight: Box;
  card: { left: number; top: number; below: boolean; arrow: number };
  next: Point;
};

/** An element's box within the scene; offsets leave transforms out. */
function boxOf(element: HTMLElement, scene: HTMLElement): Box {
  let x = 0;
  let y = 0;
  for (let part: HTMLElement | null = element; part && part !== scene; part = part.offsetParent as HTMLElement) {
    x += part.offsetLeft;
    y += part.offsetTop;
  }
  return { x, y, width: element.offsetWidth, height: element.offsetHeight };
}

/** The element a stop points at: of the ones marked with its number, the one laid out at this size. */
function stopBox(scene: HTMLElement, stop: number) {
  const elements = [...scene.querySelectorAll<HTMLElement>(`[data-stop="${stop}"]`)];
  const element = elements.find((candidate) => candidate.offsetWidth > 0);
  return element && boxOf(element, scene);
}

const GAP = 12;
const MARGIN = 12;

/**
 * Measures the stops and the card, and places the spotlight on the current stop (the first before the tour starts),
 * the card under it or, where there's no room, above it, and the beacon on the first stop. Measures again whenever
 * the stop changes, since the card's text and size change with it, and whenever the tile changes size.
 */
function useGeometry(
  scene: RefObject<HTMLDivElement | null>,
  card: RefObject<HTMLDivElement | null>,
  next: RefObject<HTMLSpanElement | null>,
  stop: number,
) {
  const [geometry, setGeometry] = useState<Geometry>();

  useLayoutEffect(() => {
    const node = scene.current;
    const panel = card.current;
    const button = next.current;
    if (!node || !panel || !button) return;

    const measure = () => {
      const first = stopBox(node, 1);
      const target = stopBox(node, stop);
      if (!first || !target) return;
      const width = node.clientWidth;
      const height = node.clientHeight;
      const cardWidth = panel.offsetWidth;
      const cardHeight = panel.offsetHeight;
      const center = target.x + target.width / 2;
      const below = target.y + target.height + GAP + cardHeight + MARGIN <= height;
      const left = Math.min(Math.max(center - 40, MARGIN), width - cardWidth - MARGIN);
      const top = below ? target.y + target.height + GAP : target.y - GAP - cardHeight;
      // A wide row gets the beacon at its end, a small button on its corner
      const beacon =
        first.width > 60
          ? { x: first.x + first.width - 16, y: first.y + first.height / 2 }
          : { x: first.x + first.width - 3, y: first.y + 3 };

      setGeometry({
        width,
        height,
        beacon,
        spotlight: { x: target.x - 4, y: target.y - 4, width: target.width + 8, height: target.height + 8 },
        card: { left, top, below, arrow: Math.min(Math.max(center - left - 6, 16), cardWidth - 28) },
        next: {
          x: left + button.offsetLeft + button.offsetWidth - 12,
          y: top + button.offsetTop + button.offsetHeight - 7,
        },
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [scene, card, next, stop]);

  return geometry;
}

function pointerAt(spot: Spot, geometry: Geometry) {
  if (spot === 'beacon') return geometry.beacon;
  if (spot === 'next') return geometry.next;
  return { x: geometry.width * 0.62, y: geometry.height * 0.82 };
}

/** The docs app behind the tour: the workspace's sidebar where there's room, the page's top bar and the page. */
function DocsApp() {
  return (
    <div className={styles.app}>
      <aside className={styles.sidebar}>
        <span className={styles.workspace}>
          <span className={styles.workspaceLogo}>M</span>
          Margin
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.search} />
          Search
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.home} />
          Home
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.inbox} />
          Inbox
        </span>
        <span className={styles.navItem} data-stop="1">
          <Icon d={ICONS.plus} />
          New page
        </span>
        <span className={styles.navLabel}>Pages</span>
        <span className={styles.navItem} aria-current="page">
          <Icon d={ICONS.page} />
          Q1 roadmap
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.page} />
          Meeting notes
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.page} />
          Reading list
        </span>
      </aside>

      <div className={styles.main}>
        <div className={styles.topBar}>
          <span className={styles.menu}>
            <Icon d={ICONS.menu} />
          </span>
          <span className={styles.newButton} data-stop="1">
            <Icon d={ICONS.plus} />
          </span>
          <span className={styles.crumb}>Q1 roadmap</span>
          <span className={styles.edited}>Edited 2h ago</span>
          <span className={styles.faces}>
            <img src={clara} alt="" width={22} height={22} />
            <img src={noah} alt="" width={22} height={22} />
          </span>
          <span className={styles.share} data-stop="2">
            Share
          </span>
          <span className={styles.topIcon}>
            <Icon d={ICONS.more} />
          </span>
        </div>

        <div className={styles.page}>
          <span className={styles.pageTitle}>Q1 roadmap</span>
          <span className={styles.paragraph}>Three bets for the quarter, in the order we plan to ship them.</span>
          <span className={styles.todo} data-done>
            <span className={styles.checkbox}>
              <Icon d={ICONS.check} className={styles.checkIcon} />
            </span>
            Interview five customers
          </span>
          <span className={styles.todo}>
            <span className={styles.checkbox} />
            Draft the pricing page
          </span>
          <span className={styles.todo}>
            <span className={styles.checkbox} />
            Plan the launch email
          </span>
          <span className={styles.placeholder} data-stop="3">
            Type / for commands
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Coach marks: a first-run tour of a docs app laid out like Notion, its cards in the shape of the in-app tours of
 * web apps such as Ditto. A beacon pulses on New page; clicked, it starts the tour, which dims the app around a
 * spotlight on one control at a time and explains it in a card: the step out of three, a title, a line of text, Back
 * and Next, and Skip. The loop: the beacon is clicked, Next moves the spotlight and the card from New page to Share
 * to the page, and Done ends the tour.
 */
export function CoachMarks() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const scene = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLSpanElement>(null);
  // The card keeps the last stop's words while it fades out after Done, and goes back to the first while the beacon
  // waits, out of sight
  const [shown, setShown] = useState(1);
  const wanted = step.stop > 0 ? step.stop : step.beacon ? 1 : shown;
  if (wanted !== shown) setShown(wanted);
  const geometry = useGeometry(scene, card, next, shown);
  const pointer = geometry && pointerAt(step.at, geometry);
  const stop = TOUR[shown - 1];

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-at={step.at}
      data-touring={step.stop > 0 || undefined}
      data-beacon={step.beacon || undefined}
      data-press={step.press || undefined}
      data-paused={!playing || undefined}
      data-still={final || undefined}
      data-ready={geometry ? true : undefined}
    >
      <div ref={scene} className={styles.scene}>
        <DocsApp />

        <span
          className={styles.beacon}
          data-inspect="coach-marks-beacon"
          style={geometry && { translate: `${geometry.beacon.x}px ${geometry.beacon.y}px` }}
        >
          <span className={styles.beaconRing} />
        </span>

        <span
          className={styles.spotlight}
          data-inspect="coach-marks-spotlight"
          style={
            geometry && {
              translate: `${geometry.spotlight.x}px ${geometry.spotlight.y}px`,
              width: geometry.spotlight.width,
              height: geometry.spotlight.height,
            }
          }
        />

        <div
          ref={card}
          className={styles.card}
          data-below={geometry?.card.below ?? true}
          role="dialog"
          aria-label={stop.title}
          data-inspect="coach-marks"
          style={
            geometry &&
            ({
              translate: `${geometry.card.left}px ${geometry.card.top}px`,
              '--arrow': `${geometry.card.arrow}px`,
            } as CSSProperties)
          }
        >
          <span className={styles.cardHead}>
            <span className={styles.progress} data-inspect="coach-marks-progress">
              {shown} of {TOUR.length}
            </span>
            <span className={styles.skip} data-inspect="coach-marks-skip">
              Skip tour
            </span>
          </span>
          <span className={styles.cardTitle}>{stop.title}</span>
          <span className={styles.cardText}>{stop.text}</span>
          <span className={styles.cardButtons} data-inspect="coach-marks-buttons">
            <span className={styles.back} data-disabled={shown === 1 || undefined}>
              Back
            </span>
            <span ref={next} className={styles.next}>
              {shown === TOUR.length ? 'Done' : 'Next'}
            </span>
          </span>
        </div>

        {pointer && (
          <svg
            className={styles.pointer}
            viewBox="0 0 14 20"
            style={{ translate: `${pointer.x - 1}px ${pointer.y - 1}px` }}
            aria-hidden="true"
          >
            <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
          </svg>
        )}
      </div>
    </div>
  );
}
