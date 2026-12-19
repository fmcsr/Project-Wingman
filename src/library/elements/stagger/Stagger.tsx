import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import amani from '../photos/amani.webp';
import clara from '../photos/clara.webp';
import erik from '../photos/erik.webp';
import imani from '../photos/imani.webp';
import jonas from '../photos/jonas.webp';
import kofi from '../photos/kofi.webp';
import leila from '../photos/leila.webp';
import liv from '../photos/liv.webp';
import marcus from '../photos/marcus.webp';
import noah from '../photos/noah.webp';
import { StatusIcons } from '../StatusIcons';
import { LAST_STEP, OUT_MS, RISE, ROW_EASING, ROW_MS, STAGGER_MS } from './timing';
import styles from './Stagger.module.css';

type Status = 'backlog' | 'todo' | 'progress' | 'review';

const STATUS_NAMES: Record<Status, string> = {
  backlog: 'Backlog',
  todo: 'Todo',
  progress: 'In Progress',
  review: 'In Review',
};

type Issue = { id: string; title: string; status: Status; who: string };

/** A product team's issues, as an issue tracker's phone app lists them under its two views */
const LISTS: Record<'active' | 'backlog', Issue[]> = {
  active: [
    { id: 'ENG-412', title: 'Photo share crash', status: 'progress', who: amani },
    { id: 'DES-88', title: 'Tiny skip button', status: 'progress', who: clara },
    { id: 'ENG-405', title: 'Accents in search', status: 'review', who: erik },
    { id: 'DES-91', title: 'Chart contrast', status: 'todo', who: imani },
    { id: 'ENG-398', title: 'Retry uploads', status: 'todo', who: jonas },
    { id: 'GRO-27', title: 'Digest email copy', status: 'todo', who: kofi },
    { id: 'ENG-377', title: 'Offline avatars', status: 'todo', who: leila },
    { id: 'IOS-56', title: 'Haptics on refresh', status: 'todo', who: liv },
  ],
  backlog: [
    { id: 'ENG-433', title: 'Export to CSV', status: 'backlog', who: marcus },
    { id: 'DES-97', title: 'Shortcut sheet', status: 'backlog', who: clara },
    { id: 'ENG-430', title: 'Group alerts', status: 'backlog', who: erik },
    { id: 'IOS-61', title: 'Due today widget', status: 'backlog', who: liv },
    { id: 'ENG-426', title: 'Bulk edit labels', status: 'backlog', who: jonas },
    { id: 'GRO-31', title: 'Translate settings', status: 'backlog', who: kofi },
    { id: 'ENG-421', title: 'Offline comments', status: 'backlog', who: amani },
    { id: 'ENG-419', title: 'Calendar sync', status: 'backlog', who: leila },
  ],
};

const TABS = ['Active', 'Backlog', 'Done'];

const TIMING = {
  '--stagger': `${STAGGER_MS}ms`,
  '--row': `${ROW_MS}ms`,
  '--out': `${OUT_MS}ms`,
  '--rise': `${RISE}px`,
  '--last-step': LAST_STEP,
  '--ease': ROW_EASING,
} as CSSProperties;

/**
 * One beat of the loop: the view showing, whether its rows arrive together or one after another, where the finger is
 * (on the Active or the Backlog tab) and whether it's down, and how long the beat lasts. Beats that `wait` hold while
 * the tile is inspected or out of view.
 */
type Step = {
  view: 'active' | 'backlog';
  mode: 'together' | 'stagger';
  finger: 0 | 1;
  touch?: boolean;
  ms: number;
  wait?: boolean;
};

/**
 * The Active view rests. A finger taps Backlog: the old rows fade out and the new ones all arrive at once. The caption
 * turns to one by one, the finger taps Active, and its rows arrive again, each a moment after the one above.
 */
const STEPS: Step[] = [
  { view: 'active', mode: 'together', finger: 1, ms: 1400, wait: true },
  { view: 'active', mode: 'together', finger: 1, touch: true, ms: 180 },
  { view: 'backlog', mode: 'together', finger: 1, ms: 2200, wait: true },
  { view: 'backlog', mode: 'stagger', finger: 0, ms: 1400, wait: true },
  { view: 'backlog', mode: 'stagger', finger: 0, touch: true, ms: 180 },
  { view: 'active', mode: 'stagger', finger: 0, ms: 2600, wait: true },
];

/** The still picture: the Active view's rows all in, after arriving one by one. */
const FINAL: Step = { view: 'active', mode: 'stagger', finger: 0, ms: 0 };

/** Steps through the loop; each step lasts its own time, and a waiting step held while not playing starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);
  const held = final || (STEPS[index].wait === true && !playing);

  useEffect(() => {
    if (held) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, held]);

  return final ? FINAL : STEPS[index];
}

/** Linear-style status circles: dashed for the backlog, empty to do, half full in progress, three quarters in review */
function StatusIcon({ status }: { status: Status }) {
  return (
    <svg className={styles.status} data-status={status} viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="7" cy="7" r="6" />
      {status === 'progress' && <path d="M7 7V3.5a3.5 3.5 0 0 1 0 7z" />}
      {status === 'review' && <path d="M7 7V3.5a3.5 3.5 0 1 1-3.5 3.5z" />}
    </svg>
  );
}

/**
 * Staggered animation: an issue tracker's phone app, in the style of Linear's. A finger taps the Backlog tab and its
 * issues arrive all at once; then it taps Active and they arrive one after another, each fading in and rising a few
 * pixels 30ms after the one above, so the eye runs down the list. Only the rows on screen wait their turn, and the
 * whole list is in within 300ms.
 */
export function Stagger() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={{ ...TIMING, '--tab': step.view === 'active' ? 0 : 1, '--finger': step.finger } as CSSProperties}
      data-mode={step.mode}
      data-touch={step.touch || undefined}
    >
      <span className={styles.caption} data-inspect="stagger-mode">
        <span className={styles.together}>All at once</span>
        <span className={styles.oneByOne}>One by one · {STAGGER_MS} ms apart</span>
      </span>

      <div className={styles.screen}>
        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>

        <div className={styles.header}>
          <span className={styles.title}>My issues</span>
          <img className={styles.me} src={noah} alt="" />
        </div>

        <div className={styles.tabs} data-inspect="stagger-tabs">
          <span className={styles.pill} />
          {TABS.map((tab, index) => (
            <span
              key={tab}
              className={styles.tab}
              data-selected={index === (step.view === 'active' ? 0 : 1) || undefined}
            >
              {tab}
            </span>
          ))}
          <span className={styles.finger} />
        </div>

        <div className={styles.lists}>
          {(['active', 'backlog'] as const).map((view) => (
            <div key={view} className={styles.list} data-shown={step.view === view || undefined}>
              {LISTS[view].map((issue, index) => (
                <div
                  key={issue.id}
                  className={styles.row}
                  style={{ '--i': index } as CSSProperties}
                  data-inspect="stagger"
                >
                  <StatusIcon status={issue.status} />
                  <span className={styles.text}>
                    <span className={styles.issueTitle}>{issue.title}</span>
                    <span className={styles.meta}>
                      {issue.id}
                      <span className={styles.statusName}> · {STATUS_NAMES[issue.status]}</span>
                    </span>
                  </span>
                  <img className={styles.avatar} src={issue.who} alt="" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
