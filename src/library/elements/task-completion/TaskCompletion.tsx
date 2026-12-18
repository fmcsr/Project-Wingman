import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { IOS_SPRINGS, springEasing } from '../../../motion';
import styles from './TaskCompletion.module.css';

/**
 * SwiftUI's springs as CSS easings: the circle pops on the bouncy one, the check, the strike, the row leaving and the
 * list closing up move on the smooth one, and the toast comes up on the snappy one.
 */
const SMOOTH = springEasing(IOS_SPRINGS.smooth);
const SNAPPY = springEasing(IOS_SPRINGS.snappy);
const BOUNCY = springEasing(IOS_SPRINGS.bouncy);

const SPRINGS = {
  '--smooth': SMOOTH.easing,
  '--smooth-ms': `${SMOOTH.duration}ms`,
  '--snappy': SNAPPY.easing,
  '--snappy-ms': `${SNAPPY.duration}ms`,
  '--bouncy': BOUNCY.easing,
  '--bouncy-ms': `${BOUNCY.duration}ms`,
} as CSSProperties;

/**
 * Where the task is: in the list, the finger on its circle, checked (filled, its title struck through, the toast
 * up), gone (slid away, the list closed up), the finger on Undo, and coming back unchecked.
 */
type Phase = 'open' | 'press' | 'checked' | 'gone' | 'undo' | 'back';

/**
 * One moment of the loop and how long it lasts. Moments that `wait` hold while the tile is inspected or out of view;
 * the beats in between always run to the end, so a row is never left halfway out.
 */
type Frame = { phase: Phase; ms: number; wait?: boolean };

/**
 * The list rests, a finger taps the circle and the task is checked off; a short beat later its row slides away and
 * the rows below close the gap. The toast's Undo stays a while, the finger taps it, and the task comes back where it
 * was, unchecked, which is where the loop starts again.
 */
const SCRIPT: Frame[] = [
  { phase: 'open', ms: 1800, wait: true },
  { phase: 'press', ms: 180 },
  { phase: 'checked', ms: 800 },
  { phase: 'gone', ms: 2600, wait: true },
  { phase: 'undo', ms: 180 },
  { phase: 'back', ms: 700 },
];

/** The still picture: the task just checked off, its title struck through, and the toast with Undo. */
const FINAL: Frame = { phase: 'checked', ms: 0 };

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

/** Today's tasks. The second is the one checked off; taller tiles show more of the list. */
const TASKS = [
  { title: 'Water the herbs', note: 'Home' },
  { title: 'Pick up the dry cleaning', note: 'Errands · 5:30 PM', done: true },
  { title: 'Book a dentist appointment', note: 'Health' },
  { title: 'Send Ines the trip photos', note: 'Personal' },
  { title: 'Renew the library books', note: 'Errands' },
  { title: 'Draft the March newsletter', note: 'Work · 2 subtasks' },
  { title: 'Order a birthday card', note: 'Personal' },
];

const TARGET = TASKS.findIndex((task) => task.done);

/**
 * Task completion: today's list in a to-do app on an iPhone. In the loop a finger taps the circle by “Pick up the dry
 * cleaning”: the circle fills and pops, a check draws itself, the title strikes through and dims, and a toast comes
 * up with Undo. 800ms later the row slides away to the left and the rows below move up to close the gap. Then the
 * finger taps Undo and the task slides back, unchecked. The springs are SwiftUI's.
 */
export function TaskCompletion() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { phase } = useScript(playing, final);
  const checked = phase === 'checked' || phase === 'gone' || phase === 'undo';
  const gone = phase === 'gone' || phase === 'undo';

  return (
    <div ref={ref} className={styles.tile} style={SPRINGS} data-phase={phase}>
      <header className={styles.header}>
        <span className={styles.heading}>Today</span>
        <span className={styles.date}>Tue, Mar 3 · {gone ? TASKS.length - 1 : TASKS.length} tasks</span>
      </header>

      <ul className={styles.list} data-inspect="task-completion-list">
        {TASKS.map((task, index) => (
          <li
            key={task.title}
            className={styles.row}
            data-target={index === TARGET || undefined}
            data-checked={(index === TARGET && checked) || undefined}
            data-gone={(index === TARGET && gone) || undefined}
            data-closing={(index > TARGET && gone) || undefined}
          >
            <span className={styles.circle} data-inspect={index === TARGET ? 'task-completion' : undefined}>
              <span className={styles.fill} />
              <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 12.5l3.2 3.2L17 9" pathLength={1} />
              </svg>
              {index === TARGET && <span className={styles.finger} data-down={phase === 'press' || undefined} />}
            </span>
            <span className={styles.text}>
              <span className={styles.title} data-inspect={index === TARGET ? 'task-completion-title' : undefined}>
                {task.title}
                <span className={styles.strike} />
              </span>
              <span className={styles.note}>{task.note}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className={styles.toast} data-shown={checked || undefined} data-inspect="task-completion-undo">
        <span className={styles.toastText}>Task completed</span>
        <span className={styles.undo}>
          Undo
          <span className={styles.finger} data-down={phase === 'undo' || undefined} />
        </span>
      </div>
    </div>
  );
}
