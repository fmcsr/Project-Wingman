import { useEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './ToggleSwitch.module.css';

/** One beat of the loop: whether Reminders is on, whether the finger is down on its switch, and how long it lasts. */
type Step = { on: boolean; down?: boolean; ms: number };

/**
 * Reminders is off and the Time row under it gray. A finger taps the switch: the knob stretches under it, then slides
 * over as the track turns green, and Time turns on. A while later the finger taps it off again.
 */
const STEPS: Step[] = [
  { on: false, ms: 1300 },
  { on: false, down: true, ms: 240 },
  { on: true, ms: 2900 },
  { on: true, down: true, ms: 240 },
  { on: false, ms: 1700 },
];

/** Reduced motion: Reminders on, Time ready, no finger. */
const FINAL: Step = { on: true, ms: 0 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/** A switch: the track is the switch itself, the knob a child that slides; `main` marks the one the finger taps. */
function Switch({ on, main }: { on: boolean; main?: boolean }) {
  return (
    <span
      className={styles.switch}
      role="switch"
      aria-checked={on}
      data-on={on || undefined}
      data-main={main || undefined}
      data-inspect="toggle-switch"
    >
      <span className={styles.thumb} data-inspect={main ? 'toggle-switch-thumb' : undefined} />
      {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
      {main && <span className={styles.finger} />}
    </span>
  );
}

/**
 * Toggle switch: an app's Notifications settings in iOS's grouped list, in iOS's own light and dark colors. Each row
 * has its setting on the left and a switch on the right; Time belongs to Reminders and is grayed out while it's off.
 * The loop: a finger taps Reminders on, the knob slides and the track turns green, Time turns on; later it's tapped
 * off again.
 */
export function ToggleSwitch() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div ref={ref} className={styles.tile} data-on={step.on || undefined} data-down={step.down || undefined}>
      <div className={styles.nav}>
        <span className={styles.back}>
          <svg viewBox="0 0 12 20" aria-hidden="true">
            <path d="M10 2 2 10l8 8" />
          </svg>
          <span className={styles.backLabel}>Settings</span>
        </span>
        <span className={styles.title}>Notifications</span>
      </div>

      <ul className={styles.group}>
        <li className={styles.row} data-inspect="toggle-switch-row">
          <span className={styles.label}>Reminders</span>
          <Switch on={step.on} main />
        </li>
        <li
          className={styles.row}
          aria-disabled={!step.on}
          data-off={!step.on || undefined}
          data-inspect="toggle-switch-dependent"
        >
          <span className={styles.label}>Time</span>
          <span className={styles.time}>7:30 AM</span>
        </li>
      </ul>

      <ul className={styles.group}>
        <li className={styles.row} data-inspect="toggle-switch-row">
          <span className={styles.label}>Badges</span>
          <Switch on={false} />
        </li>
      </ul>
    </div>
  );
}
