import { useEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import styles from './MorphingButton.module.css';

/** The reminder typed into the card. */
const TYPED = 'Book a table for Maya';

/** Where the finger touches: the + button, the card's Add button, and the new reminder's circle. */
type Touch = 'plus' | 'add' | 'circle';

type Frame = {
  /** Whether the button has grown into the card. */
  open: boolean;
  /** The glyph on the button, or in the card's corner. */
  icon: 'plus' | 'close' | 'check';
  /** How much of the reminder is typed. */
  typed: number;
  /** The new reminder in the list: not yet there, added, ticked off, then gone. */
  added?: 'shown' | 'done';
  touch?: Touch;
  ms: number;
};

/** Typing the reminder, at 90ms a key. */
const TYPING: Frame[] = Array.from({ length: TYPED.length }, (_, index) => ({
  open: true,
  icon: 'close',
  typed: index + 1,
  ms: 90,
}));

/**
 * The loop: the finger taps +, the button grows into the New Reminder card (its contents fade in once its size
 * settles), the reminder is typed, Add is tapped, and the card shrinks back into the button, which shows a check
 * while the reminder joins the list. Then the finger ticks the reminder off, and it leaves the list.
 */
const SCRIPT: Frame[] = [
  { open: false, icon: 'plus', typed: 0, ms: 800 },
  { open: false, icon: 'plus', typed: 0, touch: 'plus', ms: 160 },
  { open: true, icon: 'close', typed: 0, ms: 1000 },
  ...TYPING,
  { open: true, icon: 'close', typed: TYPED.length, ms: 800 },
  { open: true, icon: 'close', typed: TYPED.length, touch: 'add', ms: 160 },
  { open: false, icon: 'check', typed: TYPED.length, added: 'shown', ms: 1300 },
  { open: false, icon: 'plus', typed: 0, added: 'shown', ms: 900 },
  { open: false, icon: 'plus', typed: 0, added: 'shown', touch: 'circle', ms: 160 },
  { open: false, icon: 'plus', typed: 0, added: 'done', ms: 800 },
  { open: false, icon: 'plus', typed: 0, ms: 700 },
];

/** The still picture: the card open, the reminder typed, Add ready. */
const FINAL: Frame = { open: true, icon: 'close', typed: TYPED.length, ms: 0 };

/** Steps through the script while `playing`; each frame lasts its own time, and a held frame starts over. */
function useScript(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % SCRIPT.length), SCRIPT[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing]);

  return final ? FINAL : SCRIPT[index];
}

/** A fingertip on the screen while it touches, centered on what it touches. */
function Finger({ down }: { down: boolean }) {
  return <span className={styles.finger} data-down={down || undefined} />;
}

/** The list's reminders: a title, and a due time for some. */
const REMINDERS = [
  { title: 'Return the library books' },
  { title: 'Call Kofi about the lease', due: 'Today, 2 PM' },
  { title: 'Water the ferns' },
];

/**
 * Morphing button: a reminders app's Today list on an iPhone, with a round + button floating at the bottom right in
 * the list's orange. Tapped, the button itself stretches and rounds into a New Reminder card along the bottom of the
 * screen: the + gives way to the card's close button in its corner, and the card's contents fade in once its size
 * settles. Add shrinks the card back into the button, which shows a check before the + returns.
 */
export function MorphingButton() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useScript(playing, final);
  const typing = frame.typed > 0 && frame.typed < TYPED.length;

  return (
    <div ref={ref} className={styles.tile}>
      <div className={styles.screen}>
        <div className={styles.statusBar}>
          <span className={styles.time}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>

        <h3 className={styles.title}>Today</h3>
        <ul className={styles.list}>
          {REMINDERS.map((reminder) => (
            <li key={reminder.title} className={styles.row}>
              <span className={styles.circle} />
              <span className={styles.text}>
                {reminder.title}
                {reminder.due && <span className={styles.due}>{reminder.due}</span>}
              </span>
            </li>
          ))}
          <li className={`${styles.row} ${styles.added}`} data-state={frame.added}>
            <span className={styles.circle}>
              <Finger down={frame.touch === 'circle'} />
            </span>
            <span className={styles.text}>
              {TYPED}
              <span className={styles.due}>Today, 6 PM</span>
            </span>
          </li>
        </ul>

        <span className={styles.morph} data-open={frame.open || undefined} data-inspect="morphing-button">
          <span className={styles.content}>
            <span className={styles.heading}>New Reminder</span>
            <span className={styles.field} data-inspect="morphing-button-field">
              {TYPED.slice(0, frame.typed)}
              {!final && <span className={styles.caret} data-typing={typing || undefined} />}
              {frame.typed === 0 && <span className={styles.placeholder}>Title</span>}
            </span>
            <span className={styles.options}>
              <span className={styles.chip}>
                <svg className={styles.chipIcon} viewBox="0 0 12 12" aria-hidden="true">
                  <rect x="1" y="2" width="10" height="9" rx="2" />
                  <path d="M1 5h10M4 1v2M8 1v2" />
                </svg>
                Today
              </span>
              <span className={styles.chip}>
                <svg className={styles.chipIcon} viewBox="0 0 12 12" aria-hidden="true">
                  <circle cx="6" cy="6" r="5" />
                  <path d="M6 3.2V6l1.8 1.2" />
                </svg>
                6 PM
              </span>
              <span
                className={styles.add}
                data-pressed={frame.touch === 'add' || undefined}
                data-inspect="morphing-button-action"
              >
                Add
                <Finger down={frame.touch === 'add'} />
              </span>
            </span>
          </span>

          <span className={styles.icon} data-icon={frame.icon} data-inspect="morphing-button-icon">
            <svg className={styles.plus} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <svg className={styles.close} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7.5 7.5l9 9M16.5 7.5l-9 9" />
            </svg>
            <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 12.5l4 4 8-9" />
            </svg>
          </span>
        </span>

        <span className={styles.plusTouch}>
          <Finger down={frame.touch === 'plus'} />
        </span>
      </div>
    </div>
  );
}
