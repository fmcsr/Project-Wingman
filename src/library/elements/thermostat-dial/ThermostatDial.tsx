import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './ThermostatDial.module.css';

/** The dial's scale, in °C, and the room's temperature, which the target is set against. */
const MIN = 10;
const MAX = 30;
const ROOM = 20;

/*
 * The dial, in a 240 × 240 picture: a ring of radius 92 and 14 thick, open at the bottom, running 270° from 10° on
 * the lower left to 30° on the lower right, with a tick every half degree outside it.
 */
const C = 120;
const R = 92;
const SWEEP = 270;

/** Where on the ring a temperature sits, in degrees clockwise from the top. */
const angleOf = (temperature: number) => -SWEEP / 2 + ((temperature - MIN) / (MAX - MIN)) * SWEEP;

/** The point `radius` from the middle at `angle` degrees clockwise from the top. */
function point(radius: number, angle: number) {
  const radians = (angle * Math.PI) / 180;
  return [C + radius * Math.sin(radians), C - radius * Math.cos(radians)];
}

/** A clockwise arc along the ring from one angle to another. */
function arc(from: number, to: number) {
  const [x1, y1] = point(R, from);
  const [x2, y2] = point(R, to);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

const TRACK = arc(angleOf(MIN), angleOf(MAX));

/** A tick for every half degree: longer on whole degrees. */
const TICKS = Array.from({ length: (MAX - MIN) * 2 + 1 }, (_, index) => {
  const temperature = MIN + index / 2;
  const angle = angleOf(temperature);
  const [x1, y1] = point(104, angle);
  const [x2, y2] = point(Number.isInteger(temperature) ? 113 : 110, angle);
  return { temperature, d: `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}` };
});

/** What the system does for a target: heat the room up to it, cool it down to it, or nothing when they match. */
type Mode = 'heat' | 'cool' | 'idle';

const LABELS: Record<Mode, string> = { heat: 'Heating to', cool: 'Cooling to', idle: 'Set to' };

/** One moment of the loop: the target where the thumb is (it glides), whether the finger is on it, and the fade. */
type Frame = { target: number; touch: boolean; dim: boolean };

/*
 * The loop, in ms: the finger lands on the thumb at 20°, drags it up to 22° and lets go; a while later it drags it
 * down past the room's 20° to 19° and lets go; then the dial fades back to 20°.
 */
const TOUCH_AT = 700;
const UP_AT = 900;
const UP_MS = 1500;
const LIFT_AT = 2600;
const RETOUCH_AT = 5000;
const DOWN_AT = 5200;
const DOWN_MS = 2000;
const RELIFT_AT = 7400;
const DIP_AT = 9800;
const DIP_MS = 300;
const LOOP_MS = 10400;

const clamp = (t: number) => Math.min(Math.max(t, 0), 1);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

function frameAt(t: number): Frame {
  if (t >= DIP_AT + DIP_MS) return { target: ROOM, touch: false, dim: false };
  if (t >= DIP_AT) return { target: 19, touch: false, dim: true };
  if (t >= RELIFT_AT) return { target: 19, touch: false, dim: false };
  if (t >= DOWN_AT) return { target: 22 - 3 * easeInOut(clamp((t - DOWN_AT) / DOWN_MS)), touch: true, dim: false };
  if (t >= RETOUCH_AT) return { target: 22, touch: true, dim: false };
  if (t >= LIFT_AT) return { target: 22, touch: false, dim: false };
  if (t >= UP_AT) return { target: ROOM + 2 * easeInOut(clamp((t - UP_AT) / UP_MS)), touch: true, dim: false };
  return { target: ROOM, touch: t >= TOUCH_AT, dim: false };
}

/** Reduced motion: heating to 22°, the finger resting on the thumb. */
const FINAL: Frame = { target: 22, touch: true, dim: false };

const same = (a: Frame, b: Frame) => a.target === b.target && a.touch === b.touch && a.dim === b.dim;

/** Runs the loop while `playing` and holds wherever it is otherwise; it renders only while something changes. */
function useFrame(playing: boolean, final: boolean) {
  const [frame, setFrame] = useState(() => frameAt(0));
  const elapsed = useRef(0);

  useEffect(() => {
    if (!playing) return;
    const begin = performance.now() - elapsed.current;
    let id = requestAnimationFrame(function tick(now) {
      elapsed.current = (now - begin) % LOOP_MS;
      const next = frameAt(elapsed.current);
      setFrame((current) => (same(current, next) ? current : next));
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [playing]);

  return final ? FINAL : frame;
}

const MODES = [
  { label: 'Heat', icon: 'M12 3.5c.6 3-2.4 4.4-2.4 7.3a2.4 2.4 0 0 0 4.8 0c0-.9-.3-1.6-.8-2.3 2.6 1.3 4.1 3.6 4.1 6.2a5.7 5.7 0 0 1-11.4 0c0-4.6 4.5-6.4 5.7-11.2z' },
  { label: 'Cool', icon: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5' },
  { label: 'Auto', icon: 'M19 12a7 7 0 1 1-2.05-4.95M19 4.5V8h-3.5' },
  { label: 'Off', icon: 'M12 3.5V11M7.2 6.3a7 7 0 1 0 9.6 0' },
];

/**
 * Thermostat dial: a smart-home app's thermostat, a round dial with the target temperature large in the middle, a
 * tick every half degree around the ring and a thumb to drag. The ring lights up between the room's temperature and
 * the target: warm when the target is above it ("Heating to"), cool when below ("Cooling to"). Flat colors, no glow.
 * The loop drags the thumb up to 22° and then down to 19°.
 */
export function ThermostatDial() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useFrame(playing, final);
  // The thumb glides; the number and the system's response go by half degrees, as the dial's steps
  const target = Math.round(frame.target * 2) / 2;
  let mode: Mode = 'idle';
  if (target > ROOM) mode = 'heat';
  else if (target < ROOM) mode = 'cool';
  const angle = angleOf(frame.target);
  const roomAngle = angleOf(ROOM);
  const [thumbX, thumbY] = point(R, angle);
  const [roomX, roomY] = point(R, roomAngle);
  const low = Math.min(target, ROOM);
  const high = Math.max(target, ROOM);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-mode={mode}
      data-touch={frame.touch || undefined}
      data-dim={frame.dim || undefined}
    >
      <div className={styles.screen}>
        <div className={styles.header}>
          <svg className={styles.back} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5.5 8.5 12l6.5 6.5" />
          </svg>
          <span className={styles.titles}>
            <span className={styles.name}>Living room</span>
            <span className={styles.device}>Thermostat · Auto</span>
          </span>
          <svg className={styles.more} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 6.5h.01M12 12h.01M12 17.5h.01" />
          </svg>
        </div>

        <div className={styles.stage}>
          <div className={styles.dial} data-inspect="thermostat-dial">
            <svg className={styles.ring} viewBox="0 0 240 240" aria-hidden="true">
              <g className={styles.ticks} data-inspect="thermostat-dial-ticks">
                {TICKS.map((tick) => (
                  <path
                    key={tick.temperature}
                    d={tick.d}
                    data-lit={(mode !== 'idle' && tick.temperature >= low && tick.temperature <= high) || undefined}
                  />
                ))}
              </g>
              <path className={styles.track} d={TRACK} />
              {mode !== 'idle' && (
                <path
                  className={styles.arc}
                  d={frame.target > ROOM ? arc(roomAngle, angle) : arc(angle, roomAngle)}
                  data-inspect="thermostat-dial-arc"
                />
              )}
              <circle className={styles.roomDot} cx={roomX} cy={roomY} r="3.5" data-inspect="thermostat-dial-room" />
              <circle className={styles.thumb} cx={thumbX} cy={thumbY} r="11.5" data-inspect="thermostat-dial-thumb" />
            </svg>

            <div className={styles.readout}>
              <span className={styles.status} data-inspect="thermostat-dial-status">
                {LABELS[mode]}
              </span>
              <span className={styles.target} data-inspect="thermostat-dial-target">
                {target}
                <span className={styles.degree}>°</span>
              </span>
              <span className={styles.indoor} data-inspect="thermostat-dial-room">
                Indoor {ROOM}°
              </span>
            </div>

            <span className={styles.steppers} data-inspect="thermostat-dial-steppers">
              <span className={styles.step}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.5 12h11" />
                </svg>
              </span>
              <span className={styles.step}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.5 12h11M12 6.5v11" />
                </svg>
              </span>
            </span>

            {/* The finger: a touch drawn on the screen, as a screen recording shows it, on the thumb as it moves */}
            <span
              className={styles.finger}
              style={{ '--x': `${(thumbX / 240) * 100}%`, '--y': `${(thumbY / 240) * 100}%` } as CSSProperties}
            />
          </div>
        </div>

        {/* What else the thermostat knows, where the tile is tall enough */}
        <div className={styles.stats}>
          <span className={styles.stat}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3.5c3.2 4 5.5 7.2 5.5 10a5.5 5.5 0 0 1-11 0c0-2.8 2.3-6 5.5-10z" />
            </svg>
            Humidity
            <b>41%</b>
          </span>
          <span className={styles.stat}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 18.5h9.5a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6-1A4 4 0 0 0 7 18.5zM15.5 4.5v1.2M20.2 6.4l-.9.9M21.5 11h-1.2" />
            </svg>
            Outside
            <b>9°</b>
          </span>
        </div>

        <div className={styles.modes} data-inspect="thermostat-dial-mode">
          {MODES.map((option) => (
            <span key={option.label} className={styles.option} data-selected={option.label === 'Auto' || undefined}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={option.icon} />
              </svg>
              {option.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
