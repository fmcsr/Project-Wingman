import { useEffect, useLayoutEffect, useRef } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import kestrel from '../photos/kestrel-k50.webp';
import styles from './ScrollReveal.module.css';

/** The paragraph, word by word; each word lights up in turn as the page scrolls. */
const WORDS =
  'Kestrel K50 plays music the way it was mixed. Every voice and every string sits where the studio put it, from the lowest bass note to the last breath before the chorus.'.split(
    ' ',
  );

/**
 * The word that's always marked as one word to inspect: "bass", two thirds of the way in. The still picture stops
 * with the lit edge on it, the title scrolled away and the next block in view.
 */
const MARKED = WORDS.indexOf('bass');

/** How many words the lit edge is spread over: a soft front rather than a hard line. */
const SOFTNESS = 3;

/**
 * The paragraph's progress over its view timeline, as CSS would put it: it lights up from `cover 30%` to `cover 60%`,
 * from its top edge a little way up the window to the middle of it past the window's middle. The next block comes up
 * from `entry 0%` to `entry 40%`, as the top of it comes into view.
 */
const REVEAL = [0.3, 0.6] as const;
const ENTER = [0, 0.4] as const;

/**
 * The loop, as scrolls from one stop to the next, in ms: a rest at the top; a slow scroll to where the paragraph is all
 * lit; a moment's pause; on to the end of the page, which brings the next block up; a rest; one quicker scroll back to
 * the top, the words going gray again, since the reveal follows the scroll both ways; and a rest. The scrollbar shows
 * while the page moves and fades a moment after it stops.
 */
type Stop = 'top' | 'lit' | 'end';
const SCROLLS: { from: Stop; to: Stop; start: number; ms: number }[] = [
  { from: 'top', to: 'lit', start: 900, ms: 3000 },
  { from: 'lit', to: 'end', start: 4400, ms: 1500 },
  { from: 'end', to: 'top', start: 7400, ms: 1600 },
];
const LOOP = 9800;
const SCROLLBAR_LINGERS = 700;

/** The still picture: scrolled until the lit edge is on the marked word, half lit. */
const FINAL_REVEAL = (MARKED + SOFTNESS / 2) / (WORDS.length + SOFTNESS);

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Where the page is at `ms` into the loop, in px from the top, and whether the scrollbar shows. */
function scrolledAt(ms: number, stops: Record<Stop, number>) {
  let y = stops.top;
  let stopped = -Infinity;
  for (const scroll of SCROLLS) {
    if (ms < scroll.start) break;
    const t = (ms - scroll.start) / scroll.ms;
    if (t < 1) return { y: stops[scroll.from] + ease(t) * (stops[scroll.to] - stops[scroll.from]), scrollbar: true };
    y = stops[scroll.to];
    stopped = scroll.start + scroll.ms;
  }
  return { y, scrollbar: ms < stopped + SCROLLBAR_LINGERS };
}

/**
 * The page's measurements, in px of scroll, taken as the tile resizes: how far it can scroll; the scroll ranges over
 * which the paragraph lights up and the next block comes up; and the scrollbar's thumb and how far it travels.
 */
type Layout = {
  end: number;
  reveal: [number, number];
  enter: [number, number];
  thumb: number;
  travel: number;
};

function measure(view: HTMLElement, page: HTMLElement, paragraph: HTMLElement, next: HTMLElement): Layout {
  const height = view.clientHeight;
  const end = Math.max(0, page.offsetHeight - height);
  // The scroll at `cover` p: the element's top edge has come p of the way from the window's bottom edge to where its
  // bottom edge leaves at the top. At `entry` p, it's come p of its own height into view.
  const cover = (element: HTMLElement, p: number) => element.offsetTop - height + p * (height + element.offsetHeight);
  const entry = (element: HTMLElement, p: number) => element.offsetTop - height + p * element.offsetHeight;
  // An overlay scrollbar: a thumb as tall as the window's share of the page, never under 28px, in a track 4px in
  const track = height - 8;
  const thumb = Math.max(28, (track * height) / page.offsetHeight);
  return {
    end,
    reveal: [cover(paragraph, REVEAL[0]), cover(paragraph, REVEAL[1])],
    enter: [entry(next, ENTER[0]), entry(next, ENTER[1])],
    thumb,
    travel: track - thumb,
  };
}

/** Writes the page scrolled to `y` px into the CSS variables that everything else follows. */
function apply(view: HTMLElement, layout: Layout, y: number, scrollbar: boolean) {
  const [revealFrom, revealTo] = layout.reveal;
  const [enterFrom, enterTo] = layout.enter;
  view.style.setProperty('--scroll', `${y.toFixed(2)}px`);
  view.style.setProperty('--reveal', clamp((y - revealFrom) / (revealTo - revealFrom), 0, 1).toFixed(4));
  view.style.setProperty('--enter', clamp((y - enterFrom) / (enterTo - enterFrom), 0, 1).toFixed(4));
  view.style.setProperty('--thumb', `${layout.thumb.toFixed(2)}px`);
  view.style.setProperty('--thumb-y', `${((layout.end > 0 ? y / layout.end : 0) * layout.travel).toFixed(2)}px`);
  view.toggleAttribute('data-scrollbar', scrollbar);
}

/** Shows the page at `elapsed` ms into the loop or, in the still picture, scrolled to FINAL_REVEAL. */
function show(view: HTMLElement, layout: Layout | null, elapsed: number, final: boolean) {
  if (!layout) return;
  const [from, to] = layout.reveal;
  if (final) {
    apply(view, layout, clamp(from + FINAL_REVEAL * (to - from), 0, layout.end), true);
    return;
  }
  const { y, scrollbar } = scrolledAt(elapsed, { top: 0, lit: clamp(to, 0, layout.end), end: layout.end });
  apply(view, layout, y, scrollbar);
}

/**
 * Scroll reveal: a statement paragraph on a product page, in the style of the big tech stores' product pages. As the
 * page scrolls, its words light up one after another, from gray to full ink, tied to how far the paragraph has come up
 * the window; scrolling back up dims them again. Below it, the next block slides up into view. The demo can't scroll,
 * so the page moves by a transform, frame by frame, and an overlay scrollbar shows the scroll. With reduced motion the
 * page stays scrolled partway: most of the paragraph lit, the lit edge on "bass", the next block in view.
 */
export function ScrollReveal() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const viewRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const nextRef = useRef<HTMLDivElement>(null);
  /** The measured layout, how far into the loop the page is (it moves on only while playing) and the still flag. */
  const state = useRef({ layout: null as Layout | null, elapsed: 0, final });

  useLayoutEffect(() => {
    state.current.final = final;
  });

  useLayoutEffect(() => {
    const [view, page, paragraph, next] = [viewRef.current, pageRef.current, paragraphRef.current, nextRef.current];
    if (!view || !page || !paragraph || !next) return;
    const observer = new ResizeObserver(() => {
      const current = state.current;
      current.layout = measure(view, page, paragraph, next);
      show(view, current.layout, current.elapsed, current.final);
    });
    observer.observe(view);
    observer.observe(page);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = state.current;
    show(view, current.layout, current.elapsed, final);
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      current.elapsed = (current.elapsed + now - last) % LOOP;
      last = now;
      show(view, current.layout, current.elapsed, false);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, final]);

  return (
    <div ref={ref} className={styles.tile}>
      <div ref={viewRef} className={styles.view}>
        <div ref={pageRef} className={styles.page}>
          <div className={styles.hero}>
            <p className={styles.eyebrow}>Sound</p>
            <h3 className={styles.headline}>Hear it as it was made.</h3>
          </div>
          <p
            ref={paragraphRef}
            className={styles.statement}
            style={{ '--words': WORDS.length, '--soft': SOFTNESS } as CSSProperties}
            data-inspect="scroll-reveal"
          >
            {WORDS.map((word, i) => (
              <span
                key={i}
                className={styles.word}
                style={{ '--i': i } as CSSProperties}
                data-inspect={i === MARKED ? 'scroll-reveal-word' : undefined}
              >
                {word}{' '}
              </span>
            ))}
          </p>

          <div ref={nextRef} className={styles.next} data-inspect="scroll-reveal-next">
            <div className={styles.stage}>
              <img src={kestrel} alt="" width={440} height={440} />
            </div>
            <div className={styles.buy}>
              <span className={styles.product}>
                <span className={styles.name}>Kestrel K50</span>
                <span className={styles.price}>From $299</span>
              </span>
              <span className={styles.button}>Buy</span>
            </div>
          </div>
        </div>

        <nav className={styles.nav}>
          <span className={styles.title}>Kestrel K50</span>
          <span className={styles.links}>
            <span data-current="">Overview</span>
            <span className={styles.specs}>Tech Specs</span>
            <span className={styles.navBuy}>Buy</span>
          </span>
        </nav>

        <span className={styles.scrollbar} data-inspect="scroll-reveal-scrollbar" />
      </div>
    </div>
  );
}
