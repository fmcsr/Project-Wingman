import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './Accordion.module.css';

/** The help page's questions, in the order it lists them. */
const QUESTIONS = [
  {
    question: 'When will my order ship?',
    answer: 'Most orders leave our warehouse within a business day, and we email you a tracking link as they do.',
  },
  {
    question: 'Can I change my address?',
    answer: 'Yes, until your order ships: open it in your account and choose Edit address. There’s no charge.',
  },
  {
    question: 'How do I return an item?',
    answer:
      'Start a return in your account within 30 days, print the prepaid label and drop the parcel at a post office.',
  },
  {
    question: 'When do I get my refund?',
    answer: 'Within five business days of your parcel reaching us, on the card you paid with.',
  },
  {
    question: 'Do you ship abroad?',
    answer: 'To 38 countries. Duties and taxes are added at checkout, so there’s nothing to pay on delivery.',
  },
];

/**
 * Where the pointer is: resting in the corner, or on a question. `under` is the question that was open when it got
 * there: the pointer stays where it clicked while the questions move under it, so its spot is worked out in that
 * layout.
 */
type Pointer = { at: 'away' } | { at: number; under: number };

/** One beat of the loop: the open question, where the pointer is, a click, and how long the beat lasts. */
type Step = { open: number; pointer: Pointer; press?: boolean; ms: number };

const AWAY: Pointer = { at: 'away' };

/** The pointer moves onto a question, rests a moment and clicks; the question opens and the open one closes. */
function click(from: number, to: number, rest: number): Step[] {
  const pointer: Pointer = { at: to, under: from };
  return [
    { open: from, pointer, ms: 650 },
    { open: from, pointer, press: true, ms: 140 },
    { open: to, pointer, ms: rest },
  ];
}

/**
 * The first answer is open. The pointer opens the second question and the first closes as it opens; then it opens the
 * third, and the second closes. It moves away, comes back and opens the first again.
 */
const STEPS: Step[] = [
  { open: 0, pointer: AWAY, ms: 1200 },
  ...click(0, 1, 1900),
  ...click(1, 2, 1900),
  { open: 2, pointer: AWAY, ms: 1000 },
  ...click(2, 0, 700),
];

/** Reduced motion: the second question open, the pointer on it. */
const FINAL: Step = { open: 1, pointer: { at: 1, under: 1 }, ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/** The list's measurements, in px: the first question's top in the tile, each question's height and its answer's. */
type Geometry = { top: number; headers: number[]; panels: number[] };

/**
 * Measures the list (and again whenever a question or an answer changes size, as the tile's width changes). An
 * answer measures its full height even while its panel is closed, so every layout can be worked out from these.
 */
function useGeometry(list: RefObject<HTMLDivElement | null>) {
  const [geometry, setGeometry] = useState<Geometry | null>(null);

  useLayoutEffect(() => {
    const node = list.current;
    if (!node) return;
    const headers = [...node.querySelectorAll<HTMLElement>('[data-header]')];
    const answers = [...node.querySelectorAll<HTMLElement>('[data-answer]')];
    const observer = new ResizeObserver(() =>
      setGeometry({
        top: headers[0].offsetTop,
        headers: headers.map((header) => header.offsetHeight),
        panels: answers.map((answer) => answer.offsetHeight),
      }),
    );
    for (const element of [node, ...headers, ...answers]) observer.observe(element);
    return () => observer.disconnect();
  }, [list]);

  return geometry;
}

/** The middle of question `index` with question `open` open: each row is its question, a 1px divider, and its answer. */
function questionMiddle({ top, headers, panels }: Geometry, index: number, open: number) {
  let y = top;
  for (let row = 0; row < index; row++) y += headers[row] + 1 + (row === open ? panels[row] : 0);
  return y + headers[index] / 2;
}

/**
 * Accordion: the shipping and returns questions on a store's help page, each a row with a chevron. A click on a
 * question opens its answer under it, the panel's height growing as the chevron turns over; only one answer is open
 * at a time, so opening one closes the other. The loop: the pointer opens the second question and the first closes,
 * then the third, then it goes back to the first.
 */
export function Accordion() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const list = useRef<HTMLDivElement>(null);
  const geometry = useGeometry(list);
  const { pointer } = step;
  const y = geometry && pointer.at !== 'away' ? questionMiddle(geometry, pointer.at, pointer.under) : null;
  // The question under the pointer, until an answer above it opens or closes and moves it out from under the pointer
  const moved = pointer.at !== 'away' && pointer.under !== step.open && Math.min(pointer.under, step.open) < pointer.at;
  const hovered = pointer.at === 'away' || moved ? -1 : pointer.at;

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={y === null ? undefined : ({ '--pointer-y': `${y}px` } as CSSProperties)}
      data-pointer={pointer.at === 'away' ? 'away' : 'question'}
      data-hand={hovered >= 0 || undefined}
      data-press={step.press || undefined}
      data-ready={geometry ? '' : undefined}
    >
      <section className={styles.section} data-inspect="accordion">
        <span className={styles.eyebrow}>Help center</span>
        <h2 className={styles.title}>Shipping and returns</h2>

        <div ref={list} className={styles.list}>
          {QUESTIONS.map((item, index) => {
            const open = index === step.open;
            return (
              <div key={item.question} className={styles.item} data-open={open || undefined}>
                <h3 className={styles.heading} data-header>
                  <span
                    className={styles.trigger}
                    role="button"
                    aria-expanded={open}
                    data-hover={index === hovered || undefined}
                    data-inspect="accordion-trigger"
                  >
                    <span className={styles.question}>{item.question}</span>
                    <svg
                      className={styles.chevron}
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      data-inspect="accordion-chevron"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </span>
                </h3>
                <div className={styles.panel} role="region" data-inspect="accordion-panel">
                  <div className={styles.clip}>
                    <p className={styles.answer} data-answer>
                      {item.answer}
                    </p>
                  </div>
                </div>
                <span className={styles.divider} data-inspect="accordion-divider" />
              </div>
            );
          })}
        </div>
      </section>
      <p className={styles.more}>
        Still need help? <a className={styles.link}>Contact us</a>
      </p>

      <span className={styles.pointer}>
        <svg className={styles.arrow} viewBox="0 0 14 20" aria-hidden="true">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
        <svg className={styles.hand} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8.5 3.5a1.5 1.5 0 0 1 3 0V10a1.5 1.5 0 0 1 3 0v.5a1.5 1.5 0 0 1 3 0v.8a1.25 1.25 0 0 1 2.5 0V16a6 6 0 0 1-6 6h-1.6a5 5 0 0 1-4.1-2.1l-3.7-4.5a1.6 1.6 0 0 1 2.4-2.1l1.5 1.3z" />
          <path d="M11.5 10v3.2M14.5 10.5v2.7M17.5 11.3v2.2" />
        </svg>
      </span>
    </div>
  );
}
