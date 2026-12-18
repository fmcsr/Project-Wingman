import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { springEasing } from '../../../motion';
import styles from './GlassSlider.module.css';
import { LENS_SCALE, LIFT, TRAVEL } from './motion';

/** The springs as CSS easings and durations (see ./motion, which specs.ts quotes too). */
const LIFT_CSS = springEasing(LIFT);
const TRAVEL_CSS = springEasing(TRAVEL);

/** Where a finger is down, holding a knob: the slider's or the switch's. */
type Touch = 'slider' | 'switch';

/**
 * One beat of the loop: the brightness (0 to 1) and the switch at the end of the beat, which knob a finger holds (it
 * shows only then), which knob is glass, how the values get there (dragged by the finger over the beat, or a tapped
 * switch crossing on its spring) and how long the beat lasts.
 */
type Step = { value: number; on: boolean; touch?: Touch; lens?: Touch; move?: 'drag' | 'tap'; ms: number };

/**
 * A finger presses the slider's knob, which lifts into a clear glass lens with the blue track showing through it,
 * drags it up to 78% and lets go: the knob settles back into a solid one. It does the same to the switch, sliding it
 * on. Then the way back: the brightness dragged down again and the switch tapped off, its knob crossing as glass.
 */
const STEPS: Step[] = [
  { value: 0.3, on: false, ms: 900 },
  { value: 0.3, on: false, touch: 'slider', lens: 'slider', ms: 420 },
  { value: 0.78, on: false, touch: 'slider', lens: 'slider', move: 'drag', ms: 950 },
  { value: 0.78, on: false, touch: 'slider', lens: 'slider', ms: 260 },
  { value: 0.78, on: false, ms: 800 },
  { value: 0.78, on: false, touch: 'switch', lens: 'switch', ms: 380 },
  { value: 0.78, on: true, touch: 'switch', lens: 'switch', move: 'drag', ms: 420 },
  { value: 0.78, on: true, touch: 'switch', lens: 'switch', ms: 200 },
  { value: 0.78, on: true, ms: 1500 },
  { value: 0.78, on: true, touch: 'slider', lens: 'slider', ms: 380 },
  { value: 0.3, on: true, touch: 'slider', lens: 'slider', move: 'drag', ms: 850 },
  { value: 0.3, on: true, ms: 700 },
  { value: 0.3, on: true, touch: 'switch', lens: 'switch', ms: 140 },
  { value: 0.3, on: false, lens: 'switch', move: 'tap', ms: 280 },
  { value: 0.3, on: false, ms: 1000 },
];

/** The still picture: the slider's knob held as a lens at 62%, the switch on. */
const FINAL: Step = { value: 0.62, on: true, touch: 'slider', lens: 'slider', ms: 0 };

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

/** The sun at both ends of the slider, small for dim and big for bright, as Settings draws them. */
function Sun({ big }: { big?: boolean }) {
  const [core, from, to] = big ? [4.6, 7.4, 10.2] : [3.4, 6, 7.6];
  const rays = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;
    const [x, y] = [Math.cos(angle), Math.sin(angle)];
    const at = (radius: number) => `${(12 + x * radius).toFixed(2)} ${(12 + y * radius).toFixed(2)}`;
    return `M${at(from)}L${at(to)}`;
  }).join('');
  return (
    <svg
      className={styles.sun}
      data-big={big || undefined}
      viewBox="0 0 24 24"
      aria-hidden="true"
      data-inspect="glass-slider-icon"
    >
      <circle cx="12" cy="12" r={core} />
      <path d={rays} />
    </svg>
  );
}

/**
 * A knob: a solid white face, and under it the lens, which holds a copy of the track lined up with the real one. Held,
 * the knob grows by half and the face fades, so the copy shows through magnified, like the track seen through a drop
 * of water.
 */
function Knob({ className, track, inspect }: { className: string; track: ReactNode; inspect?: string }) {
  return (
    <span className={className} data-inspect={inspect}>
      <span className={styles.lens}>{track}</span>
      <span className={styles.face} />
      <span className={styles.rim} />
    </span>
  );
}

/**
 * Glass slider: Display settings in iOS 26's grouped list, with a brightness slider and a switch. While a finger holds
 * a knob, it lifts into a larger, clear glass lens with the track showing through it; when the finger lets go, it
 * settles back into a solid knob.
 */
export function GlassSlider() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);
  const springs = {
    '--lift': LIFT_CSS.easing,
    '--lift-ms': `${LIFT_CSS.duration}ms`,
    '--travel': TRAVEL_CSS.easing,
    '--travel-ms': `${TRAVEL_CSS.duration}ms`,
    '--lens-scale': LENS_SCALE,
    '--move-ms': `${step.ms}ms`,
    '--glass-slider-value': step.value,
    '--glass-slider-switch': step.on ? 1 : 0,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={springs}
      data-touch={step.touch}
      data-lens={step.lens}
      data-move={step.move}
      data-on={step.on || undefined}
    >
      <div className={styles.panel}>
        <span className={styles.header}>Brightness</span>
        <div className={styles.group}>
          <div className={styles.row}>
            <span className={styles.slider} data-inspect="glass-slider">
              <Sun />
              <span className={styles.track} data-inspect="glass-slider-track">
                <span className={styles.rail}>
                  <span className={styles.fill} />
                </span>
                <Knob
                  className={styles.thumb}
                  inspect="glass-slider-thumb"
                  track={
                    <span className={`${styles.rail} ${styles.railCopy}`}>
                      <span className={styles.fill} />
                    </span>
                  }
                />
                {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
                <span className={styles.finger} data-on="slider" />
              </span>
              <Sun big />
            </span>
          </div>
          <div className={styles.row}>
            <span className={styles.label}>Auto-Brightness</span>
            <span className={styles.switch} role="switch" aria-checked={step.on} data-inspect="glass-slider-switch">
              <Knob className={styles.knob} track={<span className={styles.switchCopy} />} />
              <span className={styles.finger} data-on="switch" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
