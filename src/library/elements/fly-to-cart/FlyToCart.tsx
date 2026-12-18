import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { COMPOSE_SPRING, MATERIAL_DURATION, MATERIAL_EASING, springEasing } from '../../../motion';
import type { Spring } from '../../../motion';
import cobalt from '../photos/rally-pair-cobalt.webp';
import styles from './FlyToCart.module.css';

/**
 * The bag's bounce: Compose's `spring(DampingRatioMediumBouncy, StiffnessMediumLow)`, as the pace and bounce our
 * springs take (with a mass of 1, the pace is 2π over the square root of the stiffness).
 */
const BAG_SPRING: Spring = {
  duration: (2 * Math.PI) / Math.sqrt(COMPOSE_SPRING.stiffness.mediumLow),
  bounce: 1 - COMPOSE_SPRING.dampingRatio.mediumBouncy,
};
const BAG = springEasing(BAG_SPRING);

/**
 * Material's values for the stylesheet. The copy flies for long2 (500ms): across at an even pace and up on the
 * standard decelerate curve, so it rises quickly and levels out as it reaches the bag, which makes the arc. It shrinks
 * on the standard accelerate curve, slowly and then all at once, as if dropping in. It lifts for medium1, the count
 * rolls for medium2, and the button's ripple spreads for long1.
 */
const MOTION = {
  '--up': MATERIAL_EASING.standardDecelerate,
  '--shrink': MATERIAL_EASING.standardAccelerate,
  '--decelerate': MATERIAL_EASING.emphasizedDecelerate,
  '--lift-ms': `${MATERIAL_DURATION.medium1}ms`,
  '--fly-ms': `${MATERIAL_DURATION.long2}ms`,
  '--roll-ms': `${MATERIAL_DURATION.medium2}ms`,
  '--hit-ms': `${MATERIAL_DURATION.short2}ms`,
  '--ripple-ms': `${MATERIAL_DURATION.long1}ms`,
  '--bag': BAG.easing,
  '--bag-ms': `${BAG.duration}ms`,
} as CSSProperties;

/**
 * Where the add is: resting, the finger on Add to bag, the copy lifting off the photo, flying, landing in the bag
 * (which swells as the count rolls), added (the bag springing back), and the screen dimming so the loop can start
 * again. `still` is the picture for reduced motion: the copy partway along its arc.
 */
type Phase = 'rest' | 'press' | 'lift' | 'fly' | 'land' | 'added' | 'dim' | 'still';

/**
 * One moment of the loop and how long it lasts. Moments that `wait` hold while the tile is inspected or out of view;
 * the beats in between always run to the end, so the copy is never left hanging in the air.
 */
type Frame = { phase: Phase; ms: number; wait?: boolean };

const SCRIPT: Frame[] = [
  { phase: 'rest', ms: 2000, wait: true },
  { phase: 'press', ms: 150 },
  { phase: 'lift', ms: MATERIAL_DURATION.medium1 },
  { phase: 'fly', ms: MATERIAL_DURATION.long2 },
  { phase: 'land', ms: MATERIAL_DURATION.short2 },
  { phase: 'added', ms: 3000, wait: true },
  { phase: 'dim', ms: 250 },
];

const FINAL: Frame = { phase: 'still', ms: 0 };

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

const SIZES = ['EU 40', '41', '42', '43', '44'];

/**
 * Fly to cart: a fashion shop's product page on an Android phone. In the loop a finger taps Add to bag, a ripple
 * spreads from it, and a small copy of the product photo lifts off the photo and flies on a curve to the bag in the
 * top bar, shrinking as it goes. The bag swells as it lands and springs back, and its count rolls from 2 to 3. The
 * screen dims and the loop starts again.
 */
export function FlyToCart() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { phase } = useScript(playing, final);
  const added = phase === 'land' || phase === 'added' || phase === 'dim';

  return (
    <div ref={ref} className={styles.tile} style={MOTION} data-phase={phase}>
      <div className={styles.screen}>
        <header className={styles.bar}>
          <span className={styles.iconButton}>
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </span>
          <span className={styles.wordmark}>Tessel</span>
          <span className={styles.iconButton} data-inspect="fly-to-cart-bag">
            <span className={styles.bag}>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6.2 8h11.6l-.9 11.2a1.6 1.6 0 0 1-1.6 1.5H8.7a1.6 1.6 0 0 1-1.6-1.5zM9 8V6.8a3 3 0 0 1 6 0V8" />
              </svg>
            </span>
            <span className={styles.badge} data-inspect="fly-to-cart-badge">
              <span className={styles.digits} data-added={added || undefined}>
                <span>2</span>
                <span>3</span>
              </span>
            </span>
          </span>
        </header>

        <div className={styles.photo}>
          <img className={styles.product} src={cobalt} alt="" />
        </div>

        <div className={styles.info}>
          <span className={styles.nameRow}>
            <span className={styles.name}>Rally Mid Court Sneaker</span>
            <span className={styles.price}>$129</span>
          </span>
          <span className={styles.variant}>Cobalt · Unisex</span>
          <span className={styles.sizes}>
            {SIZES.map((size) => (
              <span key={size} className={styles.size} data-selected={size === '42' || undefined}>
                {size}
              </span>
            ))}
          </span>
        </div>

        <div className={styles.actions}>
          <span className={styles.button} data-inspect="fly-to-cart-button">
            <span className={styles.ripple} />
            Add to bag
            <span className={styles.finger} />
          </span>
        </div>
      </div>

      {/* The copy flies in two layers, across and up, each on its own curve, which together make the arc */}
      <span className={styles.across}>
        <span className={styles.up}>
          <img className={styles.copy} src={cobalt} alt="" data-inspect="fly-to-cart" />
        </span>
      </span>
    </div>
  );
}
