import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';
import { fadeThroughEasings } from './fadeThroughEasing';
import styles from './FadeThrough.module.css';

/** Material's fade through, the values the specs quote: a long duration on the emphasized easing. */
const FADES = fadeThroughEasings(MATERIAL_EASING.emphasized);

const MOTION = {
  '--duration': `${MATERIAL_DURATION.long1}ms`,
  '--emphasized': MATERIAL_EASING.emphasized,
  '--fade-out': FADES.out,
  '--fade-in': FADES.in,
} as CSSProperties;

type Tab = 0 | 1 | 2;

type Step = { tab: Tab; touch?: Tab; ms: number };

/** The loop: the finger taps Clock, then Timer, then Alarm, resting on each. */
const STEPS: Step[] = [
  { tab: 0, ms: 1600 },
  { tab: 0, touch: 1, ms: 160 },
  { tab: 1, ms: 2000 },
  { tab: 1, touch: 2, ms: 160 },
  { tab: 2, ms: 2000 },
  { tab: 2, touch: 0, ms: 160 },
];

/** The still picture: the Clock tab, the middle one. */
const FINAL: Step = { tab: 1, ms: 0 };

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

function Icon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg className={`${styles.icon} ${className ?? ''}`} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

const ALARMS = [
  { time: '6:30', period: 'AM', days: 'Mon, Tue, Wed, Thu, Fri', on: true },
  { time: '7:45', period: 'AM', days: 'Sat · Swim', on: false },
  { time: '9:00', period: 'AM', days: 'Sun · Run club', on: true },
];

const CITIES = [
  { city: 'Lisbon', offset: 'Today, 5 hr ahead', time: '2:41 PM' },
  { city: 'Tokyo', offset: 'Tomorrow, 14 hr ahead', time: '11:41 PM' },
  { city: 'Vancouver', offset: 'Today, 3 hr behind', time: '6:41 AM' },
];

/** The navigation bar's destinations, with their icons outlined and, when selected, filled */
const DESTINATIONS = [
  {
    label: 'Alarm',
    icon: (
      <>
        <circle cx="12" cy="13" r="7.5" />
        <path d="M12 9v4l2.5 2.5M4.5 5 7 2.8M19.5 5 17 2.8" />
      </>
    ),
  },
  {
    label: 'Clock',
    icon: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </>
    ),
  },
  {
    label: 'Timer',
    icon: (
      <>
        <circle cx="12" cy="13.5" r="7.5" />
        <path d="M12 10v3.5M9.5 2.5h5M18.5 6.5 20 5" />
      </>
    ),
  },
];

/**
 * Fade through: a clock app on an Android phone in Material 3, its three destinations in a navigation bar. They have
 * nothing to do with each other, so a tap on another one doesn't slide anything: the page that's there fades out
 * almost at once, and the new one fades in while it grows from 92% to its full size. The navigation bar stays put.
 */
export function FadeThrough() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div ref={ref} className={styles.tile} style={MOTION} data-touch={step.touch}>
      <div className={styles.screen}>
        <div className={styles.app}>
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

          {/* The three pages, one over the other; only the selected one is shown */}
          <div className={styles.pages} data-inspect="fade-through">
            <div className={styles.page} data-current={step.tab === 0 || undefined}>
              <span className={styles.title}>
                Alarm
                <Icon className={styles.titleAction}>
                  <path d="M12 5v14M5 12h14" />
                </Icon>
              </span>
              <div className={styles.cards}>
                {ALARMS.map((alarm) => (
                  <span key={alarm.time} className={styles.alarm} data-on={alarm.on || undefined}>
                    <span className={styles.alarmText}>
                      <span className={styles.alarmTime}>
                        {alarm.time}
                        <span className={styles.period}>{alarm.period}</span>
                      </span>
                      <span className={styles.days}>{alarm.days}</span>
                    </span>
                    <span className={styles.switch} />
                  </span>
                ))}
              </div>
            </div>

            <div className={styles.page} data-current={step.tab === 1 || undefined}>
              <span className={styles.title}>Clock</span>
              <span className={styles.now}>
                9:41<span className={styles.nowPeriod}>AM</span>
              </span>
              <span className={styles.date}>Thu, Dec 18</span>
              <div className={styles.cities}>
                {CITIES.map((city) => (
                  <span key={city.city} className={styles.city}>
                    <span className={styles.cityText}>
                      <span className={styles.cityName}>{city.city}</span>
                      <span className={styles.days}>{city.offset}</span>
                    </span>
                    <span className={styles.cityTime}>{city.time}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className={styles.page} data-current={step.tab === 2 || undefined}>
              <span className={styles.title}>Timer</span>
              <span className={styles.timer}>
                <svg className={styles.ring} viewBox="0 0 100 100" aria-hidden="true">
                  <circle className={styles.track} cx="50" cy="50" r="46" />
                  <circle className={styles.left} cx="50" cy="50" r="46" pathLength="100" />
                </svg>
                <span className={styles.timerText}>
                  <span className={styles.timerLabel}>Tea</span>
                  <span className={styles.timerTime}>3:12</span>
                  <span className={styles.timerAdd}>+1:00</span>
                </span>
              </span>
              <span className={styles.timerActions}>
                <span className={styles.tonal}>Reset</span>
                <span className={styles.pause}>
                  <Icon>
                    <path className={styles.filled} d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                  </Icon>
                </span>
              </span>
            </div>
          </div>

          {/* The navigation bar: it stays while the pages change above it */}
          <div className={styles.nav} data-inspect="fade-through-nav">
            {DESTINATIONS.map((destination, index) => (
              <span key={destination.label} className={styles.item} data-selected={step.tab === index || undefined}>
                <span
                  className={styles.indicator}
                  data-inspect={step.tab === index ? 'fade-through-indicator' : undefined}
                >
                  <Icon>{destination.icon}</Icon>
                </span>
                <span className={styles.label}>{destination.label}</span>
                <span className={styles.finger} data-shown={step.touch === index || undefined} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
