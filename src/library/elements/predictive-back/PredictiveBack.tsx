import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import {
  cancelEasing,
  COMMIT_DURATION,
  COMMIT_EASING,
  commitFadeEasing,
  dragEasing,
  screenProgress,
} from './gesture';
import styles from './PredictiveBack.module.css';

/** The drawn finger's own drag: it eases in and out, as a hand does. Not a platform value. */
const FINGER_CURVE = 'cubic-bezier(0.45, 0, 0.55, 1)';

/**
 * How a step moves into place: the finger dragging (the screens follow through the gesture curve), the screens
 * springing back when the gesture is cancelled, the back finishing, Display opening again, or nothing.
 */
type Motion = 'none' | 'drag' | 'cancel' | 'commit' | 'open';

type Step = {
  /** How far the back gesture has come, 0–1 */
  progress: number;
  /** Where the finger is, as the gesture's progress; it stays there when the finger lifts */
  finger: number;
  /** The finger on the screen's edge */
  down?: boolean;
  /** A back gesture under way: the screen behind is in place for it, dimmed */
  gesture?: boolean;
  /** The back has finished: Settings is the screen */
  done?: boolean;
  /** Display isn't open: Settings is the screen, and the finger may tap Display */
  closed?: boolean;
  tap?: boolean;
  motion: Motion;
  /** How long the move takes, when the finger drags */
  time?: number;
  ms: number;
};

/**
 * The loop: on Display, the finger drags in from the left edge and the screen shrinks away from it, Settings showing
 * behind; it drags back and lets go, and the screen springs back. Then a second drag, further, and it lets go: Display
 * slides off and Settings fills the screen. The finger taps Display to open it again.
 */
const SCRIPT: Step[] = [
  { progress: 0, finger: 0, motion: 'none', ms: 1100 },
  { progress: 0, finger: 0, down: true, gesture: true, motion: 'none', ms: 140 },
  { progress: 0.7, finger: 0.7, down: true, gesture: true, motion: 'drag', time: 520, ms: 820 },
  { progress: 0.2, finger: 0.2, down: true, gesture: true, motion: 'drag', time: 460, ms: 520 },
  { progress: 0, finger: 0.2, gesture: true, motion: 'cancel', ms: 900 },
  { progress: 0, finger: 0, down: true, gesture: true, motion: 'none', ms: 140 },
  { progress: 0.8, finger: 0.8, down: true, gesture: true, motion: 'drag', time: 520, ms: 720 },
  { progress: 0.8, finger: 0.8, gesture: true, done: true, motion: 'commit', ms: 500 },
  { progress: 0, finger: 0, closed: true, motion: 'none', ms: 1000 },
  { progress: 0, finger: 0, closed: true, tap: true, motion: 'none', ms: 160 },
  { progress: 0, finger: 0, motion: 'open', ms: 1100 },
];

/** The still picture: the finger partway in from the edge, Display shrunk and Settings showing behind it. */
const FINAL: Step = { progress: 0.55, finger: 0.55, down: true, gesture: true, motion: 'none', ms: 0 };

/** Each step's easing for the screens, worked out once from where the gesture was before it. */
const EASINGS = SCRIPT.map((step, index) => {
  const before = SCRIPT[(index + SCRIPT.length - 1) % SCRIPT.length];
  if (step.motion === 'drag') {
    return { easing: dragEasing(before.progress, step.progress, FINGER_CURVE), duration: step.time ?? 0 };
  }
  if (step.motion === 'cancel') return cancelEasing(before.progress);
  return { easing: 'linear', duration: 0 };
});

const MOTION = {
  '--finger-curve': FINGER_CURVE,
  '--commit-time': `${COMMIT_DURATION}ms`,
  '--commit-easing': COMMIT_EASING,
  '--commit-fade': commitFadeEasing(),
} as CSSProperties;

/** Steps through the script while `playing`; each step lasts its own time, and a held step starts over. */
function useScript(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % SCRIPT.length), SCRIPT[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? { step: FINAL, ease: EASINGS[0] } : { step: SCRIPT[index], ease: EASINGS[index] };
}

function Icon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg className={`${styles.icon} ${className ?? ''}`} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

function StatusBar() {
  return (
    <div className={styles.statusBar}>
      <span>9:41</span>
      <span className={styles.camera} />
      <span className={styles.indicators}>
        <Icon>
          <path className={styles.filled} d="M12 20.5 1.5 8.2a15.6 15.6 0 0 1 21 0z" />
        </Icon>
        <Icon>
          <path className={styles.filled} d="M2.5 20.5h18v-18z" />
        </Icon>
        <Icon>
          <path
            className={styles.filled}
            d="M9.5 2.5h5v2h2a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1h2z"
          />
        </Icon>
      </span>
    </div>
  );
}

/** Settings' categories, each with its icon in a tinted circle. Display is the one the loop goes in and out of. */
const CATEGORIES = [
  { title: 'Network & internet', detail: 'Wi‑Fi, hotspot', icon: <path d="M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9 16.5a4 4 0 0 1 6 0M12 20h0" /> },
  { title: 'Connected devices', detail: 'Bluetooth, pairing', icon: <path d="m7 7 10 10-5 4V3l5 4L7 17" /> },
  {
    title: 'Display',
    detail: 'Dark theme, font size, brightness',
    icon: <path d="M4 5h16v11H4zM9 20h6M12 16v4" />,
    display: true,
  },
  { title: 'Battery', detail: '64% · Should last until 9 PM', icon: <path d="M9 3h6M7 5h10v16H7zM10 13h4" /> },
  { title: 'Notifications', detail: 'History, conversations', icon: <path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4" /> },
];

/** A setting with a switch, on or off */
function SwitchRow({ title, detail, on }: { title: string; detail: string; on?: boolean }) {
  return (
    <span className={styles.setting}>
      <span className={styles.settingText}>
        <span className={styles.settingTitle}>{title}</span>
        <span className={styles.settingDetail}>{detail}</span>
      </span>
      <span className={styles.switch} data-on={on || undefined} />
    </span>
  );
}

/**
 * Predictive back: Android's Settings, with Display open over the list. As the finger drags in from the left edge,
 * Display shrinks and moves away from it, showing Settings waiting behind, dimmed, and a back arrow appears at the
 * edge: people see where Back leads before they let go. Dragging back and letting go cancels, and Display springs
 * back; letting go further along finishes, and Display slides off as Settings fills the screen.
 */
export function PredictiveBack() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { step, ease } = useScript(playing, final);

  const style = {
    ...MOTION,
    '--p': screenProgress(step.progress).toFixed(4),
    '--c': step.done ? 1 : 0,
    '--g': step.gesture ? 1 : 0,
    '--touch': step.finger,
    '--ease': ease.easing,
    '--time': `${ease.duration}ms`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={style}
      data-motion={step.motion}
      data-down={step.down || undefined}
      data-closed={step.closed || undefined}
      data-tap={step.tap || undefined}
    >
      <div className={styles.screen}>
        {/* Settings: the screen Back leads to, waiting behind Display */}
        <div className={styles.previous} data-inspect="predictive-back-previous">
          <span className={styles.largeTitle}>Settings</span>
          <span className={styles.search}>
            <Icon>
              <circle cx="10.5" cy="10.5" r="6" />
              <path d="m15 15 5 5" />
            </Icon>
            Search Settings
          </span>
          <span className={styles.categories}>
            {CATEGORIES.map((category) => (
              <span key={category.title} className={styles.category} data-display={category.display || undefined}>
                <span className={styles.categoryIcon}>
                  <Icon>{category.icon}</Icon>
                </span>
                <span className={styles.settingText}>
                  <span className={styles.settingTitle}>{category.title}</span>
                  <span className={styles.settingDetail}>{category.detail}</span>
                </span>
              </span>
            ))}
          </span>
        </div>

        <span className={styles.scrim} />

        {/* Display: the screen on top, which the gesture takes away */}
        <div className={styles.current} data-inspect="predictive-back">
          <div className={styles.appBar}>
            <Icon>
              <path d="M20 12H5M11 5.5 4.5 12l6.5 6.5" />
            </Icon>
          </div>
          <span className={styles.title}>Display</span>
          <span className={styles.section}>Brightness</span>
          <span className={styles.setting}>
            <span className={styles.settingText}>
              <span className={styles.settingTitle}>Brightness level</span>
              <span className={styles.slider}>
                <span className={styles.sliderActive} />
                <span className={styles.sliderHandle} />
                <span className={styles.sliderInactive} />
              </span>
            </span>
          </span>
          <SwitchRow title="Adaptive brightness" detail="Adjusts to your surroundings" on />
          <span className={styles.section}>Appearance</span>
          <SwitchRow title="Dark theme" detail="Turns on at sunset" />
          <span className={styles.setting}>
            <span className={styles.settingText}>
              <span className={styles.settingTitle}>Screen timeout</span>
              <span className={styles.settingDetail}>After 30 seconds</span>
            </span>
          </span>
        </div>

        {/* The back arrow: it comes in from the edge with the finger, to say that letting go goes back */}
        <span className={styles.arrow} data-inspect="predictive-back-arrow">
          <Icon>
            <path d="M14.5 6 8.5 12l6 6" />
          </Icon>
        </span>

        <StatusBar />

        {/* The finger: a touch drawn on the screen, as a screen recording shows it, at the edge and on Display */}
        <span className={styles.finger} data-for="edge" />
        <span className={styles.finger} data-for="row" />
      </div>
    </div>
  );
}
