import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import clara from '../photos/clara.webp';
import erik from '../photos/erik.webp';
import imani from '../photos/imani.webp';
import kofi from '../photos/kofi.webp';
import maya from '../photos/maya.webp';
import noah from '../photos/noah.webp';
import rosa from '../photos/rosa.webp';
import styles from './Popover.module.css';

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  chevron: 'M9 6l6 6-6 6',
  down: 'M7 10l5 5 5-5',
  filter: 'M4 7h16M7 12h10M10 17h4',
  display: 'M4 7h9M17 7h3M15 5v4M4 17h3M11 17h9M9 15v4',
  list: 'M4 6.5h16M4 12h16M4 17.5h16',
  board: 'M5 4.5h4a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1zM15 4.5h4a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

type Priority = 'urgent' | 'high' | 'medium' | 'low';
type Status = 'backlog' | 'todo' | 'progress' | 'done';
type Label = 'Bug' | 'Feature' | 'Design';

type Issue = {
  id: string;
  title: string;
  priority: Priority;
  status: Status;
  label: Label;
  photo: string;
  created: string;
};

/** The team's active issues, by priority; the two done ones show only with completed issues on. */
const ISSUES: Issue[] = [
  {
    id: 'HAL-231',
    title: 'Checkout fails on saved cards',
    priority: 'urgent',
    status: 'progress',
    label: 'Bug',
    photo: rosa,
    created: 'Nov 12',
  },
  {
    id: 'HAL-219',
    title: 'Show tax before the payment step',
    priority: 'high',
    status: 'done',
    label: 'Feature',
    photo: kofi,
    created: 'Nov 3',
  },
  {
    id: 'HAL-228',
    title: 'Search ignores accents',
    priority: 'high',
    status: 'todo',
    label: 'Bug',
    photo: noah,
    created: 'Nov 10',
  },
  {
    id: 'HAL-206',
    title: 'Empty state for saved views',
    priority: 'medium',
    status: 'done',
    label: 'Design',
    photo: maya,
    created: 'Oct 28',
  },
  {
    id: 'HAL-225',
    title: 'Invite link expires too soon',
    priority: 'medium',
    status: 'todo',
    label: 'Bug',
    photo: erik,
    created: 'Nov 8',
  },
  {
    id: 'HAL-223',
    title: 'Crash when a photo is too large',
    priority: 'medium',
    status: 'progress',
    label: 'Bug',
    photo: imani,
    created: 'Nov 7',
  },
  {
    id: 'HAL-217',
    title: 'Tidy up the settings page',
    priority: 'low',
    status: 'backlog',
    label: 'Design',
    photo: clara,
    created: 'Nov 2',
  },
];

/** Priority as issue trackers draw it: three bars, as many filled as it's high, or a red square for urgent. */
function PriorityIcon({ priority }: { priority: Priority }) {
  if (priority === 'urgent') {
    return (
      <svg className={styles.priority} data-priority="urgent" viewBox="0 0 16 16" aria-hidden="true">
        <rect x="1.5" y="1.5" width="13" height="13" rx="3" />
        <path d="M8 4.6v4.2M8 11.2v.1" />
      </svg>
    );
  }
  const filled = { high: 3, medium: 2, low: 1 }[priority];
  return (
    <svg className={styles.priority} viewBox="0 0 16 16" aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <rect
          key={bar}
          x={2 + bar * 4.5}
          y={10 - bar * 3}
          width="3"
          height={4 + bar * 3}
          rx="1"
          data-filled={bar < filled || undefined}
        />
      ))}
    </svg>
  );
}

/** Status as a circle: dashed for backlog, empty to do, half full in progress, a check when done. */
function StatusIcon({ status }: { status: Status }) {
  return (
    <svg className={styles.status} data-status={status} viewBox="0 0 14 14" aria-hidden="true">
      <circle className={styles.statusRing} cx="7" cy="7" r="5.5" />
      {status === 'progress' && <path className={styles.statusFill} d="M7 3.5a3.5 3.5 0 0 1 0 7z" />}
      {status === 'done' && <path className={styles.statusCheck} d="M4.6 7.2l1.6 1.6 3.2-3.3" />}
    </svg>
  );
}

/** Where the pointer is: resting on the list, on Display, on the switch, or on an empty bit of the header. */
type Spot = 'rest' | 'trigger' | 'switch' | 'outside';

/**
 * One beat of the loop: where the pointer is, whether the popover is open, whether the switch has been clicked this
 * round, whether the pointer is pressing, and how long the beat lasts.
 */
type Step = { at: Spot; open: boolean; toggled: boolean; press?: boolean; ms: number };

/**
 * The pointer clicks Display and the popover opens under it, its arrow on the button. The pointer clicks the
 * switch, and the done issues join the list behind at once; then it clicks an empty bit of the header and the popover
 * closes. Each round flips the switch the other way, so completed issues come and go.
 */
const STEPS: Step[] = [
  { at: 'rest', open: false, toggled: false, ms: 1000 },
  { at: 'trigger', open: false, toggled: false, ms: 700 },
  { at: 'trigger', open: false, toggled: false, press: true, ms: 140 },
  { at: 'trigger', open: true, toggled: false, ms: 800 },
  { at: 'switch', open: true, toggled: false, ms: 700 },
  { at: 'switch', open: true, toggled: false, press: true, ms: 140 },
  { at: 'switch', open: true, toggled: true, ms: 1500 },
  { at: 'outside', open: true, toggled: true, ms: 750 },
  { at: 'outside', open: true, toggled: true, press: true, ms: 140 },
  { at: 'outside', open: false, toggled: true, ms: 900 },
  { at: 'rest', open: false, toggled: true, ms: 900 },
];

/** Reduced motion: the popover open, completed issues just switched on, the pointer on the switch. */
const FINAL = STEPS.findIndex((step) => step.at === 'switch' && step.toggled);

function useLoop(playing: boolean, final: boolean) {
  const [position, setPosition] = useState({ index: 0, round: 0 });

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(
      () =>
        setPosition(({ index, round }) =>
          index + 1 < STEPS.length ? { index: index + 1, round } : { index: 0, round: round + 1 },
        ),
      STEPS[position.index].ms,
    );
    return () => window.clearTimeout(id);
  }, [position, playing, final]);

  return final ? { step: STEPS[FINAL], round: 0 } : { step: STEPS[position.index], round: position.round };
}

type Box = { x: number; y: number; width: number; height: number };

/**
 * Where the pointer's stops are: the box of each element marked `data-spot`, measured again whenever the tile changes
 * size, and the tile's own size for the resting spot. Offsets leave transforms out, so the popover, scaled down
 * while it's closed, measures where it will be once it's open.
 */
function useSpots(scene: RefObject<HTMLDivElement | null>) {
  const [spots, setSpots] = useState<{ width: number; height: number; boxes: Partial<Record<Spot, Box>> }>();

  useLayoutEffect(() => {
    const node = scene.current;
    if (!node) return;
    const measure = () => {
      const boxes: Partial<Record<Spot, Box>> = {};
      for (const element of node.querySelectorAll<HTMLElement>('[data-spot]')) {
        let x = 0;
        let y = 0;
        for (let part: HTMLElement | null = element; part && part !== node; part = part.offsetParent as HTMLElement) {
          x += part.offsetLeft;
          y += part.offsetTop;
        }
        boxes[element.dataset.spot as Spot] = { x, y, width: element.offsetWidth, height: element.offsetHeight };
      }
      setSpots({ width: node.clientWidth, height: node.clientHeight, boxes });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [scene]);

  return spots;
}

/** Where the pointer's tip goes: on Display, below its label; on the switch, its middle; elsewhere, the spot's middle. */
function pointerAt(spot: Spot, spots: NonNullable<ReturnType<typeof useSpots>>) {
  const box = spot === 'rest' ? undefined : spots.boxes[spot];
  if (!box) return { x: spots.width * 0.3, y: spots.height * 0.78 };
  if (spot === 'trigger') return { x: box.x + box.width - 24, y: box.y + box.height - 8 };
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * Popover: an issue tracker's list with its display options, after Linear's Display popover. Display opens a small
 * panel anchored under it, its arrow on the button: a List or Board choice, the ordering and a switch for completed
 * issues, each applied the moment it changes. The loop: the pointer opens it, flips the switch so the list behind
 * changes, and clicks outside to close it.
 */
export function Popover() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { step, round } = useLoop(playing, final);
  const scene = useRef<HTMLDivElement>(null);
  const spots = useSpots(scene);
  const pointer = spots && pointerAt(step.at, spots);
  const showCompleted = step.toggled !== (round % 2 === 1);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-at={step.at}
      data-open={step.open || undefined}
      data-press={step.press || undefined}
      data-on={showCompleted || undefined}
    >
      <div ref={scene} className={styles.scene}>
        <div className={styles.app}>
          <header className={styles.header}>
            <span className={styles.crumb}>
              <span className={styles.teamIcon}>P</span>
              Product
              <Icon d={ICONS.chevron} className={`${styles.icon} ${styles.small}`} />
            </span>
            <span className={styles.pageTitle}>Active issues</span>
            {/* An empty bit of the header, where the click that closes the popover lands */}
            <span className={styles.outside} data-spot="outside" />
            <span className={styles.headerButton}>
              <Icon d={ICONS.filter} />
              Filter
            </span>
            <span className={styles.anchor}>
              <span className={styles.trigger} data-spot="trigger" data-inspect="popover-trigger">
                <Icon d={ICONS.display} />
                Display
              </span>
              <div className={styles.popover} role="dialog" aria-label="Display options" data-inspect="popover">
                <span className={styles.arrow} data-inspect="popover-arrow" />
                <div className={styles.segmented} data-inspect="popover-segmented">
                  <span className={styles.segmentActive}>
                    <Icon d={ICONS.list} />
                    List
                  </span>
                  <span className={styles.segment}>
                    <Icon d={ICONS.board} />
                    Board
                  </span>
                </div>
                <div className={styles.option}>
                  Ordering
                  <span className={styles.select} data-inspect="popover-select">
                    Priority
                    <Icon d={ICONS.down} className={`${styles.icon} ${styles.small}`} />
                  </span>
                </div>
                <div className={styles.option}>
                  Show completed issues
                  <span className={styles.switch} data-spot="switch" data-inspect="popover-switch" />
                </div>
              </div>
            </span>
          </header>

          <div className={styles.list}>
            {ISSUES.map((issue) => (
              <div key={issue.id} className={styles.row} data-done={issue.status === 'done' || undefined}>
                <PriorityIcon priority={issue.priority} />
                <span className={styles.id}>{issue.id}</span>
                <StatusIcon status={issue.status} />
                <span className={styles.title}>{issue.title}</span>
                <span className={styles.label} data-label={issue.label}>
                  {issue.label}
                </span>
                <img className={styles.avatar} src={issue.photo} alt="" width={18} height={18} />
                <span className={styles.created}>{issue.created}</span>
              </div>
            ))}
          </div>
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
