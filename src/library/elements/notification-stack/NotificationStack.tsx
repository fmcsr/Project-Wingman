import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import beach from '../photos/beach.webp';
import sofia from '../photos/sofia.webp';
import styles from './NotificationStack.module.css';

/**
 * Where the loop is. Two messages arrive one after the other and stack; a finger taps the stack and it opens into a
 * list; the finger swipes the older message left, past its actions, and it's cleared; the last one fades to start over.
 */
type Phase = 'rest' | 'one' | 'two' | 'press' | 'open' | 'grab' | 'swipe' | 'clear' | 'cleared' | 'fade';

const STEPS: { phase: Phase; ms: number }[] = [
  { phase: 'rest', ms: 1000 },
  { phase: 'one', ms: 1300 },
  { phase: 'two', ms: 1400 },
  { phase: 'press', ms: 260 },
  { phase: 'open', ms: 1300 },
  { phase: 'grab', ms: 260 },
  { phase: 'swipe', ms: 1000 },
  { phase: 'clear', ms: 380 },
  { phase: 'cleared', ms: 1500 },
  { phase: 'fade', ms: 600 },
];

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean): Phase {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing]);

  // The still picture: the group open, the older message swiped to show its actions
  return final ? 'swipe' : STEPS[index].phase;
}

/**
 * A place in the list, counted up from its bottom edge: whole notifications, peeks of the ones stacked behind,
 * gaps between groups and gaps between rows of an open group. The stylesheet holds each one's size.
 */
type Slot = { h: number; peek?: number; gap?: number; row?: number };

function bottomOf({ h, peek = 0, gap = 0, row = 0 }: Slot) {
  return `calc(${h} * var(--h) + ${peek} * var(--peek) + ${gap} * var(--gap) + ${row} * var(--row))`;
}

/** Chatter's group sits on Cadence's, which is one notification with one peek under it, and a gap above that. */
const BASE: Slot = { h: 1, peek: 1, gap: 1 };

/** How a notification shows: not yet (or no longer), in full, as a peek behind a newer one, swiped, or swiped away. */
type Look = 'hidden' | 'shown' | 'peek' | 'swiped' | 'gone';

const OPEN: Phase[] = ['open', 'grab', 'swipe', 'clear'];

/** The older message: first on its own, then tucked behind the newer one, then a row of the open group. */
function olderAt(phase: Phase): Look {
  if (phase === 'one' || phase === 'open' || phase === 'grab') return 'shown';
  if (phase === 'two' || phase === 'press') return 'peek';
  if (phase === 'swipe') return 'swiped';
  if (phase === 'clear') return 'gone';
  return 'hidden';
}

/** The newer message: it lands on top of the older one, rises above it when the group opens, and drops into its place. */
function newerAt(phase: Phase): { look: Look; slot: Slot } {
  if (phase === 'rest' || phase === 'one') return { look: 'hidden', slot: { ...BASE, peek: 2 } };
  if (phase === 'two' || phase === 'press') return { look: 'shown', slot: { ...BASE, peek: 2 } };
  if (OPEN.includes(phase)) return { look: 'shown', slot: { ...BASE, h: 2, row: 1 } };
  return { look: phase === 'fade' ? 'hidden' : 'shown', slot: BASE };
}

/** Where the finger is, and whether it's down: on the stack, then on the older message's right, then dragging it. */
function fingerAt(phase: Phase): { at: string; slot: Slot; down: boolean } {
  if (phase === 'press' || phase === 'open') return { at: 'stack', slot: { ...BASE, h: 1.5, peek: 2 }, down: phase === 'press' };
  return {
    at: phase === 'swipe' ? 'swiped' : phase === 'clear' || phase === 'cleared' ? 'away' : 'row',
    slot: { ...BASE, h: 1.5 },
    down: phase === 'grab' || phase === 'swipe' || phase === 'clear',
  };
}

/** Chatter's mark, a speech bubble, and Cadence's, a C that stops short of closing with a dot where it would. */
const CHATTER_MARK = 'M12 6c-3.9 0-7 2.5-7 5.6 0 1.8 1 3.4 2.6 4.4l-.6 2.6 3-1.5c.6.1 1.3.2 2 .2 3.9 0 7-2.5 7-5.7S15.9 6 12 6z';

function CadenceIcon() {
  return (
    <span className={styles.appIcon} data-tone="cadence">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path className={styles.markStroke} d="M16.4 8.4a5.2 5.2 0 1 0 0 7.2" />
        <circle cx="16.6" cy="12" r="1.6" />
      </svg>
    </span>
  );
}

/** A message shows who sent it, with the app's icon on the corner of their photo. */
function SenderIcon() {
  return (
    <span className={styles.avatar}>
      <img src={sofia} alt="" />
      <span className={styles.appBadge}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={CHATTER_MARK} />
        </svg>
      </span>
    </span>
  );
}

type NotificationProps = {
  icon: ReactNode;
  title: string;
  body: string;
  time: string;
  look: Look;
  slot: Slot;
  /** Newer notifications in a group cover older ones. */
  layer: number;
};

/**
 * One notification: a frosted platter with the icon, the title and time, and one line of the message. Tucked behind a
 * newer one, only its bottom edge shows, and that edge is what's inspected.
 */
function Notification({ icon, title, body, time, look, slot, layer }: NotificationProps) {
  return (
    <span
      className={styles.platter}
      data-look={look}
      data-inspect={look === 'peek' ? 'notification-stack-stacked' : 'notification-stack-notification'}
      style={{ '--bottom': bottomOf(slot), zIndex: layer } as CSSProperties}
    >
      <span className={styles.content}>
        {icon}
        <span className={styles.text}>
          <span className={styles.titleRow}>
            <span className={styles.title}>{title}</span>
            <span className={styles.time}>{time}</span>
          </span>
          <span className={styles.body}>{body}</span>
        </span>
      </span>
    </span>
  );
}

/** Stroke and fill symbols on a 24px grid. */
const CHEVRON_UP = 'M7 14l5-5 5 5';
const CLOSE = 'M8 8l8 8M16 8l-8 8';
const FLASHLIGHT = 'M8.5 3.5h7v2.7l-1.6 2.6v11a1.6 1.6 0 0 1-1.6 1.6h-.6a1.6 1.6 0 0 1-1.6-1.6v-11L8.5 6.2z';
const CAMERA =
  'M4 9a1.8 1.8 0 0 1 1.8-1.8h2.4L9.6 5h4.8l1.4 2.2h2.4A1.8 1.8 0 0 1 20 9v8.2a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 17.2zM12 9.6a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6z';

/**
 * Notification stack: an iPhone's Lock Screen (on a squarer picture, the top of a phone) with notifications at the
 * bottom, grouped by app. Each group shows its newest notification with the older ones tucked behind it, their edges
 * peeking out below. In the loop two messages arrive and stack, a finger taps the stack and it opens into a list
 * under a header with Show Less and Clear, and the finger swipes the older message left past Options and Clear until
 * it's gone.
 */
export function NotificationStack() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const phase = useSteps(playing, final);
  const newer = newerAt(phase);
  const finger = fingerAt(phase);
  const open = OPEN.includes(phase);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-phase={phase}
      data-finger={finger.at}
      data-down={finger.down || undefined}
    >
      <div className={styles.screen}>
        <div className={styles.wallpaper}>
          <img src={beach} alt="" />
        </div>

        <div className={styles.statusBar}>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>

        <span className={styles.date}>Wednesday, November 18</span>
        <span className={styles.clock}>9:41</span>

        <div className={styles.list} data-inspect="notification-stack">
          {/* An open group's header: the app's name, and buttons to close the group up again or clear it */}
          <span
            className={styles.header}
            data-shown={open || undefined}
            data-inspect="notification-stack-header"
            style={{ '--bottom': bottomOf({ ...BASE, h: 3, row: 2 }) } as CSSProperties}
          >
            <span className={styles.groupName}>Chatter</span>
            <span className={styles.showLess}>
              Show Less
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={CHEVRON_UP} />
              </svg>
            </span>
            <span className={styles.clearGroup}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={CLOSE} />
              </svg>
            </span>
          </span>

          <Notification
            icon={<SenderIcon />}
            title="Sofia Reyes"
            body="Meet you at arrivals?"
            time="now"
            look={newer.look}
            slot={newer.slot}
            layer={4}
          />
          <Notification
            icon={<SenderIcon />}
            title="Sofia Reyes"
            body="Just landed! Getting my bag."
            time="1m ago"
            look={olderAt(phase)}
            slot={BASE}
            layer={3}
          />

          {/* A swipe to the left uncovers the notification's actions, on its own frosted buttons */}
          <span
            className={styles.actions}
            data-shown={phase === 'swipe' || undefined}
            data-inspect="notification-stack-actions"
            style={{ '--bottom': bottomOf(BASE) } as CSSProperties}
          >
            <span className={styles.action}>Options</span>
            <span className={styles.action}>Clear</span>
          </span>

          <Notification
            icon={<CadenceIcon />}
            title="Design review"
            body="10:30 AM in Studio 2"
            time="9m ago"
            look="shown"
            slot={{ h: 0, peek: 1 }}
            layer={2}
          />
          <Notification
            icon={<CadenceIcon />}
            title="Standup"
            body="9:00 AM on a call"
            time="1h ago"
            look="peek"
            slot={{ h: 0 }}
            layer={1}
          />

          <span className={styles.finger} style={{ '--bottom': bottomOf(finger.slot) } as CSSProperties} />
        </div>

        <span className={styles.quick} data-side="left">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={FLASHLIGHT} />
          </svg>
        </span>
        <span className={styles.quick} data-side="right">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={CAMERA} fillRule="evenodd" />
          </svg>
        </span>
        <span className={styles.homeIndicator} />
      </div>
    </div>
  );
}
