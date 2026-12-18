import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';
import { fadeThroughEasings } from '../fade-through/fadeThroughEasing';
import marlow from '../photos/marlow.webp';
import styles from './SharedAxis.module.css';

/**
 * Material's shared axis, the values the specs quote: a long duration on the emphasized easing, a 30px slide, and the
 * fade through Material Components pairs with it (out over the first 35% of the eased progress, in over the rest).
 */
const FADES = fadeThroughEasings(MATERIAL_EASING.emphasized);

const MOTION = {
  '--duration': `${MATERIAL_DURATION.long1}ms`,
  '--emphasized': MATERIAL_EASING.emphasized,
  '--fade-out': FADES.out,
  '--fade-in': FADES.in,
} as CSSProperties;

type Index = 0 | 1 | 2;

/** Where the finger touches: Next, or Back. */
type Touch = 'next' | 'back';

type Step = { at: Index; touch?: Touch; ms: number };

/** The loop: Next twice to the last step, then Back twice to the first. */
const STEPS: Step[] = [
  { at: 0, ms: 1700 },
  { at: 0, touch: 'next', ms: 160 },
  { at: 1, ms: 1700 },
  { at: 1, touch: 'next', ms: 160 },
  { at: 2, ms: 1900 },
  { at: 2, touch: 'back', ms: 160 },
  { at: 1, ms: 1300 },
  { at: 1, touch: 'back', ms: 160 },
];

/** The still picture: the middle step, with both Back and Next. */
const FINAL: Step = { at: 1, ms: 0 };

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

/** A choice in a list: a radio button, a title and a line under it. */
function Option({ title, detail, selected }: { title: string; detail: string; selected?: boolean }) {
  return (
    <span className={styles.option} data-selected={selected || undefined}>
      <span className={styles.radio} />
      <span className={styles.optionText}>
        <span className={styles.optionTitle}>{title}</span>
        <span className={styles.optionDetail}>{detail}</span>
      </span>
    </span>
  );
}

/** Where a step is: the current one, one already done (to the left), or one to come (to the right). */
function place(step: Index, at: Index) {
  if (step === at) return 'current';
  return step < at ? 'before' : 'after';
}

/**
 * Shared axis (X): a three-step checkout on an Android phone in Material 3. The steps are an order, so they move
 * along a line: Next slides the current step out to the left and the next one in from the right, both fading, and
 * Back runs the same move the other way. The app bar, the progress and the buttons stay where they are.
 */
export function SharedAxis() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div ref={ref} className={styles.tile} style={MOTION} data-at={step.at} data-touch={step.touch}>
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

          <div className={styles.appBar}>
            <Icon>
              <path d="M6 6l12 12M18 6 6 18" />
            </Icon>
            <span className={styles.appTitle}>Checkout</span>
          </div>

          {/* The progress: a segment per step, filled up to the current one */}
          <span className={styles.progress} data-inspect="shared-axis-progress">
            {[0, 1, 2].map((index) => (
              <span key={index} className={styles.segment}>
                <span className={styles.fill} data-filled={index <= step.at || undefined} />
              </span>
            ))}
          </span>

          {/* The steps, one over the other; the current one in place, the others a slide to either side */}
          <div className={styles.steps} data-inspect="shared-axis">
            <div className={styles.step} data-place={place(0, step.at)}>
              <span className={styles.overline}>Step 1 of 3</span>
              <span className={styles.headline}>Where should it go?</span>
              <span className={styles.options}>
                <Option title="Home" detail="14 Alder Lane, Flat 3" selected />
                <Option title="Studio" detail="2 Quay Street, Unit 5" />
              </span>
              <span className={styles.label}>Delivery</span>
              <span className={styles.chips}>
                <span className={styles.chip} data-selected>
                  <Icon className={styles.check}>
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </Icon>
                  Tomorrow, 9–12
                </span>
                <span className={styles.chip}>Fri, 1–5</span>
              </span>
            </div>

            <div className={styles.step} data-place={place(1, step.at)}>
              <span className={styles.overline}>Step 2 of 3</span>
              <span className={styles.headline}>How will you pay?</span>
              <span className={styles.options}>
                <Option title="Card ending 4821" detail="Expires 08/28" selected />
                <Option title="Pay on delivery" detail="Card or cash at the door" />
              </span>
              <span className={styles.saveRow}>
                Save the card for next time
                <span className={styles.switch} />
              </span>
            </div>

            <div className={styles.step} data-place={place(2, step.at)}>
              <span className={styles.overline}>Step 3 of 3</span>
              <span className={styles.headline}>Check your order</span>
              <span className={styles.item}>
                <img className={styles.itemPhoto} src={marlow} alt="" />
                <span className={styles.optionText}>
                  <span className={styles.optionTitle}>Marlow wireless</span>
                  <span className={styles.optionDetail}>Red · Qty 1</span>
                </span>
                <span className={styles.amount}>$129</span>
              </span>
              <span className={styles.totals}>
                <span className={styles.line}>
                  Subtotal<span>$129</span>
                </span>
                <span className={styles.line}>
                  Delivery<span>$5</span>
                </span>
                <span className={styles.total}>
                  Total<span>$134</span>
                </span>
              </span>
            </div>
          </div>

          {/* Back and Next stay in place while the steps move above them */}
          <div className={styles.buttons}>
            <span className={styles.back} data-inspect="shared-axis-back" data-disabled={step.at === 0 || undefined}>
              Back
            </span>
            <span className={styles.next} data-inspect="shared-axis-next">
              {step.at === 2 ? 'Place order' : 'Next'}
            </span>
          </div>

          {/* The finger: a touch drawn on the screen, as a screen recording shows it, on Next and then on Back */}
          <span className={styles.finger} data-for="next" />
          <span className={styles.finger} data-for="back" />
        </div>
      </div>
    </div>
  );
}
