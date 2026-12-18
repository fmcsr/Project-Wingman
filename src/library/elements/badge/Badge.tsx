import { useEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './Badge.module.css';

/** Glyphs on a 24px grid. Tab icons are filled, as iOS draws them; row icons are outlines. */
const GLYPHS = {
  chats:
    'M12 4c-4.97 0-9 3.13-9 7 0 2.2 1.3 4.16 3.33 5.45L5.6 20.2l4.13-2.04c.73.13 1.49.2 2.27.2 4.97 0 9-3.15 9-7.18C21 7.13 16.97 4 12 4z',
  contacts:
    'M12 4.6a3.7 3.7 0 1 1 0 7.4 3.7 3.7 0 0 1 0-7.4zM4.9 19.1c.9-3.3 3.7-5.3 7.1-5.3s6.2 2 7.1 5.3c.17.62-.3 1.2-.94 1.2H5.84c-.64 0-1.1-.58-.94-1.2z',
  activity:
    'M12 3.6c-3 0-5.3 2.4-5.3 5.4v3.3L5 15.5c-.32.62.13 1.35.83 1.35h12.34c.7 0 1.15-.73.83-1.35l-1.7-3.2V9c0-3-2.3-5.4-5.3-5.4zM9.7 18.2a2.4 2.4 0 0 0 4.6 0z',
};

const ICONS = {
  privacy: 'M7 10.5h10a1.5 1.5 0 0 1 1.5 1.5v6.5A1.5 1.5 0 0 1 17 20H7a1.5 1.5 0 0 1-1.5-1.5V12A1.5 1.5 0 0 1 7 10.5zm1.5 0V8a3.5 3.5 0 0 1 7 0v2.5',
  shortcuts: 'M13.2 3.5 6 13.2h5.6l-.8 7.3 7.2-9.7h-5.6z',
  storage: 'M7.3 18.6h9.8a3.9 3.9 0 0 0 .55-7.76 5.4 5.4 0 0 0-10.5-.9 4.35 4.35 0 0 0 .15 8.66z',
  chevron: 'm9.5 6.5 5 5.5-5 5.5',
};

/** The gear: a thick ring with a hole, and eight teeth drawn as a dashed ring around it. */
function Gear() {
  return (
    <svg className={styles.tabIcon} viewBox="0 0 24 24" aria-hidden="true">
      <circle className={styles.gearBody} cx="12" cy="12" r="5.4" />
      <circle className={styles.gearTeeth} cx="12" cy="12" r="8.4" />
    </svg>
  );
}

/**
 * One beat of the loop: the count on Chats (shown or not; it keeps its last number while it shrinks away), whether
 * Activity has its dot, and how long the beat lasts.
 */
type Step = { count: number; shown?: boolean; dot?: boolean; ms: number };

/**
 * New messages come in: the count on Chats pops in at 1 and ticks up, bouncing at each new number, until a busy group
 * chat sends it past 99. Then a dot appears on Activity: something new there, with no number. A moment later both
 * clear, as if read, and it starts again.
 */
const STEPS: Step[] = [
  { count: 100, ms: 1000 },
  { count: 1, shown: true, ms: 900 },
  { count: 2, shown: true, ms: 700 },
  { count: 3, shown: true, ms: 800 },
  { count: 12, shown: true, ms: 650 },
  { count: 48, shown: true, ms: 650 },
  { count: 100, shown: true, ms: 1100 },
  { count: 100, shown: true, dot: true, ms: 2600 },
  { count: 100, ms: 500 },
];

/** Reduced motion: 99+ on Chats and the dot on Activity. */
const FINAL: Step = { count: 100, shown: true, dot: true, ms: 0 };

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
 * Badge: the Settings tab of a messaging app, in iOS 26's look. A red count sits on the corner of the Chats tab's
 * icon and a red dot on Activity's; in the list above, a tinted “New” label sits next to Shortcuts, a feature just
 * added. The loop: the count pops in and ticks up with a little bounce at each number, up to 99+, and the dot appears.
 */
export function Badge() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const count = step.count > 99 ? '99+' : String(step.count);

  return (
    <div ref={ref} className={styles.tile}>
      <div className={styles.screen}>
        <span className={styles.title}>Settings</span>

        <div className={styles.list}>
          <span className={styles.row}>
            <svg className={styles.rowIcon} viewBox="0 0 24 24" aria-hidden="true">
              <path d={ICONS.privacy} />
            </svg>
            <span className={styles.rowLabel}>Privacy</span>
            <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true">
              <path d={ICONS.chevron} />
            </svg>
          </span>
          <span className={styles.row}>
            <svg className={styles.rowIcon} viewBox="0 0 24 24" aria-hidden="true">
              <path d={ICONS.shortcuts} />
            </svg>
            <span className={styles.rowLabel}>
              Shortcuts
              <span className={styles.label} data-inspect="badge-label">
                New
              </span>
            </span>
            <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true">
              <path d={ICONS.chevron} />
            </svg>
          </span>
          <span className={styles.row}>
            <svg className={styles.rowIcon} viewBox="0 0 24 24" aria-hidden="true">
              <path d={ICONS.storage} />
            </svg>
            <span className={styles.rowLabel}>Storage and data</span>
            <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true">
              <path d={ICONS.chevron} />
            </svg>
          </span>
        </div>

        <div className={styles.tabBar} data-inspect="badge-tab-bar">
          <span className={styles.tab}>
            <span className={styles.iconBox}>
              <svg className={styles.tabIcon} viewBox="0 0 24 24" aria-hidden="true">
                <path d={GLYPHS.chats} />
              </svg>
              <span
                key={count}
                className={styles.count}
                data-hidden={!step.shown || undefined}
                data-first={step.count === 1 || undefined}
                data-inspect="badge"
              >
                {count}
              </span>
            </span>
            Chats
          </span>
          <span className={styles.tab}>
            <span className={styles.iconBox}>
              <svg className={styles.tabIcon} viewBox="0 0 24 24" aria-hidden="true">
                <path d={GLYPHS.contacts} />
              </svg>
            </span>
            Contacts
          </span>
          <span className={styles.tab}>
            <span className={styles.iconBox}>
              <svg className={styles.tabIcon} viewBox="0 0 24 24" aria-hidden="true">
                <path d={GLYPHS.activity} />
              </svg>
              <span className={styles.dot} data-shown={step.dot || undefined} data-inspect="badge-dot" />
            </span>
            Activity
          </span>
          <span className={styles.tab} data-active>
            <span className={styles.iconBox}>
              <Gear />
            </span>
            Settings
          </span>
        </div>
      </div>
    </div>
  );
}
