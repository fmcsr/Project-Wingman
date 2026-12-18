import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './RangeBars.module.css';

type Sky = 'sun' | 'partly' | 'cloud' | 'rain' | 'snow';

/** One day of a forecast: its name, the sky, the chance of rain or snow when there is one, the low and the high in °C. */
type Day = { name: string; sky: Sky; chance?: number; low: number; high: number };

type Place = { city: string; now: number; condition: string; days: Day[] };

/** Ten days from Wednesday, November 18, the day the library's demos are set on. */
const NAMES = ['Today', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const forecast = (days: [Sky, number | undefined, number, number][]) =>
  days.map(([sky, chance, low, high], index) => ({ name: NAMES[index], sky, chance, low, high }));

/** Two places a swipe apart: a mild week by the sea, then a week around freezing. */
const PLACES: Place[] = [
  {
    city: 'Lisbon',
    now: 16,
    condition: 'Mostly Sunny',
    days: forecast([
      ['partly', undefined, 12, 19],
      ['sun', undefined, 12, 20],
      ['partly', undefined, 13, 19],
      ['rain', 60, 13, 17],
      ['rain', 80, 12, 16],
      ['cloud', undefined, 11, 17],
      ['sun', undefined, 10, 18],
      ['sun', undefined, 11, 19],
      ['partly', undefined, 12, 20],
      ['sun', undefined, 13, 21],
    ]),
  },
  {
    city: 'Oslo',
    now: -1,
    condition: 'Cloudy',
    days: forecast([
      ['cloud', undefined, -3, 2],
      ['snow', 70, -2, 1],
      ['snow', 40, -4, 0],
      ['partly', undefined, -6, -1],
      ['sun', undefined, -7, -2],
      ['cloud', undefined, -5, 1],
      ['rain', 50, 0, 4],
      ['rain', 60, 1, 5],
      ['cloud', undefined, -1, 3],
      ['partly', undefined, -3, 2],
    ]),
  },
];

/**
 * The temperature colors, by °C: violet in deep cold, through blue, teal, green and yellow, to orange and red in
 * heat. A bar shows the stretch of this scale between its low and its high, so its color carries the temperature.
 */
const COLORS: [number, string][] = [
  [-12, '#7a6cf2'],
  [-3, '#4f9cf5'],
  [6, '#4fd1c5'],
  [13, '#9ad95a'],
  [19, '#f4d03f'],
  [25, '#f59b3c'],
  [32, '#ec5b3b'],
];

/**
 * A place's shared scale, the lowest low to the highest high of its ten days, and the gradient laid along it: every
 * bar in the place draws the same gradient across the whole track and shows only its own stretch of it.
 */
function scale(place: Place) {
  const min = Math.min(...place.days.map((day) => day.low));
  const max = Math.max(...place.days.map((day) => day.high));
  const at = (temperature: number) => (temperature - min) / (max - min);
  const stops = COLORS.map(([temperature, color]) => `${color} ${(at(temperature) * 100).toFixed(1)}%`);
  return { at, gradient: `linear-gradient(to right, ${stops.join(', ')})` };
}

/** Weather symbols in the system's multicolor style: yellow sun, white clouds, blue drops, white flakes. */
const CLOUD = 'M7 17h10a3.5 3.5 0 0 0 .6-6.95 5 5 0 0 0-9.65-.9A3.95 3.95 0 0 0 7 17z';
const RAYS = 'M12 3.2v1.9M12 18.9v1.9M3.2 12h1.9M18.9 12h1.9M5.8 5.8l1.3 1.3M16.9 16.9l1.3 1.3M5.8 18.2l1.3-1.3M16.9 7.1l1.3-1.3';

function SkyIcon({ sky }: { sky: Sky }) {
  let symbol: ReactNode;
  if (sky === 'sun') {
    symbol = (
      <>
        <path className={styles.rays} d={RAYS} />
        <circle className={styles.sun} cx="12" cy="12" r="4.4" />
      </>
    );
  } else if (sky === 'partly') {
    symbol = (
      <>
        <g transform="translate(4.2 -3.4) scale(0.72)">
          <path className={styles.rays} d={RAYS} />
          <circle className={styles.sun} cx="12" cy="12" r="4.4" />
        </g>
        <path className={styles.cloud} d={CLOUD} transform="translate(-1.6 2.4)" />
      </>
    );
  } else if (sky === 'cloud') {
    symbol = <path className={styles.cloud} d={CLOUD} transform="translate(0 1.5)" />;
  } else {
    symbol = (
      <>
        <path className={styles.cloud} d={CLOUD} transform="translate(0 -2.5)" />
        {sky === 'rain' ? (
          <path className={styles.drops} d="M8.6 17.2 7.5 20M12.6 17.2 11.5 20M16.6 17.2 15.5 20" />
        ) : (
          <g className={styles.flakes}>
            <circle cx="8" cy="18.4" r="1.15" />
            <circle cx="12" cy="20" r="1.15" />
            <circle cx="16" cy="18.4" r="1.15" />
          </g>
        )}
      </>
    );
  }
  return (
    <svg className={styles.symbol} viewBox="0 0 24 24" aria-hidden="true">
      {symbol}
    </svg>
  );
}

/**
 * One beat of the loop: the place on screen, whether each place's bars have grown in, which side the finger is on and
 * whether it's touching the screen, and how long the beat lasts.
 */
type Step = { page: 0 | 1; grown: [boolean, boolean]; finger: 'left' | 'right'; touch?: boolean; ms: number };

/**
 * Lisbon's bars grow out from their middles, top to bottom, and today's dot lands on the current temperature. A
 * finger swipes to Oslo, whose bars grow in, in blues, on a scale of their own; then it swipes back.
 */
const STEPS: Step[] = [
  { page: 0, grown: [false, false], finger: 'right', ms: 300 },
  { page: 0, grown: [true, false], finger: 'right', ms: 3600 },
  { page: 0, grown: [true, false], finger: 'right', touch: true, ms: 260 },
  { page: 1, grown: [true, false], finger: 'left', touch: true, ms: 480 },
  { page: 1, grown: [false, false], finger: 'left', ms: 160 },
  { page: 1, grown: [false, true], finger: 'left', ms: 3600 },
  { page: 1, grown: [false, true], finger: 'left', touch: true, ms: 260 },
  { page: 0, grown: [false, true], finger: 'right', touch: true, ms: 480 },
  { page: 0, grown: [false, false], finger: 'right', ms: 160 },
];

/** Reduced motion: Lisbon, every bar grown and today's dot on 16°. */
const FINAL: Step = { page: 0, grown: [true, false], finger: 'right', ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

function Forecast({ place, grown }: { place: Place; grown: boolean }) {
  const { at, gradient } = scale(place);
  const today = place.days[0];

  return (
    <div className={styles.page} data-grown={grown || undefined}>
      <div className={styles.place}>
        <span className={styles.city}>{place.city}</span>
        <span className={styles.conditions}>
          {place.now}° | {place.condition}
        </span>
      </div>

      <div className={styles.card} data-inspect="range-bars">
        <div className={styles.cardHeader} data-inspect="range-bars-header">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2.75 3.75h10.5v9.5H2.75zM2.75 6.5h10.5M5.25 2.25v2.5M10.75 2.25v2.5" />
          </svg>
          10-Day Forecast
        </div>
        {place.days.map((day, index) => {
          const lo = at(day.low);
          const hi = at(day.high);
          return (
            <div
              key={index}
              className={styles.row}
              style={{ '--lo': lo, '--hi': hi, '--mid': (lo + hi) / 2, '--i': index } as CSSProperties}
            >
              <span className={styles.day}>{day.name}</span>
              <span className={styles.sky} data-inspect="range-bars-sky">
                <SkyIcon sky={day.sky} />
                {day.chance !== undefined && <span className={styles.chance}>{day.chance}%</span>}
              </span>
              <span className={styles.low} data-inspect="range-bars-low">
                {day.low}°
              </span>
              <span className={styles.track} data-inspect="range-bars-track">
                <span className={styles.bar} style={{ backgroundImage: gradient }} data-inspect="range-bars-bar" />
                {day === today && (
                  <span
                    className={styles.now}
                    style={{ '--at': at(place.now) } as CSSProperties}
                    data-inspect="range-bars-now"
                  />
                )}
              </span>
              <span className={styles.high} data-inspect="range-bars-high">
                {day.high}°
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Temperature range bars: a weather app's ten-day forecast, in the style of the phone's own weather app. Each row
 * has the day, the sky, the low, a bar and the high; every bar sits on the same scale, the week's lowest low to its
 * highest high, so the days line up against each other, and is colored by the temperatures it spans. A white dot
 * marks the temperature now on today's bar. Light theme shows a day sky, dark a night sky. The loop grows the bars
 * out from their middles and swipes to a colder city and back.
 */
export function RangeBars() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-page={step.page}
      data-finger={step.finger}
      data-touch={step.touch || undefined}
    >
      <div className={styles.strip}>
        {PLACES.map((place, index) => (
          <Forecast key={place.city} place={place} grown={step.grown[index]} />
        ))}
      </div>

      {/* The bottom bar, where the tile is tall enough: the map, a dot per place, the list of places */}
      <div className={styles.toolbar}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2zM9 4.5v13M15 6.5v13" />
        </svg>
        <span className={styles.pages} data-inspect="range-bars-pages">
          <svg className={styles.here} viewBox="0 0 12 12" data-current={step.page === 0 || undefined} aria-hidden="true">
            <path d="M10.5 1.5 1.5 5.4l4.1 1 1 4.1z" />
          </svg>
          <span className={styles.dot} data-current={step.page === 1 || undefined} />
        </span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8.5 6.5h12M8.5 12h12M8.5 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01" />
        </svg>
      </div>

      {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
      <span className={styles.finger} />
    </div>
  );
}
