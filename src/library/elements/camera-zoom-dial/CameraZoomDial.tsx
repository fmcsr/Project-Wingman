import { useLayoutEffect, useRef } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import beach from '../photos/beach.webp';
import styles from './CameraZoomDial.module.css';

/** The lens buttons, left to right: the ultra wide, the main camera, its 2× crop and the telephoto. */
const LENSES = [0.5, 1, 2, 5];

/** The dial's labeled marks: the lenses, then the digital zoom past the telephoto, up to 25×. */
const MARKS = [0.5, 1, 2, 3, 5, 10, 15, 25];

/**
 * The dial, drawn on a 402-unit-wide screen (an iPhone's width in points) and scaled with it: the top of a big circle
 * rising from the foot of the viewfinder, which the SVG's own box cuts off.
 */
const DIAL = { width: 402, height: 160, cx: 201, cy: 430, radius: 380 };

/** How far the dial turns for each doubling of the zoom, in degrees: the scale is logarithmic, like the lenses. */
const PER_DOUBLING = 19;

const angleOf = (zoom: number) => PER_DOUBLING * Math.log2(zoom);

/** A point on the dial, `angle` degrees clockwise from its top, `radius` units from its middle. */
function polar(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  return [DIAL.cx + radius * Math.sin(rad), DIAL.cy - radius * Math.cos(rad)].map((n) => n.toFixed(2)).join(' ');
}

/** A tick on the dial's outer edge, pointing in. */
const tick = (angle: number, length: number) =>
  `M${polar(angle, DIAL.radius - 3)}L${polar(angle, DIAL.radius - 3 - length)}`;

/** Short ticks every 2°, from .5× to 25×, leaving room around each labeled mark. */
const MINOR = Array.from(
  { length: Math.floor((angleOf(25) - angleOf(0.5)) / 2) + 1 },
  (_, index) => angleOf(0.5) + index * 2,
)
  .filter((angle) => MARKS.every((mark) => Math.abs(angleOf(mark) - angle) > 0.8))
  .map((angle) => tick(angle, 8))
  .join('');

const markLabel = (mark: number) => (mark < 1 ? String(mark).slice(1) : String(mark));

/** The zoom as the camera writes it: “2×” on a whole number, one decimal otherwise. */
function zoomLabel(zoom: number) {
  const whole = Math.round(zoom);
  return Math.abs(zoom - whole) < 0.05 ? `${whole}×` : `${zoom.toFixed(1)}×`;
}

/** The beats of the loop, in ms. */
const T = {
  /** A tap on 2: the picture eases from 1× to 2×. */
  tapTwo: 1000,
  tapTwoUp: 1150,
  /** A touch and hold on 2×: the dial opens in the buttons' place. */
  hold: 2300,
  open: 2700,
  /** The finger drags along the dial, and the zoom follows it to 3.6×. */
  dragFrom: 2950,
  dragTo: 4950,
  /** It lets go; a second later the dial folds back into the buttons, 2 now reading 3.6×. */
  lift: 5350,
  close: 6350,
  /** A tap on 1 eases the picture back. */
  tapOne: 7750,
  tapOneUp: 7900,
};
const CYCLE = 9300;

/** The still picture: halfway along the drag, at 3.1×, the finger on the dial. */
const FINAL = 4290;

/** How long a tap's zoom takes, eased like the camera's own ramp. */
const RAMP = 420;

/** Slow out of the start, quick through the middle, gentle landing: how a hand drags, and how the zoom ramps. */
function ease(u: number) {
  const v = Math.min(1, Math.max(0, u));
  return v * v * (3 - 2 * v);
}

/** From one zoom to another along a share `u` of the way, evenly in doublings as the dial reads it. */
const between = (from: number, to: number, u: number) => from * (to / from) ** ease(u);

function zoomAt(t: number) {
  if (t < T.tapTwoUp) return 1;
  if (t < T.dragFrom) return between(1, 2, (t - T.tapTwoUp) / RAMP);
  if (t < T.tapOneUp) return between(2, 3.6, (t - T.dragFrom) / (T.dragTo - T.dragFrom));
  return between(3.6, 1, (t - T.tapOneUp) / RAMP);
}

/** Where the finger is and whether it's down: on 2, on 2× and dragging, or on 1. */
function fingerAt(t: number) {
  if (t >= T.tapTwo && t < T.tapTwoUp) return { spot: 'two', down: true };
  if (t >= T.hold && t < T.lift) return { spot: 'two', down: true };
  if (t >= T.tapOne && t < T.tapOneUp) return { spot: 'one', down: true };
  return { spot: t >= T.lift && t < T.tapOne ? 'two' : 'one', down: false };
}

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  flashOff: 'M13.5 3.5 6.5 13h5l-1 7.5 7-9.5h-5zM4.5 4.5l15 15',
  chevron: 'M7 14.5l5-5 5 5',
  live: 'M12 9.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8zM12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  flip: 'M5 9.5h2.2l1.6-2.5h6.4l1.6 2.5H19a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18v-7A1.5 1.5 0 0 1 5 9.5zM9.3 14.2a2.8 2.8 0 0 1 5-1.6M14.7 14.8a2.8 2.8 0 0 1-5 1.6M14.6 11.3v1.5h-1.5M9.4 17.7v-1.5h1.5',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/**
 * Camera zoom dial: a phone's camera in photo mode, pointed at a sunset on the beach. Four lens buttons sit at the
 * foot of the viewfinder; a tap on 2 eases the picture to 2×. Touching and holding 2× opens a curved dial in their
 * place, with ticks, the lenses as labeled marks and the zoom read out above a fixed mark. The finger drags along it,
 * the scale turning under it and the zoom climbing smoothly to 3.6×; a moment after it lets go, the dial folds back
 * into the buttons, 2 now reading 3.6×. A tap on 1 eases back. One clock drives it all and stops while the tile is
 * inspected or off screen.
 */
export function CameraZoomDial() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const screen = useRef<HTMLDivElement>(null);
  const scale = useRef<SVGGElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const chips = useRef<(HTMLSpanElement | null)[]>([]);
  const clock = useRef(0);

  useLayoutEffect(() => {
    const draw = (t: number) => {
      const element = screen.current;
      if (!element) return;
      const zoom = zoomAt(t);
      const finger = fingerAt(t);
      // The finger stays where the drag ended while it fades, and returns to the buttons with the next tap
      const drag = t >= T.hold && t < T.tapOne ? ease((t - T.dragFrom) / (T.dragTo - T.dragFrom)) : 0;
      // The lens in use: 1 until the tap on 2, 2 (showing the exact zoom) until the tap on 1
      const lens = t >= T.tapTwo && t < T.tapOne ? 2 : 1;

      element.style.setProperty('--zoom', zoom.toFixed(4));
      element.style.setProperty('--drag', drag.toFixed(4));
      element.dataset.dial = t >= T.open && t < T.close ? 'open' : 'closed';
      element.dataset.finger = finger.spot;
      element.toggleAttribute('data-down', finger.down);
      scale.current?.setAttribute('transform', `rotate(${(-angleOf(zoom)).toFixed(3)} ${DIAL.cx} ${DIAL.cy})`);
      if (readout.current) readout.current.textContent = zoomLabel(zoom);
      for (const [index, chip] of chips.current.entries()) {
        if (!chip) continue;
        const active = LENSES[index] === lens;
        chip.toggleAttribute('data-active', active);
        chip.textContent = active ? zoomLabel(lens === 2 ? Math.max(2, zoom) : 1) : markLabel(LENSES[index]);
      }
    };

    if (final) {
      draw(FINAL);
      return;
    }
    draw(clock.current);
    if (!playing) return;
    let last = performance.now();
    let id = requestAnimationFrame(function step(now) {
      // A long gap (a hidden tab) resumes where it was instead of jumping ahead; the first frame's time can come
      // before the effect ran, so the clock never steps back
      clock.current = (clock.current + Math.max(0, Math.min(now - last, 50))) % CYCLE;
      last = now;
      draw(clock.current);
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, final]);

  return (
    <div ref={ref} className={styles.tile}>
      <div ref={screen} className={styles.screen}>
        <div className={styles.viewfinder} data-inspect="camera-zoom-dial-viewfinder">
          <img className={styles.photo} src={beach} alt="" />
        </div>

        <span className={styles.island}>
          <span className={styles.inUse} />
        </span>
        <div className={styles.top}>
          <span className={styles.round}>
            <Icon d={ICONS.flashOff} />
          </span>
          <Icon d={ICONS.chevron} className={`${styles.icon} ${styles.chevron}`} />
          <span className={styles.round}>
            <Icon d={ICONS.live} />
          </span>
        </div>

        <div className={styles.zoom}>
          <svg
            className={styles.dial}
            viewBox={`0 0 ${DIAL.width} ${DIAL.height}`}
            aria-hidden="true"
            data-inspect="camera-zoom-dial"
          >
            <circle className={styles.band} cx={DIAL.cx} cy={DIAL.cy} r={DIAL.radius - 33} />
            <g ref={scale}>
              <path className={styles.minor} d={MINOR} />
              {MARKS.map((mark) => {
                const lens = LENSES.includes(mark);
                return (
                  <g
                    key={mark}
                    className={lens ? styles.lensMark : styles.mark}
                    transform={`rotate(${angleOf(mark).toFixed(3)} ${DIAL.cx} ${DIAL.cy})`}
                    data-inspect={lens ? 'camera-zoom-dial-lenses' : undefined}
                  >
                    <path d={tick(0, 14)} />
                    <text x={DIAL.cx} y={DIAL.cy - DIAL.radius + 36}>
                      {markLabel(mark)}
                    </text>
                  </g>
                );
              })}
            </g>
            <path
              className={styles.needle}
              d={`M${DIAL.cx} ${DIAL.cy - DIAL.radius - 4}V${DIAL.cy - DIAL.radius + 15}`}
            />
          </svg>
          <span ref={readout} className={styles.readout} data-inspect="camera-zoom-dial-value">
            1×
          </span>
          <span className={styles.lenses} data-inspect="camera-zoom-dial-lenses">
            {LENSES.map((lens, index) => (
              <span
                key={lens}
                ref={(chip) => {
                  chips.current[index] = chip;
                }}
                className={styles.lens}
              >
                {markLabel(lens)}
              </span>
            ))}
          </span>
        </div>

        <div className={styles.modes}>
          <span className={styles.before}>
            <span>Cinematic</span>
            <span>Video</span>
          </span>
          <span className={styles.mode}>Photo</span>
          <span className={styles.after}>
            <span>Portrait</span>
            <span>Pano</span>
          </span>
        </div>

        <div className={styles.controls}>
          <img className={styles.thumb} src={beach} alt="" />
          <span className={styles.shutter} data-inspect="camera-zoom-dial-shutter" />
          <span className={styles.flip}>
            <Icon d={ICONS.flip} />
          </span>
        </div>
        <span className={styles.homeIndicator} />

        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span className={styles.finger} />
      </div>
    </div>
  );
}
