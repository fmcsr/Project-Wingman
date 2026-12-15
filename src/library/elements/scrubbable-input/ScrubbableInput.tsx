import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './ScrubbableInput.module.css';

/** Where the pointer is: on the canvas, on W's label or on the rotation field's icon. */
type Spot = 'rest' | 'w' | 'r';

/**
 * One beat of the loop: the rectangle's width and rotation at the end of the beat, where the pointer is, and how long
 * the beat lasts. `held` is the mouse button down on a label; in a `drag` beat the value travels from the previous
 * beat's to this one's and the pointer with it, a pixel per unit. `away` leaves the pointer where a drag ended, off
 * the label; `dip` fades the scene out to start over.
 */
type Step = {
  w: number;
  r: number;
  pointer: Spot;
  held?: boolean;
  drag?: boolean;
  away?: boolean;
  dip?: boolean;
  ms: number;
};

/** Where each drag starts: the pointer's offset from its label is the value's change. */
const START = { w: 120, r: 0 };

/**
 * The pointer comes to W's label and turns into a two-way arrow; it presses and drags right, and W counts up from 120
 * to 184 as the rectangle widens. Then the rotation field's icon: dragged right, the angle goes from 0° to 30° and
 * the rectangle tilts with it.
 */
const STEPS: Step[] = [
  { ...START, pointer: 'rest', ms: 1000 },
  { ...START, pointer: 'w', ms: 750 },
  { ...START, pointer: 'w', held: true, ms: 250 },
  { w: 184, r: 0, pointer: 'w', held: true, drag: true, ms: 1400 },
  { w: 184, r: 0, pointer: 'w', away: true, ms: 600 },
  { w: 184, r: 0, pointer: 'r', ms: 750 },
  { w: 184, r: 0, pointer: 'r', held: true, ms: 250 },
  { w: 184, r: 30, pointer: 'r', held: true, drag: true, ms: 1200 },
  { w: 184, r: 30, pointer: 'r', away: true, ms: 1800 },
  { w: 184, r: 30, pointer: 'rest', ms: 700 },
  { w: 184, r: 30, pointer: 'rest', dip: true, ms: 320 },
];

/** Reduced motion: widened and tilted, the pointer on the rotation icon as the two-way arrow. */
const FINAL: Step = { w: 184, r: 30, pointer: 'r', ms: 0 };

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * Steps through the loop while `playing` and returns the width and angle of this moment. Only a drag beat renders
 * frame by frame, since the field's number and the rectangle follow the pointer continuously.
 */
function useLoop(playing: boolean, final: boolean) {
  const [at, setAt] = useState({ index: 0, t: 0 });

  useEffect(() => {
    if (final || !playing) return;
    const step = STEPS[at.index];
    let frame = 0;
    if (step.drag) {
      const begin = performance.now();
      frame = requestAnimationFrame(function tick(now) {
        const t = Math.min((now - begin) / step.ms, 1);
        setAt((current) => ({ ...current, t }));
        if (t < 1) frame = requestAnimationFrame(tick);
      });
    }
    const id = window.setTimeout(() => setAt({ index: (at.index + 1) % STEPS.length, t: 0 }), step.ms);
    return () => {
      window.clearTimeout(id);
      cancelAnimationFrame(frame);
    };
  }, [at.index, playing, final]);

  if (final) return { step: FINAL, w: FINAL.w, r: FINAL.r };
  const step = STEPS[at.index];
  if (!step.drag) return { step, w: step.w, r: step.r };
  const before = STEPS[(at.index + STEPS.length - 1) % STEPS.length];
  const p = ease(at.t);
  return { step, w: before.w + (step.w - before.w) * p, r: before.r + (step.r - before.r) * p };
}

/**
 * Puts the drawn pointer on its label, measured against the scene so it lands right at any tile size; on the canvas
 * when it rests. Measured again when the tile resizes. During a drag the pointer is pushed further right by the
 * value's change (`--dx`, set in the render), with no transition, so it keeps pace with the number.
 */
function usePointer(scene: RefObject<HTMLDivElement | null>, spot: Spot) {
  useLayoutEffect(() => {
    const node = scene.current;
    if (!node) return;
    const place = () => {
      const box = node.getBoundingClientRect();
      // In case the tile is drawn scaled: positions are set in the scene's own pixels
      const scale = box.width / node.offsetWidth || 1;
      let x = node.offsetWidth * 0.16;
      let y = node.offsetHeight * 0.78;
      const target = spot === 'rest' ? null : node.querySelector(`[data-spot="${spot}"]`);
      if (target) {
        const rect = target.getBoundingClientRect();
        x = (rect.left - box.left + rect.width / 2) / scale;
        y = (rect.top - box.top + rect.height / 2) / scale;
      }
      node.style.setProperty('--px', `${Math.round(x)}px`);
      node.style.setProperty('--py', `${Math.round(y)}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    const frame = requestAnimationFrame(() => node.setAttribute('data-ready', ''));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [scene, spot]);
}

/** A number field of the design panel: its label (a letter or an icon), the part that's dragged, and its value. */
function Field({ name, label, value, inspect }: { name: string; label: ReactNode; value: string; inspect: string }) {
  return (
    <span className={styles.field} data-field={name} data-inspect="scrubbable-input">
      <span className={styles.label} data-spot={name} data-inspect={inspect}>
        {label}
      </span>
      <span className={styles.value}>{value}</span>
    </span>
  );
}

/**
 * Scrubbable input: a design tool's canvas and its design panel. The panel's number fields change when their label is
 * dragged: over a label the pointer becomes a two-way arrow, and dragging right counts the value up, a pixel per unit,
 * while the selected rectangle on the canvas follows live. The loop widens the rectangle by dragging W, then tilts it
 * by dragging the rotation field's icon.
 */
export function ScrubbableInput() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { step, w, r } = useLoop(playing, final);
  const scene = useRef<HTMLDivElement>(null);
  usePointer(scene, step.pointer);

  // The pointer is pushed right by the value's change while it drags and after, until it moves on
  let dx = 0;
  if (step.held || step.away) dx = step.pointer === 'w' ? w - START.w : step.pointer === 'r' ? r - START.r : 0;
  const scrubbing = step.pointer !== 'rest' && !step.away;
  const turn = (r * Math.PI) / 180;
  // Half the height of the tilted rectangle's bounding box, in design units: the size label sits under it
  const half = (w * Math.sin(turn) + 80 * Math.cos(turn)) / 2;

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-pointer={step.pointer}
      data-held={step.held || undefined}
      data-dip={step.dip || undefined}
    >
      <div
        ref={scene}
        className={styles.scene}
        style={{ '--w': w, '--r': r, '--half': half, '--dx': `${dx}px` } as CSSProperties}
      >
        <div className={styles.canvas}>
          <div className={styles.shape} data-inspect="scrubbable-input-preview">
            <span className={styles.handle} data-corner="nw" />
            <span className={styles.handle} data-corner="ne" />
            <span className={styles.handle} data-corner="sw" />
            <span className={styles.handle} data-corner="se" />
          </div>
          <span className={styles.size} data-inspect="scrubbable-input-size">
            {Math.round(w)} × 80
          </span>
        </div>

        <aside className={styles.panel}>
          <div className={styles.layer}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <rect x="3" y="4" width="10" height="8" rx="0.5" />
            </svg>
            Rectangle
          </div>
          <section className={styles.section}>
            <h3 className={styles.heading}>Position</h3>
            <div className={styles.row}>
              <Field name="x" label="X" value="248" inspect="scrubbable-input-label" />
              <Field name="y" label="Y" value="96" inspect="scrubbable-input-label" />
            </div>
            <div className={styles.row}>
              <Field
                name="r"
                label={
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3 12.5h10M3 12.5 10.5 4M7.6 12.5a4.6 4.6 0 0 0-1.35-3.25" />
                  </svg>
                }
                value={`${Math.round(r)}°`}
                inspect="scrubbable-input-icon"
              />
            </div>
          </section>
          <section className={styles.section}>
            <h3 className={styles.heading}>Layout</h3>
            <div className={styles.row}>
              <Field name="w" label="W" value={String(Math.round(w))} inspect="scrubbable-input-label" />
              <Field name="h" label="H" value="80" inspect="scrubbable-input-label" />
            </div>
          </section>
        </aside>

        <span className={styles.pointer} data-scrub={scrubbing || undefined}>
          <svg className={styles.arrow} viewBox="0 0 14 20">
            <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
          </svg>
          <svg className={styles.resize} viewBox="0 0 22 12">
            <path d="M1.5 6 6 1.75V4.5h10V1.75L20.5 6 16 10.25V7.5H6v2.75z" />
          </svg>
        </span>
      </div>
    </div>
  );
}
