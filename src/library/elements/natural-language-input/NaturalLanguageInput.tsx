import { useEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './NaturalLanguageInput.module.css';

/** Line icons on a 16px grid; color and width come from the stylesheet. */
const ICONS = {
  calendar: 'M3 5.5A1.5 1.5 0 0 1 4.5 4h7A1.5 1.5 0 0 1 13 5.5v6a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 11.5zM3 7h10M5.75 2.75v2.5M10.25 2.75v2.5',
  flag: 'M4 13.5V3.25M4 3.5h7.5L10 6.25 11.5 9H4',
  alarm: 'M8 13.5a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8 6v2.75l1.75 1M3 3.75 4.5 2.5M13 3.75 11.5 2.5',
  more: 'M3.5 8h.01M8 8h.01M12.5 8h.01',
  inbox:
    'M2.5 9.5 4.4 3.9a1 1 0 0 1 .95-.65h5.3a1 1 0 0 1 .95.65l1.9 5.6v3a.75.75 0 0 1-.75.75H3.25a.75.75 0 0 1-.75-.75zM2.5 9.5h3.25l.75 1.5h3l.75-1.5h3.25',
  hash: 'M6.25 3 5 13M11 3 9.75 13M3.25 6.25h10M2.75 9.75h10',
  chevron: 'm4.5 6.5 3.5 3.5 3.5-3.5',
  close: 'm5.5 5.5 5 5m0-5-5 5',
};

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg className={className ?? styles.icon} viewBox="0 0 16 16" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** What gets typed, and the words in it that the field understands. */
const TYPED = 'Coffee with Ali tomorrow 5pm #personal';
const DAY = { start: TYPED.indexOf('tomorrow'), end: TYPED.indexOf('tomorrow') + 'tomorrow'.length };
const TIME_END = TYPED.indexOf('5pm') + '5pm'.length;
const LIST = { start: TYPED.indexOf('#personal'), end: TYPED.length };
/** The task's name once the date and the list are taken out of it */
const NAME = TYPED.slice(0, DAY.start).trim();

/** What the field has made of the first `count` letters: the date's words and label, and the list's. */
function parse(count: number) {
  const date =
    count >= TIME_END
      ? { start: DAY.start, end: TIME_END, label: 'Tomorrow 5:00 PM' }
      : count >= DAY.end
        ? { start: DAY.start, end: DAY.end, label: 'Tomorrow' }
        : null;
  const list = count >= LIST.end ? { ...LIST, label: 'Personal' } : null;
  return { date, list };
}

/**
 * One beat of the loop: how many letters are typed, the Enter key (`up` drawn, then `down`), whether the task is
 * added to the list and how long the beat lasts. `dip` fades the list out to start over.
 */
type Step = { count: number; key?: 'up' | 'down'; added?: boolean; dip?: boolean; ms: number };

/** Typing speed, and the pauses where something new is understood */
const KEY_MS = 80;
const PAUSES: Record<number, number> = { [DAY.end]: 320, [TIME_END]: 520, [LIST.end]: 1300 };

/**
 * The field starts empty and the sentence types out. "tomorrow" lights up as a date as soon as it's whole, and
 * grows to "tomorrow 5pm"; "#personal" lights up as the list; the Date chip and the list menu follow each time.
 * Enter adds the task: it's listed as "Coffee with Ali" with its date and list, and the field is empty again.
 */
const STEPS: Step[] = [
  { count: 0, ms: 900 },
  ...Array.from(TYPED, (_, index) => ({ count: index + 1, ms: PAUSES[index + 1] ?? KEY_MS })),
  { count: TYPED.length, key: 'up', ms: 200 },
  { count: TYPED.length, key: 'down', ms: 160 },
  { count: 0, added: true, ms: 2600 },
  { count: 0, added: true, dip: true, ms: 380 },
];

/** Reduced motion: the sentence typed, its date and list understood, before Enter. */
const FINAL: Step = { count: TYPED.length, ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/** The typed words, with what the field understood tinted: the date, then the list. */
function Words({ count }: { count: number }) {
  const { date, list } = parse(count);
  const text = TYPED.slice(0, count);
  const parts = [];
  let at = 0;
  if (date) {
    parts.push(text.slice(at, date.start));
    parts.push(
      <span key="date" className={styles.token} data-inspect="natural-language-input-date">
        {text.slice(date.start, date.end)}
      </span>,
    );
    at = date.end;
  }
  if (list) {
    parts.push(text.slice(at, list.start));
    parts.push(
      <span key="list" className={styles.token} data-inspect="natural-language-input-list">
        {text.slice(list.start, list.end)}
      </span>,
    );
    at = list.end;
  }
  parts.push(text.slice(at));
  return <>{parts}</>;
}

/**
 * Natural-language input: a to-do app's quick add, under a task in the list (the library's to-do app: white or
 * charcoal, soft grays, teal as the one accent). The task's name is typed as a sentence; the words that say when and
 * where are tinted as they're understood, and the chips under the name show what they became: the date and time,
 * and the list in the menu at the bottom. Enter adds the task with those words taken out of its name.
 */
export function NaturalLanguageInput() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const { date, list } = parse(step.count);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-key={step.key}
      data-added={step.added || undefined}
      data-dip={step.dip || undefined}
      data-empty={step.count === 0 || undefined}
    >
      <div className={styles.page}>
        <div className={styles.stack}>
          <div className={styles.task}>
            <span className={styles.check} />
            <span className={styles.taskName}>Send the board deck</span>
          </div>
          {/* The task Enter adds, folded away until then */}
          <div className={styles.task} data-new>
            <span className={styles.check} />
            <span className={styles.taskName}>{NAME}</span>
            <span className={styles.taskMeta}>
              <span className={styles.taskDate}>
                <Icon d={ICONS.calendar} />
                Tomorrow 5:00 PM
              </span>
              <span className={styles.taskList}>
                Personal
                <Icon d={ICONS.hash} />
              </span>
            </span>
          </div>

          <div className={styles.editor}>
            <div className={styles.fields}>
              <span className={styles.name} role="textbox" data-inspect="natural-language-input">
                <Words count={step.count} />
                <span className={styles.caret} />
                {step.count === 0 && <span className={styles.placeholder}>Task name</span>}
              </span>
              <span className={styles.description}>Description</span>
              <span className={styles.chips}>
                <span className={styles.chip} data-set={date ? '' : undefined} data-inspect="natural-language-input-chip">
                  <Icon d={ICONS.calendar} />
                  {/* Keyed on the label, so each new reading fades in */}
                  <span key={date?.label ?? 'none'} className={styles.chipLabel}>
                    {date?.label ?? 'Date'}
                  </span>
                  {date && <Icon d={ICONS.close} className={styles.clear} />}
                </span>
                <span className={styles.chip}>
                  <Icon d={ICONS.flag} />
                  Priority
                </span>
                <span className={styles.chip} data-optional>
                  <Icon d={ICONS.alarm} />
                  Reminders
                </span>
                <span className={styles.chip} data-more>
                  <Icon d={ICONS.more} className={styles.dots} />
                </span>
              </span>
            </div>
            <div className={styles.footer}>
              <span className={styles.list} data-set={list ? '' : undefined} data-inspect="natural-language-input-list-menu">
                <Icon d={list ? ICONS.hash : ICONS.inbox} className={styles.listIcon} />
                <span key={list?.label ?? 'Inbox'} className={styles.chipLabel}>
                  {list?.label ?? 'Inbox'}
                </span>
                <Icon d={ICONS.chevron} />
              </span>
              <span className={styles.buttons}>
                <span className={styles.cancel}>Cancel</span>
                <span className={styles.add} data-inspect="natural-language-input-submit">
                  Add task
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* The key being pressed, drawn the way a screen recording shows keystrokes */}
        <kbd className={styles.key} aria-hidden="true">
          ↵ Enter
        </kbd>
      </div>
    </div>
  );
}
