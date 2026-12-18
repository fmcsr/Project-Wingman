import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './Pagination.module.css';

/** Open issues, ten to a page. */
const TOTAL = 248;
const PER_PAGE = 10;
const PAGES = Math.ceil(TOTAL / PER_PAGE);

type Item = number | 'gap';

/**
 * The pages to show around `page`, always seven slots so the bar keeps its width: the first and last page, the current
 * one with a neighbor on each side, and an ellipsis for each run of pages left out (a single page left out shows as
 * itself instead). Near either end the window fills up from that end: 1 2 3 4 5 … 25.
 */
function pageItems(page: number): Item[] {
  const start = Math.max(Math.min(page - 1, PAGES - 4), 3);
  const end = Math.min(Math.max(page + 1, 5), PAGES - 2);
  const middle = Array.from({ length: end - start + 1 }, (_, index) => start + index);
  return [1, start > 3 ? 'gap' : 2, ...middle, end < PAGES - 2 ? 'gap' : PAGES - 1, PAGES];
}

/** An issue in the list: its number, its title, how long ago it was opened and by whom, and its comments. */
type Issue = [number: number, title: string, age: string, author: string, comments: number];

/**
 * The last four issues on each page the loop visits, newest first; the page's other six are above, out of the
 * picture, and so is most of the first of these.
 */
const ROWS: Record<number, Issue[]> = {
  1: [
    [1244, 'Saved addresses show in the wrong order', '1 hour', 'sofia', 2],
    [1242, 'Checkout button covers the total on small screens', '2 hours', 'maya', 3],
    [1241, 'Order emails ignore dark mode', '5 hours', 'kofi', 1],
    [1239, 'Search forgets its filters after going back', '9 hours', 'leila', 6],
  ],
  2: [
    [1224, 'Sort by price ignores sale prices', '1 day', 'marcus', 1],
    [1221, 'Gift card balance only updates after a refresh', '2 days', 'noah', 4],
    [1219, 'Export orders as CSV', '2 days', 'imani', 2],
    [1218, 'Typo on the shipping policy page', '3 days', 'erik', 0],
  ],
  5: [
    [1166, 'Size guide link opens behind the sheet', '2 weeks', 'nico', 3],
    [1163, 'Coupon field accepts expired codes', '2 weeks', 'rosa', 7],
    [1160, 'Product photos load slowly on a weak signal', '2 weeks', 'clara', 5],
    [1158, 'Pickup times in 15-minute steps', '3 weeks', 'jonas', 2],
  ],
};

/** Where the pointer is: resting on the list, on Next, or on one of the page slots (they keep their places). */
type Spot = 'rest' | 'next' | number;

/** One beat of the loop: the page shown, where the pointer is, whether it's pressing, and how long the beat lasts. */
type Step = { page: number; at: Spot; press?: boolean; ms: number };

/**
 * The pointer clicks Next: page 2, and Previous turns active. It clicks 5 at the end of the numbers: the window moves
 * on, an ellipsis opens at the start, and the count says 41–50. Then it clicks 1 to go back to the start, where
 * Previous goes gray again.
 */
const STEPS: Step[] = [
  { page: 1, at: 'rest', ms: 1300 },
  { page: 1, at: 'next', ms: 650 },
  { page: 1, at: 'next', press: true, ms: 130 },
  { page: 2, at: 'next', ms: 1300 },
  { page: 2, at: 4, ms: 650 },
  { page: 2, at: 4, press: true, ms: 130 },
  { page: 5, at: 4, ms: 1900 },
  { page: 5, at: 0, ms: 750 },
  { page: 5, at: 0, press: true, ms: 130 },
  { page: 1, at: 0, ms: 1100 },
  { page: 1, at: 'rest', ms: 700 },
];

/** Reduced motion: page 5, with an ellipsis on each side and both arrows active; the pointer resting on the list. */
const FINAL: Step = { page: 5, at: 'rest', ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

type Box = { x: number; y: number; width: number; height: number };

/**
 * Where the pointer's stops are: the box of Next and of each page slot (marked `data-spot`), measured again whenever
 * the tile changes size, and the tile's own size for the resting spot. The slots keep their places from page to page,
 * so the measures hold while the numbers in them change.
 */
function useSpots(scene: RefObject<HTMLDivElement | null>) {
  const [spots, setSpots] = useState<{ width: number; height: number; boxes: Record<string, Box> }>();

  useLayoutEffect(() => {
    const node = scene.current;
    if (!node) return;
    const measure = () => {
      const boxes: Record<string, Box> = {};
      for (const element of node.querySelectorAll<HTMLElement>('[data-spot]')) {
        let x = 0;
        let y = 0;
        for (let part: HTMLElement | null = element; part && part !== node; part = part.offsetParent as HTMLElement) {
          x += part.offsetLeft;
          y += part.offsetTop;
        }
        boxes[element.dataset.spot ?? ''] = { x, y, width: element.offsetWidth, height: element.offsetHeight };
      }
      setSpots({ width: node.clientWidth, height: node.clientHeight, boxes });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [scene]);

  return spots;
}

/** Where the pointer's tip goes: a little right of and below the middle of a link, or out on the list. */
function pointerAt(spot: Spot, spots: NonNullable<ReturnType<typeof useSpots>>) {
  const box = spot === 'rest' ? undefined : spots.boxes[String(spot)];
  if (!box) return { x: spots.width * 0.64, y: spots.height * 0.32 };
  return { x: box.x + box.width * 0.58, y: box.y + box.height * 0.6 };
}

/** Stroke icons on a 16px grid; color and width come from the stylesheet. */
const ICONS = {
  previous: 'M10 3.5 5.5 8l4.5 4.5',
  next: 'M6 3.5 10.5 8 6 12.5',
  comment:
    'M2.75 3.25A1.5 1.5 0 0 1 4.25 1.75h7.5a1.5 1.5 0 0 1 1.5 1.5v5.5a1.5 1.5 0 0 1-1.5 1.5H8.5l-3.25 3v-3h-1a1.5 1.5 0 0 1-1.5-1.5z',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** The open-issue mark: a ring with a dot. */
function OpenIcon() {
  return (
    <svg className={styles.open} viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6.25" />
      <circle className={styles.openDot} cx="8" cy="8" r="1.5" />
    </svg>
  );
}

/**
 * Pagination: the foot of a code host's list of open issues, ten to a page: the last issues of the page, then how many
 * it shows of how many, and Previous, the page numbers and Next. The loop: the pointer clicks Next, then 5, then 1;
 * the current page, the ellipses, the count and the issues follow, and Previous turns active away from page 1.
 */
export function Pagination() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const scene = useRef<HTMLDivElement>(null);
  const spots = useSpots(scene);
  const pointer = spots && pointerAt(step.at, spots);
  const first = (step.page - 1) * PER_PAGE + 1;
  const last = Math.min(step.page * PER_PAGE, TOTAL);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-on-link={step.at !== 'rest' || undefined}
      data-press={step.press || undefined}
    >
      <div ref={scene} className={styles.scene}>
        <div className={styles.list} data-inspect="pagination-results">
          {ROWS[step.page].map(([number, title, age, author, comments]) => (
            <div key={number} className={styles.row}>
              <OpenIcon />
              <span className={styles.text}>
                <span className={styles.title}>{title}</span>
                <span className={styles.meta}>
                  #{number} opened {age} ago by {author}
                </span>
              </span>
              {comments > 0 && (
                <span className={styles.comments}>
                  <Icon d={ICONS.comment} />
                  {comments}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className={styles.footer}>
          <span className={styles.summary} data-inspect="pagination-summary">
            Showing{' '}
            <b>
              {first}–{last}
            </b>{' '}
            of <b>{TOTAL}</b>
          </span>

          <nav className={styles.pager} aria-label="Pagination" data-inspect="pagination">
            <a
              className={styles.step}
              rel="prev"
              aria-disabled={step.page === 1 || undefined}
              data-inspect="pagination-previous"
            >
              <Icon d={ICONS.previous} />
              <span className={styles.word}>Previous</span>
            </a>
            {pageItems(step.page).map((item, slot) =>
              item === 'gap' ? (
                <span key={slot} className={styles.gap} data-spot={slot} data-inspect="pagination-ellipsis">
                  …
                </span>
              ) : (
                <a
                  key={slot}
                  className={styles.page}
                  aria-current={item === step.page ? 'page' : undefined}
                  data-spot={slot}
                  data-hovered={step.at === slot || undefined}
                  data-inspect={item === step.page ? 'pagination-current' : 'pagination-page'}
                >
                  {item}
                </a>
              ),
            )}
            <a
              className={styles.step}
              rel="next"
              data-spot="next"
              data-hovered={step.at === 'next' || undefined}
              data-inspect="pagination-next"
            >
              <span className={styles.word}>Next</span>
              <Icon d={ICONS.next} />
            </a>
          </nav>
        </div>

        {pointer && (
          <span className={styles.pointer} style={{ translate: `${pointer.x}px ${pointer.y}px` }}>
            <svg className={styles.arrow} viewBox="0 0 14 20" aria-hidden="true">
              <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
            </svg>
            <svg className={styles.hand} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8.5 3.5a1.5 1.5 0 0 1 3 0V10a1.5 1.5 0 0 1 3 0v.5a1.5 1.5 0 0 1 3 0v.8a1.25 1.25 0 0 1 2.5 0V16a6 6 0 0 1-6 6h-1.6a5 5 0 0 1-4.1-2.1l-3.7-4.5a1.6 1.6 0 0 1 2.4-2.1l1.5 1.3z" />
              <path d="M11.5 10v3.2M14.5 10.5v2.7M17.5 11.3v2.2" />
            </svg>
          </span>
        )}
      </div>
    </div>
  );
}
