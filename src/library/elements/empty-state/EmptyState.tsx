import { useEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './EmptyState.module.css';

type Task = { key: string; title: string; due: string };

/** The two tasks left for today. "Today" is Wednesday, November 18. */
const TASKS: Task[] = [
  { key: 'HAL-41', title: 'Write the release notes', due: 'Nov 18' },
  { key: 'HAL-38', title: 'Review the pricing page copy', due: 'Nov 18' },
];

/** Where the pointer is: resting below the list, on a task's check circle, or on the empty state's button. */
type Spot = 'rest' | 'first' | 'second' | 'primary';

/**
 * One beat of the loop: where the pointer is, how many tasks are still listed (from the top), the one just checked
 * off (it shows its check before it leaves), whether the pointer is pressing, whether the new task is in, and how
 * long the beat lasts. `dip` fades the list out to start over.
 */
type Step = { pointer: Spot; left: number; checked?: number; press?: boolean; added?: boolean; dip?: boolean; ms: number };

/**
 * The pointer checks off the second task, which leaves, then the first, the last one: the list is empty, and the
 * empty state fades in where the rows were. The pointer moves to New task and clicks; the empty state steps aside and
 * a new task comes in at the top, its name field waiting. Then it starts over.
 */
const STEPS: Step[] = [
  { pointer: 'rest', left: 2, ms: 1100 },
  { pointer: 'second', left: 2, ms: 650 },
  { pointer: 'second', left: 2, press: true, ms: 120 },
  { pointer: 'second', left: 2, checked: 1, ms: 520 },
  { pointer: 'second', left: 1, ms: 380 },
  { pointer: 'first', left: 1, ms: 520 },
  { pointer: 'first', left: 1, press: true, ms: 120 },
  { pointer: 'first', left: 1, checked: 0, ms: 520 },
  { pointer: 'first', left: 0, ms: 1700 },
  { pointer: 'primary', left: 0, ms: 750 },
  { pointer: 'primary', left: 0, press: true, ms: 120 },
  { pointer: 'primary', left: 0, added: true, ms: 1900 },
  { pointer: 'rest', left: 0, added: true, dip: true, ms: 300 },
];

/** Reduced motion: the list empty, the empty state in its place, the pointer on New task. */
const FINAL: Step = { pointer: 'primary', left: 0, ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  inbox:
    'M3.5 13.5l2.4-7.1A2 2 0 0 1 7.8 5h8.4a2 2 0 0 1 1.9 1.4l2.4 7.1M3.5 13.5V18a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5v-4.5M3.5 13.5h4.3l1.4 2.5h5.6l1.4-2.5h4.3',
  myTasks: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 12.2l2.4 2.4 4.6-4.9',
  projects: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  views: 'M12 3.5l8.5 4.5-8.5 4.5L3.5 8zM3.5 12.5l8.5 4.5 8.5-4.5',
  plus: 'M12 5v14M5 12h14',
  filter: 'M4 7h16M7 12h10M10 17h4',
};

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg className={`${styles.icon} ${className ?? ''}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** A task's status: an empty circle, or filled in the accent with a check once it's done. */
function Status({ done }: { done?: boolean }) {
  return (
    <svg className={styles.status} data-done={done || undefined} viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6.25" />
      <path d="m5.4 8.2 1.8 1.8 3.4-3.6" />
    </svg>
  );
}

/**
 * Empty state: a work app's My tasks list, in the inset panel of an issue tracker. With the last task checked off,
 * the list area shows a small line drawing, a headline, one line on what goes here, a New task button and a View
 * completed link. The loop: the pointer checks off the two tasks left, the empty state fades in, New task is clicked
 * and a new task comes in, its name waiting to be typed.
 */
export function EmptyState() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const empty = step.left === 0 && !step.added;
  const count = step.left + (step.added ? 1 : 0);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-pointer={step.pointer}
      data-press={step.press || undefined}
      data-empty={empty || undefined}
      data-added={step.added || undefined}
      data-dip={step.dip || undefined}
      data-paused={!playing || undefined}
      data-still={final || undefined}
    >
      <div className={styles.app}>
        <nav className={styles.sidebar}>
          <span className={styles.workspace}>
            <span className={styles.logo}>H</span>
            Halyard
          </span>
          <span className={styles.navItem}>
            <Icon d={ICONS.inbox} />
            Inbox
          </span>
          <span className={styles.navItem} aria-current="page">
            <Icon d={ICONS.myTasks} />
            My tasks
          </span>
          <span className={styles.navItem}>
            <Icon d={ICONS.projects} />
            Projects
          </span>
          <span className={styles.navItem}>
            <Icon d={ICONS.views} />
            Views
          </span>
        </nav>

        <div className={styles.panel}>
          <div className={styles.header}>
            <span className={styles.title}>My tasks</span>
            <span className={styles.tabs}>
              <span className={styles.tab} data-current="">
                Today
                <span className={styles.count}>{count}</span>
              </span>
              <span className={`${styles.tab} ${styles.upcoming}`}>Upcoming</span>
            </span>
            <span className={styles.tools}>
              <Icon d={ICONS.filter} />
              <Icon d={ICONS.plus} />
            </span>
          </div>

          <div className={styles.body}>
            <div className={styles.list} role="list">
              <span className={styles.row} role="listitem" data-new="" data-in={step.added || undefined}>
                <Status />
                <span className={styles.key}>HAL-42</span>
                <span className={styles.draft}>
                  <span className={styles.caret} />
                  Task name
                </span>
              </span>
              {TASKS.map((task, index) => (
                <span
                  key={task.key}
                  className={styles.row}
                  role="listitem"
                  data-in={index < step.left || undefined}
                  data-checked={step.checked === index || undefined}
                >
                  <Status done={step.checked === index} />
                  <span className={styles.key}>{task.key}</span>
                  <span className={styles.taskTitle}>{task.title}</span>
                  <span className={styles.due}>{task.due}</span>
                </span>
              ))}
            </div>

            <section className={styles.empty} data-inspect="empty-state">
              <svg className={styles.art} viewBox="0 0 64 44" aria-hidden="true" data-inspect="empty-state-illustration">
                <rect className={styles.artBack} x="16.5" y="2.5" width="44" height="28" rx="5" />
                <rect className={styles.artFront} x="3.5" y="12.5" width="46" height="29" rx="5" />
                <circle cx="14.5" cy="27" r="4.75" />
                <path d="m12.4 27.1 1.5 1.5 2.8-3" />
                <path d="M24 24.5h17M24 29.5h11" />
              </svg>
              <h2 className={styles.headline} data-inspect="empty-state-headline">
                All done for today
              </h2>
              <p className={styles.description} data-inspect="empty-state-description">
                Tasks due today show up here.
              </p>
              <span className={styles.actions}>
                <span className={styles.primary} data-inspect="empty-state-primary">
                  <Icon d={ICONS.plus} />
                  New task
                </span>
                <a className={styles.secondary} data-inspect="empty-state-secondary">
                  View completed
                </a>
              </span>
            </section>
          </div>
        </div>

        <svg className={styles.pointer} viewBox="0 0 14 20" aria-hidden="true">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
      </div>
    </div>
  );
}
