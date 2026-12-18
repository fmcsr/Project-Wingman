import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { IOS_SPRINGS, springEasing } from '../../../motion';
import styles from './SuccessAnimation.module.css';

/**
 * SwiftUI's springs as CSS easings: the sheet comes up, the check draws and the sheet settles on the smooth spring,
 * and the check pops on the bouncy one.
 */
const SMOOTH = springEasing(IOS_SPRINGS.smooth);
const BOUNCY = springEasing(IOS_SPRINGS.bouncy);

const SPRINGS = {
  '--smooth': SMOOTH.easing,
  '--smooth-ms': `${SMOOTH.duration}ms`,
  '--bouncy': BOUNCY.easing,
  '--bouncy-ms': `${BOUNCY.duration}ms`,
} as CSSProperties;

/**
 * Where the payment is: the sheet waiting for a tap, the finger on Pay, the bar filling while the payment goes
 * through, paid, the sheet settling into a receipt row, settled, the receipt fading out, and everything put back out
 * of sight so a new sheet can come up.
 */
type Phase = 'ready' | 'press' | 'processing' | 'paid' | 'settling' | 'settled' | 'leaving' | 'hidden';

/**
 * One moment of the loop: the phase, how much of the bar is filled (0 to 1) and how long it takes to fill that far,
 * and how long the moment lasts. Moments that `wait` hold while the tile is inspected or out of view; the beats in
 * between always run to the end, so the sheet is never left half-paid or out of sight.
 */
type Frame = { phase: Phase; progress: number; fillMs?: number; ms: number; wait?: boolean };

/**
 * The sheet rests (coming up from below after the first time), a finger taps Pay, and the bar fills in uneven steps
 * as a payment does, about 1.7 seconds in all. Paid: the button turns green and the check draws itself. A second
 * later the sheet settles into a receipt row, which rests, fades, and a new sheet comes up.
 */
const SCRIPT: Frame[] = [
  { phase: 'ready', progress: 0, ms: 1500, wait: true },
  { phase: 'press', progress: 0, ms: 160 },
  { phase: 'processing', progress: 0.3, fillMs: 450, ms: 450 },
  { phase: 'processing', progress: 0.55, fillMs: 500, ms: 500 },
  { phase: 'processing', progress: 0.85, fillMs: 500, ms: 500 },
  { phase: 'processing', progress: 1, fillMs: 220, ms: 260 },
  { phase: 'paid', progress: 1, ms: 1100, wait: true },
  { phase: 'settling', progress: 1, ms: 760 },
  { phase: 'settled', progress: 1, ms: 2300, wait: true },
  { phase: 'leaving', progress: 1, ms: 300 },
  { phase: 'hidden', progress: 0, ms: 80 },
];

/** The still picture: settled, the order in view above the receipt row and its green check. */
const FINAL: Frame = { phase: 'settled', progress: 1, ms: 0 };

/** Steps through the script; each frame lasts its own time, and a waiting frame held while not playing starts over. */
function useScript(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);
  const held = final || (SCRIPT[index].wait === true && !playing);

  useEffect(() => {
    if (held) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % SCRIPT.length), SCRIPT[index].ms);
    return () => window.clearTimeout(id);
  }, [index, held]);

  return final ? FINAL : SCRIPT[index];
}

/** The order the sheet pays for. */
const ITEMS = [
  { name: 'Oat flat white', quantity: 2, price: '$11.00' },
  { name: 'Cardamom bun', quantity: 1, price: '$4.50' },
  { name: 'Granola bowl', quantity: 1, price: '$8.50' },
];

/**
 * Success animation: a café app's order on an iPhone with the payment sheet over it, the sheet floating in from the
 * edges. In the loop a finger taps Pay $24.00: the label fades and a lighter bar fills the button while the payment
 * goes through, then the button turns green, a check draws itself and it says Paid. A second later the sheet settles
 * into a receipt row at the bottom, the button shrinking into the row's green check. The still picture is that
 * receipt row under the order.
 */
export function SuccessAnimation() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useScript(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-phase={frame.phase}
      style={
        {
          ...SPRINGS,
          '--success-animation': frame.progress,
          '--fill-ms': `${frame.fillMs ?? 0}ms`,
        } as CSSProperties
      }
    >
      <div className={styles.order}>
        <span className={styles.title}>Your order</span>
        <ul className={styles.items}>
          {ITEMS.map((item) => (
            <li key={item.name} className={styles.item}>
              <span className={styles.itemName}>
                {item.name}
                {item.quantity > 1 && <span className={styles.quantity}> ×{item.quantity}</span>}
              </span>
              <span className={styles.price}>{item.price}</span>
            </li>
          ))}
        </ul>
      </div>

      <span className={styles.scrim} />

      <div className={styles.sheet}>
        <span className={styles.surface} />

        <div className={styles.details}>
          <span className={styles.grabber} />
          <span className={styles.merchant}>
            <span className={styles.mark}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 18c0-6.6 4.4-11 12-12-.4 7.6-4.6 12-11 12z" />
                <path d="M6 18c2.6-3.2 5.4-5.6 8.6-7.4" />
              </svg>
            </span>
            <span className={styles.merchantText}>
              <span className={styles.merchantName}>Fern &amp; Fig</span>
              <span className={styles.merchantNote}>4 items · Pickup at 9:55</span>
            </span>
          </span>
          <span className={styles.method}>
            <span className={styles.card} />
            <span className={styles.methodName}>Card •••• 4242</span>
            <svg className={styles.chevron} viewBox="0 0 8 13" aria-hidden="true">
              <path d="M1.5 1.5l5 5-5 5" />
            </svg>
          </span>
        </div>

        <div className={styles.receipt} data-inspect="success-animation-receipt">
          <span className={styles.receiptTitle}>Paid $24.00</span>
          <span className={styles.receiptNote}>Fern &amp; Fig · Card •••• 4242</span>
          <span className={styles.receiptLink}>
            Receipt
            <svg viewBox="0 0 8 13" aria-hidden="true">
              <path d="M1.5 1.5l5 5-5 5" />
            </svg>
          </span>
        </div>

        <span className={styles.button} data-inspect="success-animation">
          <span className={styles.face}>
            <span className={styles.bar} />
            <span className={styles.green} />
          </span>
          <span className={styles.label}>Pay $24.00</span>
          <span className={styles.paid}>Paid</span>
          <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true" data-inspect="success-animation-check">
            <path d="M6 12.5l4 4 8-9" pathLength="1" />
          </svg>
          <span className={styles.finger} />
        </span>
      </div>
    </div>
  );
}
