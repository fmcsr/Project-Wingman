import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';
import imani from '../photos/imani.webp';
import leila from '../photos/leila.webp';
import marcus from '../photos/marcus.webp';
import rosa from '../photos/rosa.webp';
import styles from './OptimisticUpdate.module.css';

/**
 * A web app's short eases: the thread makes room on a decelerating curve; a message settles, fails or recovers with a
 * 150ms standard ease.
 */
const EASES = {
  '--enter': MATERIAL_EASING.standardDecelerate,
  '--enter-ms': `${MATERIAL_DURATION.short4}ms`,
  '--settle': MATERIAL_EASING.standard,
  '--settle-ms': `${MATERIAL_DURATION.short3}ms`,
} as CSSProperties;

const FIRST = 'Reviewing it now.';
const SECOND = 'Sync at 3 instead?';
/** Typing speed: one key every 90ms. */
const KEY_MS = 90;

/*
 * The thread's rows have fixed heights, so the thread can make room for a new one by moving up, not by being laid out
 * again: a message under a name, a second line in the same group, and the status line under it. They add up so that
 * the top of the thread always shows whole lines, never a sliver of one.
 */
const GROUP = 42;
const LINE = 24;
const STATUS = 18;

/** Where a message is: on its way, in, not sent, or on its way again. */
type State = 'sending' | 'sent' | 'failed' | 'retrying';

/** Where the pointer is: off to the side, on Send, or on Retry. */
type Spot = 'away' | 'send' | 'retry';

/**
 * One moment of the loop: what's in the composer, the state of the two messages sent (none, until sent), where the
 * pointer is and whether it's pressing, and how long the moment lasts. Moments that `wait` hold while the tile is
 * inspected or out of view. `fade` dims the thread to start over, and `instant` puts it back while it's out of sight.
 */
type Frame = {
  composer: string;
  first?: State;
  second?: State;
  at: Spot;
  press?: boolean;
  fade?: boolean;
  instant?: boolean;
  ms: number;
  wait?: boolean;
};

/**
 * Send: the message is in the thread at once, dimmed, and settles a moment later. The next one is typed and sent the
 * same way, but the server says no: it stays where it is, marked Not sent, with Retry. Retry sends it again, and it
 * settles like the first.
 */
const SCRIPT: Frame[] = [
  { composer: FIRST, at: 'away', ms: 1200, wait: true },
  { composer: FIRST, at: 'send', ms: 450 },
  { composer: FIRST, at: 'send', press: true, ms: 120 },
  { composer: '', first: 'sending', at: 'send', ms: 650 },
  { composer: '', first: 'sent', at: 'send', ms: 500 },
  ...[...SECOND].map((_, index): Frame => ({ composer: SECOND.slice(0, index + 1), first: 'sent', at: 'send', ms: KEY_MS })),
  { composer: SECOND, first: 'sent', at: 'send', ms: 250 },
  { composer: SECOND, first: 'sent', at: 'send', press: true, ms: 120 },
  { composer: '', first: 'sent', second: 'sending', at: 'send', ms: 1100 },
  { composer: '', first: 'sent', second: 'failed', at: 'send', ms: 1300, wait: true },
  { composer: '', first: 'sent', second: 'failed', at: 'retry', ms: 450 },
  { composer: '', first: 'sent', second: 'failed', at: 'retry', press: true, ms: 120 },
  { composer: '', first: 'sent', second: 'retrying', at: 'retry', ms: 700 },
  { composer: '', first: 'sent', second: 'sent', at: 'away', ms: 1900, wait: true },
  { composer: '', first: 'sent', second: 'sent', at: 'away', fade: true, ms: 300 },
  { composer: FIRST, at: 'away', fade: true, instant: true, ms: 60 },
];

/** The still picture: the first message in, the second not sent, and the pointer on Retry. */
const FINAL: Frame = { composer: '', first: 'sent', second: 'failed', at: 'retry', ms: 0 };

/** Steps through the script; each frame lasts its own time, and a waiting frame held while not playing starts over. */
function useScript(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);
  const held = final || (SCRIPT[index].wait === true && !playing);

  useEffect(() => {
    if (held) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % SCRIPT.length), SCRIPT[index].ms);
    return () => window.clearTimeout(id);
  }, [index, held]);

  return final ? FINAL : SCRIPT[index];
}

/** How far the thread sits below its place: the rows not in it yet are hidden under the composer. */
function hidden({ first, second }: Frame) {
  const status = second === 'failed' || second === 'retrying';
  return (first ? 0 : GROUP) + (second ? 0 : LINE) + (status ? 0 : STATUS);
}

/** Someone else's message: their photo, their name and the time over the text. */
function Message({ photo, name, time, text }: { photo: string; name: string; time: string; text: string }) {
  return (
    <div className={styles.group}>
      <img className={styles.avatar} src={photo} alt="" />
      <span className={styles.head}>
        <b>{name}</b>
        <span className={styles.time}>{time}</span>
      </span>
      <span className={styles.text}>{text}</span>
    </div>
  );
}

/**
 * Optimistic update: a team chat's channel in a web app. A click on Send puts the message in the thread at once,
 * dimmed while it's on its way, and it settles when the server has it. The next one is typed and sent the same way,
 * but it fails: it stays where it is, a red mark beside it and "Not sent · Retry" under it; a click on Retry sends it
 * again, and it settles. The still picture is the moment after the failure.
 */
export function OptimisticUpdate() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useScript(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={{ ...EASES, '--hidden': `${hidden(frame)}px` } as CSSProperties}
      data-at={frame.at}
      data-press={frame.press || undefined}
      data-fade={frame.fade || undefined}
      data-instant={frame.instant || undefined}
      data-final={final || undefined}
    >
      <div className={styles.header}>
        <b className={styles.channel}>
          <span className={styles.hash}>#</span> launch
        </b>
        <span className={styles.topic}>Final checks before Friday</span>
      </div>

      <div className={styles.messages}>
        <div className={styles.thread}>
          <Message photo={leila} name="Leila Haddad" time="10:31 AM" text="Review moved to 2 PM." />
          <Message photo={marcus} name="Marcus Lee" time="10:38 AM" text="Pushed the fix for the login bug." />
          <Message photo={imani} name="Imani Okafor" time="10:40 AM" text="Deck’s in the shared folder." />

          <div className={`${styles.group} ${styles.own}`} data-state={frame.first} data-inspect="optimistic-update">
            <img className={styles.avatar} src={rosa} alt="" />
            <span className={styles.head}>
              <b>Rosa Delgado</b>
              <span className={styles.time}>10:42 AM</span>
            </span>
            <span className={`${styles.text} ${styles.mine}`}>{FIRST}</span>
          </div>

          <div className={styles.failed} data-state={frame.second} data-inspect="optimistic-update-failed">
            <span className={styles.line}>
              <span className={styles.alert}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M8 4.5v4.2M8 11.3v.2" />
                </svg>
              </span>
              <span className={`${styles.text} ${styles.mine}`}>{SECOND}</span>
            </span>
            <span className={styles.status}>
              <span className={styles.notSent}>
                <span className={styles.reason}>Not sent</span>
                <span className={styles.dot}>·</span>
                <span className={styles.retry} data-inspect="optimistic-update-retry">
                  Retry
                </span>
              </span>
              <span className={styles.sending}>Sending…</span>
            </span>
          </div>
        </div>
      </div>

      <div className={styles.composer}>
        <span className={styles.field}>
          <span className={styles.caret} />
          {frame.composer ? (
            <span className={styles.typed}>{frame.composer}</span>
          ) : (
            <span className={styles.placeholder}>Message #launch</span>
          )}
        </span>
        <span className={styles.send} data-ready={frame.composer ? true : undefined} data-inspect="optimistic-update-send">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 9.8 17 3l-5 14-2.6-5.9zM9.4 11.1 17 3" />
          </svg>
        </span>
      </div>

      <span className={styles.pointer}>
        <svg className={styles.arrow} viewBox="0 0 14 20">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
        <svg className={styles.hand} viewBox="0 0 24 24">
          <path d="M8.5 3.5a1.5 1.5 0 0 1 3 0V10a1.5 1.5 0 0 1 3 0v.5a1.5 1.5 0 0 1 3 0v.8a1.25 1.25 0 0 1 2.5 0V16a6 6 0 0 1-6 6h-1.6a5 5 0 0 1-4.1-2.1l-3.7-4.5a1.6 1.6 0 0 1 2.4-2.1l1.5 1.3z" />
          <path d="M11.5 10v3.2M14.5 10.5v2.7M17.5 11.3v2.2" />
        </svg>
      </span>
    </div>
  );
}
