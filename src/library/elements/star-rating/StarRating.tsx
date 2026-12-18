import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './StarRating.module.css';

/** What each score means, from one star to five. */
const WORDS = ['Terrible', 'Poor', 'Okay', 'Great', 'Excellent'];

/** How the 2,318 ratings so far spread over five stars down to one: an average of 4.56, shown as 4.6. */
const SPREAD = [74, 16, 5, 2, 3];
const AVERAGE = 4.6;

/** Where the pointer is: resting to the right, or on one of the five stars. */
type Spot = 'rest' | 1 | 2 | 3 | 4 | 5;

/**
 * One beat of the loop: where the pointer is, how many stars it previews, the score set so far (0 for none), whether
 * it's pressing, whether the stars just popped, and how long the beat lasts.
 */
type Step = { at: Spot; hover?: number; rating: number; press?: boolean; pop?: boolean; sweep?: boolean; ms: number };

/**
 * The pointer comes to the first star and sweeps across them all, each one filling as it passes and the word changing
 * with it, then comes back to the fourth and clicks: the four stars pop one after another and stay filled, “Great”
 * beside them. The pointer moves off, and after a while the stars empty again.
 */
const STEPS: Step[] = [
  { at: 'rest', rating: 0, ms: 1200 },
  { at: 1, hover: 1, rating: 0, ms: 650 },
  { at: 2, hover: 2, rating: 0, sweep: true, ms: 230 },
  { at: 3, hover: 3, rating: 0, sweep: true, ms: 230 },
  { at: 4, hover: 4, rating: 0, sweep: true, ms: 230 },
  { at: 5, hover: 5, rating: 0, sweep: true, ms: 650 },
  { at: 4, hover: 4, rating: 0, ms: 550 },
  { at: 4, hover: 4, rating: 0, press: true, ms: 120 },
  { at: 4, hover: 4, rating: 4, pop: true, ms: 1000 },
  { at: 'rest', rating: 4, ms: 2100 },
  { at: 'rest', rating: 0, ms: 500 },
];

/** Reduced motion: just rated four, the pointer still on the fourth star. */
const FINAL = STEPS.findIndex((step) => step.pop);

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return STEPS[final ? FINAL : index];
}

/**
 * Puts the drawn pointer on its spot, measured against the page so it lands right at any tile width: a little below
 * the middle of a star, or off to the right of the stars when it rests. Measured again when the tile resizes. The
 * transition switches on once the first place is set, so the pointer doesn't fly in from the corner.
 */
function usePointer(page: RefObject<HTMLDivElement | null>, spot: Spot) {
  useLayoutEffect(() => {
    const node = page.current;
    if (!node) return;
    const place = () => {
      const box = node.getBoundingClientRect();
      // In case the tile is drawn scaled: positions are set in the page's own pixels
      const scale = box.width / node.offsetWidth || 1;
      const target = node.querySelector(`[data-spot="${spot === 'rest' ? 'rest' : `star-${spot}`}"]`);
      const rect = target?.getBoundingClientRect();
      if (!rect) return;
      const left = (rect.left - box.left) / scale;
      const top = (rect.top - box.top) / scale;
      const width = rect.width / scale;
      const height = rect.height / scale;
      const x = spot === 'rest' ? left + width + 40 : left + width / 2;
      const y = spot === 'rest' ? top + height + 10 : top + height * 0.6;
      node.style.setProperty('--px', `${Math.round(Math.min(x, node.offsetWidth - 24))}px`);
      node.style.setProperty('--py', `${Math.round(Math.min(y, node.offsetHeight - 24))}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(node);
    const frame = requestAnimationFrame(() => node.setAttribute('data-ready', ''));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [page, spot]);
}

/** A five-pointed star with softened points, on a 24px grid. */
const STAR = 'M12 2.9l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 16.9l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z';

function Star({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={STAR} />
    </svg>
  );
}

/**
 * Star rating: a product's ratings panel in the idiom of the app stores' and shops' review sections. Above, the
 * average so far, 4.6, over five small stars with the last one filled 60% of the way, the number of ratings, and a
 * bar for each score showing how they spread. Below, five stars to give your own score, with a word for each.
 */
export function StarRating() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const page = useRef<HTMLDivElement>(null);
  usePointer(page, step.at);

  const shown = step.hover ?? step.rating;
  const rated = step.rating > 0 && shown === step.rating;

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-at={step.at}
      data-press={step.press || undefined}
      data-sweep={step.sweep || undefined}
    >
      <div ref={page} className={styles.page}>
        <div className={styles.heading}>Ratings and reviews</div>

        <div className={styles.summary}>
          <div className={styles.average} data-inspect="star-rating-average">
            <span className={styles.number}>{AVERAGE.toFixed(1)}</span>
            <span className={styles.small}>
              {[1, 2, 3, 4, 5].map((n) =>
                n <= Math.floor(AVERAGE) ? (
                  <Star key={n} className={styles.full} />
                ) : (
                  <span
                    key={n}
                    className={styles.partial}
                    style={{ '--fill': `${Math.round((AVERAGE - Math.floor(AVERAGE)) * 100)}%` } as CSSProperties}
                    data-inspect="star-rating-partial"
                  >
                    <Star className={styles.empty} />
                    <Star className={styles.part} />
                  </span>
                ),
              )}
            </span>
            <span className={styles.count}>2,318 ratings</span>
          </div>

          <div className={styles.bars} data-inspect="star-rating-histogram">
            {SPREAD.map((percent, index) => (
              <div key={index} className={styles.bar}>
                <span className={styles.score}>{5 - index}</span>
                <span className={styles.track}>
                  <span className={styles.fill} style={{ width: `${percent}%` }} />
                </span>
                <span className={styles.percent}>{percent}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.rate}>
          <span className={styles.label}>Rate this app</span>
          <div
            className={styles.stars}
            data-rated={rated || undefined}
            // Still pictures show the stars already set, without the pop
            data-pop={(step.pop && !final) || undefined}
            data-inspect="star-rating"
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className={styles.star}
                data-on={n <= shown || undefined}
                data-spot={`star-${n}`}
                style={{ '--i': n - 1 } as CSSProperties}
                data-inspect="star-rating-star"
              >
                <Star />
              </span>
            ))}
            {/* The word for the score under the pointer, or the one set; the pointer rests just past it */}
            <span
              className={styles.word}
              data-shown={shown > 0 || undefined}
              data-rated={rated || undefined}
              data-spot="rest"
              data-inspect="star-rating-word"
            >
              {shown > 0 ? WORDS[shown - 1] : ''}
            </span>
          </div>
        </div>

        <span className={styles.pointer}>
          <svg className={styles.cursor} viewBox="0 0 14 20" aria-hidden="true">
            <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
          </svg>
          <svg className={styles.hand} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8.5 3.5a1.5 1.5 0 0 1 3 0V10a1.5 1.5 0 0 1 3 0v.5a1.5 1.5 0 0 1 3 0v.8a1.25 1.25 0 0 1 2.5 0V16a6 6 0 0 1-6 6h-1.6a5 5 0 0 1-4.1-2.1l-3.7-4.5a1.6 1.6 0 0 1 2.4-2.1l1.5 1.3z" />
            <path d="M11.5 10v3.2M14.5 10.5v2.7M17.5 11.3v2.2" />
          </svg>
        </span>
      </div>
    </div>
  );
}
