import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import styles from './DragToAdd.module.css';

type Todo = { title: string; project?: string; notes?: boolean };

/** Today's to-dos, then the evening's. A to-do in a project shows the project's name under its title. */
const TODAY: Todo[] = [
  { title: 'Book the dentist', project: 'Health' },
  { title: 'Reply to Maya about Saturday' },
  { title: 'Water the plants', project: 'Home' },
  { title: 'Send the March invoice', project: 'Work', notes: true },
  { title: 'Renew the parking permit' },
];

const EVENING: Todo[] = [{ title: 'Pick up the dry cleaning', project: 'Errands' }, { title: 'Read 20 pages' }];

/** Heights in points: a to-do with one line or two, the This Evening heading, and the new to-do while it's open. */
const ROW = 44;
const ROW_2 = 54;
const HEADING = 52;
const OPEN = 120;

const height = (todo: Todo) => (todo.project ? ROW_2 : ROW);

/** Where the finger first lets the gap open, under the heading, and where it drops the new to-do, a row lower. */
const UNDER_HEADING = TODAY.reduce((sum, todo) => sum + height(todo), 0) + HEADING;
const DROP = UNDER_HEADING + height(EVENING[0]);

const TITLE = 'Call the plumber';

/** Where the finger is: on the + in its corner, over one of the two gaps, or on the list above the open to-do. */
type Spot = 'home' | 'heading' | 'drop' | 'outside';

/**
 * One beat of the loop: where the finger is and whether it's touching, whether the + is being dragged, where the rows
 * part, what the new to-do is (not there yet, open, a row, gone again) and how much of its title is typed.
 */
type Step = {
  at: Spot;
  down?: boolean;
  drag?: boolean;
  gap?: 'heading' | 'drop';
  todo: 'none' | 'open' | 'row' | 'gone';
  typed: number;
  typing?: boolean;
  ms: number;
};

/**
 * A finger presses the + and it lifts. Dragged up into the list it opens a gap under the finger, first under This
 * Evening's heading, then a row lower. Let go, the + is gone and a new to-do opens in the gap, the list dimmed around
 * it, and its title is typed. A tap on the list closes it into a row like the others, the + comes back, and the new
 * row folds away before the loop starts over.
 */
const STEPS: Step[] = [
  { at: 'home', todo: 'none', typed: 0, ms: 1000 },
  { at: 'home', down: true, drag: true, todo: 'none', typed: 0, ms: 380 },
  { at: 'drop', down: true, drag: true, gap: 'drop', todo: 'none', typed: 0, ms: 700 },
  { at: 'heading', down: true, drag: true, gap: 'heading', todo: 'none', typed: 0, ms: 600 },
  { at: 'drop', down: true, drag: true, gap: 'drop', todo: 'none', typed: 0, ms: 750 },
  { at: 'drop', gap: 'drop', todo: 'open', typed: 0, ms: 650 },
  // An uneven typing rhythm, 80 to 109 ms a key
  ...[...TITLE].map((_, index) => ({
    at: 'drop' as const,
    gap: 'drop' as const,
    todo: 'open' as const,
    typed: index + 1,
    typing: true,
    ms: 80 + ((index * 7) % 30),
  })),
  { at: 'drop', gap: 'drop', todo: 'open', typed: TITLE.length, ms: 1000 },
  { at: 'outside', down: true, gap: 'drop', todo: 'open', typed: TITLE.length, ms: 160 },
  { at: 'outside', gap: 'drop', todo: 'row', typed: TITLE.length, ms: 1500 },
  { at: 'outside', todo: 'gone', typed: TITLE.length, ms: 500 },
];

/** Reduced motion: the + held over the list, the rows parted where the new to-do will go. */
const FINAL = STEPS.findIndex((step) => step.drag && step.gap === 'drop');

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return STEPS[final ? FINAL : index];
}

/** Stroke icons on a 24px grid, in the style of the system's symbols; color and width come from the stylesheet. */
const ICONS = {
  back: 'M14.5 4.5 7 12l7.5 7.5',
  more: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12h.01M12 12h.01M16 12h.01',
  sun: 'M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4',
  moon: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z',
  notes: 'M7 3.5h7l4 4v13H7zM14 3.5v4h4M9.5 12h6M9.5 15.5h6',
  plus: 'M12 5v14M5 12h14',
  tag: 'M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3-8.7 8.7zM8 8h.01',
  checklist: 'M9.5 6.5h11M9.5 12h11M9.5 17.5h11M4 6.5h.01M4 12h.01M4 17.5h.01',
  flag: 'M5 21V4M5 4h12l-2.5 4L17 12H5',
};

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg className={className ? `${styles.icon} ${className}` : styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Row({ todo, below }: { todo: Todo; below?: boolean }) {
  return (
    <div
      className={styles.row}
      data-lines={todo.project ? 2 : 1}
      data-below={below || undefined}
      data-inspect="drag-to-add-row"
    >
      <span className={styles.checkbox} data-inspect="drag-to-add-checkbox" />
      <span className={styles.text}>
        <span className={styles.title}>
          {todo.title}
          {todo.notes && <Icon d={ICONS.notes} className={styles.notes} />}
        </span>
        {todo.project && <span className={styles.project}>{todo.project}</span>}
      </span>
    </div>
  );
}

/**
 * Drag-to-add button: a to-do list in the style of Things 3 on an iPhone screen (on a squarer picture, the lower part
 * of a phone), with its own coral accent. The round + in the corner taps to add a to-do at the end, or drags into the
 * list to add one exactly where it's let go: the rows part under the finger to show where. The new to-do opens in
 * place, and its title is typed.
 */
export function DragToAdd() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);

  // How far the rows below the gap move down: a row's height while the + hovers, the open to-do's while it's open
  const gap = step.todo === 'open' ? OPEN : step.gap || step.todo === 'row' ? ROW : 0;
  const gapAt = step.gap === 'heading' ? UNDER_HEADING : DROP;
  const typed = TITLE.slice(0, step.typed);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-at={step.at}
      data-down={step.down || undefined}
      data-drag={step.drag || undefined}
      data-todo={step.todo}
      data-typing={step.typing || undefined}
      data-paused={!playing || undefined}
      data-still={final || undefined}
    >
      <div className={styles.screen}>
        <div
          className={styles.app}
          style={{ '--under-heading': UNDER_HEADING, '--drop': DROP, '--gap': gap, '--gap-at': gapAt } as CSSProperties}
        >
          <div className={styles.list}>
            <div className={styles.nav}>
              <Icon d={ICONS.back} className={styles.back} />
              <Icon d={ICONS.more} className={styles.options} />
            </div>
            <div className={styles.heading1}>
              <Icon d={ICONS.sun} className={styles.sun} />
              Today
            </div>

            {TODAY.map((todo) => (
              <Row key={todo.title} todo={todo} />
            ))}
            <div className={styles.section} data-inspect="drag-to-add-heading">
              <Icon d={ICONS.moon} className={styles.moon} />
              This Evening
            </div>
            {/* Below the gap, the rows move down to make room */}
            <Row todo={EVENING[0]} below={step.gap === 'heading'} />
            <Row todo={EVENING[1]} below={gap > 0} />

            {/* The room the rows make: where the new to-do will land */}
            <span
              className={styles.gap}
              data-shown={(step.drag && step.gap) || undefined}
              data-inspect="drag-to-add-gap"
            />

            <div className={styles.todo} data-state={step.todo} data-inspect="drag-to-add-row">
              <div className={styles.todoLine}>
                <span className={styles.checkbox} data-inspect="drag-to-add-checkbox" />
                <span className={styles.todoTitle}>
                  {typed}
                  <span className={styles.caret} />
                  {!typed && <span className={styles.placeholder}>New To-Do</span>}
                </span>
              </div>
              <div className={styles.todoNotes}>Notes</div>
              <div className={styles.todoBar}>
                <span className={styles.when}>
                  <Icon d={ICONS.moon} />
                  This Evening
                </span>
                <Icon d={ICONS.tag} />
                <Icon d={ICONS.checklist} />
                <Icon d={ICONS.flag} />
              </div>
            </div>
          </div>

          <span className={styles.plus} data-inspect="drag-to-add">
            <Icon d={ICONS.plus} />
          </span>
          <span className={styles.homeIndicator} />
          <span className={styles.finger} />
        </div>

        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>
      </div>
    </div>
  );
}
