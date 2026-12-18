import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import maya from '../photos/maya.webp';
import styles from './CodeDiff.module.css';

/** A piece of a code line: plain text, or text in a syntax color, or changed words marked more strongly. */
type Piece = string | { text: string; kind: 'keyword' | 'constant' | 'function' } | { word: Piece[] };

const keyword = (text: string): Piece => ({ text, kind: 'keyword' });
const constant = (text: string): Piece => ({ text, kind: 'constant' });
const fn = (text: string): Piece => ({ text, kind: 'function' });
const word = (...pieces: Piece[]): Piece => ({ word: pieces });

type Row = {
  kind: 'context' | 'deletion' | 'addition';
  /** Its number in the old file and in the new one: a removed line has only the first, an added one the second. */
  old?: number;
  new?: number;
  code: Piece[];
};

/**
 * The hunk: the free-shipping check now uses its constant, and the flat rate gives way to a rate per zone. Three lines
 * of context around the changes, as the tools show by default, and the highlighting a code host gives JavaScript:
 * keywords and operators, constants and numbers, the function's name.
 */
const ROWS: Row[] = [
  { kind: 'context', old: 5, new: 5, code: [] },
  {
    kind: 'context',
    old: 6,
    new: 6,
    code: [keyword('export'), ' ', keyword('function'), ' ', fn('shippingFor'), '(order) {'],
  },
  { kind: 'context', old: 7, new: 7, code: ['  ', keyword('const'), ' { total, kg, zone } ', keyword('='), ' order;'] },
  {
    kind: 'deletion',
    old: 8,
    code: [
      '  ',
      keyword('if'),
      ' (total ',
      word(keyword('>'), ' ', constant('50')),
      ') ',
      keyword('return'),
      ' ',
      constant('0'),
      ';',
    ],
  },
  {
    kind: 'addition',
    new: 8,
    code: [
      '  ',
      keyword('if'),
      ' (total ',
      word(keyword('>='), ' ', constant('FREE_OVER')),
      ') ',
      keyword('return'),
      ' ',
      constant('0'),
      ';',
    ],
  },
  { kind: 'context', old: 9, new: 9, code: [] },
  {
    kind: 'deletion',
    old: 10,
    code: [
      '  ',
      keyword('return'),
      ' kg ',
      keyword('*'),
      ' ',
      word(constant('0.4'), ' ', keyword('+'), ' ', constant('4')),
      ';',
    ],
  },
  {
    kind: 'addition',
    new: 10,
    code: ['  ', keyword('const'), ' rate ', keyword('='), ' ', constant('RATES'), '[zone];'],
  },
  {
    kind: 'addition',
    new: 11,
    code: ['  ', keyword('return'), ' kg ', keyword('*'), ' ', word('rate.perKg ', keyword('+'), ' rate.base'), ';'],
  },
  { kind: 'context', old: 11, new: 12, code: ['}'] },
];

/** What stands before each line's code. */
const SIGNS: Record<Row['kind'], string> = { context: ' ', deletion: '−', addition: '+' };

/** The line the reviewer comments on: the rate looked up by zone. */
const TARGET = 7;

const COMMENT = 'What if a zone isn’t in RATES?';

/** Where the pointer is: resting to the right, over the line's code, on the + button, past its end, or on Comment. */
type Spot = 'rest' | 'line' | 'plus' | 'aside' | 'submit';

/** What each spot is measured from: over the line and past its end both go by the line's code. */
const TARGETS: Record<Exclude<Spot, 'rest'>, string> = { line: 'code', plus: 'plus', aside: 'code', submit: 'submit' };

/**
 * One beat of the loop: where the pointer is, whether the line is hovered (the + shows) or the pointer is on a
 * button, whether it's pressing, what the comment row holds and how much of the comment is typed.
 */
type Step = {
  at: Spot;
  hover?: boolean;
  press?: boolean;
  thread: 'closed' | 'form' | 'posted';
  typed: number;
  typing?: boolean;
  ms: number;
};

/**
 * The pointer comes up the diff onto the rate line: a blue + appears at the edge of its code. On the + it grows a
 * little; a click opens a comment form right under the line, and the pointer moves aside while the comment
 * is typed into it. Comment posts it: the form gives way to the comment, with a box to reply under it. Then the
 * comment folds away and the loop starts over.
 */
const STEPS: Step[] = [
  { at: 'rest', thread: 'closed', typed: 0, ms: 900 },
  { at: 'line', hover: true, thread: 'closed', typed: 0, ms: 1000 },
  { at: 'plus', hover: true, thread: 'closed', typed: 0, ms: 550 },
  { at: 'plus', hover: true, press: true, thread: 'closed', typed: 0, ms: 120 },
  { at: 'aside', hover: true, thread: 'form', typed: 0, ms: 650 },
  // An uneven typing rhythm, 80 to 109 ms a key
  ...[...COMMENT].map((_, index) => ({
    at: 'aside' as const,
    hover: true,
    thread: 'form' as const,
    typed: index + 1,
    typing: true,
    ms: 80 + ((index * 7) % 30),
  })),
  { at: 'aside', hover: true, thread: 'form', typed: COMMENT.length, ms: 700 },
  { at: 'submit', thread: 'form', typed: COMMENT.length, ms: 650 },
  { at: 'submit', press: true, thread: 'form', typed: COMMENT.length, ms: 120 },
  { at: 'submit', thread: 'posted', typed: COMMENT.length, ms: 500 },
  { at: 'rest', thread: 'posted', typed: COMMENT.length, ms: 1500 },
  { at: 'rest', thread: 'closed', typed: COMMENT.length, ms: 500 },
];

/** Reduced motion: the comment typed into the open form, the + still beside the line. */
const FINAL = STEPS.findIndex((step) => step.at === 'aside' && !step.typing && step.typed === COMMENT.length);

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
 * Puts the drawn pointer on its spot, measured against the page so it lands right at any tile size: over the line's
 * code, on the + button, a little past the end of the line's code, on Comment, or off to the right when it rests.
 * Measured again when the tile resizes. The transition switches on once the first place is set, so the pointer
 * doesn't fly in from the corner.
 */
function usePointer(page: RefObject<HTMLDivElement | null>, spot: Spot) {
  useLayoutEffect(() => {
    const node = page.current;
    if (!node) return;
    const place = () => {
      const box = node.getBoundingClientRect();
      // In case the tile is drawn scaled: positions are set in the page's own pixels
      const scale = box.width / node.offsetWidth || 1;
      const target = spot === 'rest' ? null : node.querySelector(`[data-spot="${TARGETS[spot]}"]`);
      const rect = target?.getBoundingClientRect();
      // At rest: off to the right of the code, above the comment row
      let x = node.offsetWidth * 0.84;
      let y = node.offsetHeight * 0.32;
      if (rect) {
        const left = (rect.left - box.left) / scale;
        const top = (rect.top - box.top) / scale;
        const width = rect.width / scale;
        const height = rect.height / scale;
        x = left + width / 2;
        y = top + height / 2;
        if (spot === 'line') x = left + width * 0.6;
        // Past the end of the code, still over the line so the + stays
        if (spot === 'aside') x = Math.min(left + width + 32, node.offsetWidth - 28);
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
  }, [page, spot]);
}

/** Icons on a 16px grid; color and width come from the stylesheet. */
const ICONS = {
  chevronDown: 'm4 6 4 4 4-4',
  chevronRight: 'm6 4 4 4-4 4',
  copy: 'M5.5 5.5V3.25c0-.4.35-.75.75-.75h6.5c.4 0 .75.35.75.75v6.5c0 .4-.35.75-.75.75H10.5M3.25 5.5h6.5c.4 0 .75.35.75.75v6.5c0 .4-.35.75-.75.75h-6.5a.75.75 0 0 1-.75-.75v-6.5c0-.4.35-.75.75-.75z',
  more: 'M3.5 8h.01M8 8h.01M12.5 8h.01',
  unfold: 'm5 5.5 3-3 3 3M5 10.5l3 3 3-3',
  plus: 'M8 3.5v9M3.5 8h9',
  check: 'm4 8.25 2.5 2.5 5.5-5.5',
};

function Icon({ d }: { d: string }) {
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Code({ pieces }: { pieces: Piece[] }): ReactNode {
  return pieces.map((piece, index) => {
    if (typeof piece === 'string') return piece;
    if ('word' in piece) {
      return (
        <span key={index} className={styles.word} data-inspect="code-diff-word">
          <Code pieces={piece.word} />
        </span>
      );
    }
    return (
      <span key={index} className={styles[piece.kind]}>
        {piece.text}
      </span>
    );
  });
}

/** The changed-lines count and its five squares, green for added and red for removed, as a code host draws them. */
function Diffstat({ added, removed }: { added: number; removed: number }) {
  const total = added + removed;
  const green = Math.round((added / total) * 5);
  const red = Math.min(5 - green, Math.round((removed / total) * 5));
  return (
    <span className={styles.diffstat}>
      <span className={styles.added}>+{added}</span>
      {removed > 0 && <span className={styles.removed}>−{removed}</span>}
      <span className={styles.squares}>
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index} data-kind={index < green ? 'added' : index < green + red ? 'removed' : undefined} />
        ))}
      </span>
    </span>
  );
}

function Viewed({ checked, inspect }: { checked?: boolean; inspect?: boolean }) {
  return (
    <span className={styles.viewed} data-inspect={inspect ? 'code-diff-viewed' : undefined}>
      <span className={styles.checkbox} data-checked={checked || undefined}>
        {checked && <Icon d={ICONS.check} />}
      </span>
      <span className={styles.viewedLabel}>Viewed</span>
    </span>
  );
}

/**
 * The form a + opens under a line, and the comment it becomes once posted. Both sit in one row that opens and folds
 * under the line, so the lines below move down and back up smoothly.
 */
function Thread({ step }: { step: Step }) {
  const text = COMMENT.slice(0, step.typed);
  return (
    <div className={styles.threadRow} data-thread={step.thread}>
      <div className={styles.threadInner}>
        <div className={styles.threadPad}>
          <div className={styles.form} data-inspect="code-diff-comment">
            <div className={styles.tabs}>
              <span className={styles.tab} data-selected>
                Write
              </span>
              <span className={styles.tab}>Preview</span>
            </div>
            <div className={styles.field}>
              {text ? text : null}
              <span className={styles.caret} />
              {!text && <span className={styles.placeholder}>Leave a comment</span>}
            </div>
            <div className={styles.buttons}>
              <span className={styles.button}>Cancel</span>
              <span className={`${styles.button} ${styles.primary}`} data-spot="submit">
                Comment
              </span>
            </div>
          </div>

          <div className={styles.posted} data-inspect="code-diff-comment">
            <div className={styles.byline}>
              <img className={styles.avatar} src={maya} alt="" width={20} height={20} />
              <span className={styles.author}>maya</span>
              <span className={styles.when}>now</span>
              <span className={styles.postedMore}>
                <Icon d={ICONS.more} />
              </span>
            </div>
            <p className={styles.body}>{COMMENT}</p>
            <div className={styles.reply}>Reply…</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Code diff: one file of a pull request in a code host's unified view. A header with the file's path, how many lines
 * it adds and removes and a Viewed box; the hunk's header in blue; then the lines, each with its old and new number,
 * removed ones in red and added ones in green, the words that changed within a line marked more strongly. A + at the
 * edge of the hovered line opens a comment form under it. Below, a second file the reviewer has already marked
 * Viewed sits folded.
 */
export function CodeDiff() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const page = useRef<HTMLDivElement>(null);
  usePointer(page, step.at);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-at={step.at}
      data-press={step.press || undefined}
      data-typing={step.typing || undefined}
      data-paused={!playing || undefined}
      data-still={final || undefined}
    >
      <div ref={page} className={styles.page}>
        <div className={styles.file} data-inspect="code-diff">
          <div className={styles.header} data-inspect="code-diff-file-header">
            <span className={styles.chevron}>
              <Icon d={ICONS.chevronDown} />
            </span>
            <span className={styles.path}>src/shipping/rates.js</span>
            <span className={styles.copy}>
              <Icon d={ICONS.copy} />
            </span>
            <Diffstat added={3} removed={2} />
            <Viewed inspect />
            <span className={styles.kebab}>
              <Icon d={ICONS.more} />
            </span>
          </div>

          <div className={styles.lines}>
            <div className={`${styles.row} ${styles.hunk}`} data-inspect="code-diff-hunk">
              <span className={styles.expand}>
                <Icon d={ICONS.unfold} />
              </span>
              <span className={styles.hunkText}>@@ -5,7 +5,8 @@ const FREE_OVER = 50;</span>
            </div>

            {ROWS.map((row, index) => {
              const target = index === TARGET;
              return (
                <div key={index}>
                  <div
                    className={styles.row}
                    data-kind={row.kind}
                    data-hover={(target && step.hover) || undefined}
                    data-inspect={row.kind === 'context' ? undefined : `code-diff-${row.kind}`}
                  >
                    <span className={styles.num} data-inspect="code-diff-line-number">
                      {row.old}
                    </span>
                    <span className={styles.num} data-inspect="code-diff-line-number">
                      {row.new}
                    </span>
                    <span className={styles.code} data-sign={SIGNS[row.kind]}>
                      <span data-spot={target ? 'code' : undefined}>
                        <Code pieces={row.code} />
                      </span>
                    </span>
                    {target && (
                      <span
                        className={styles.plus}
                        data-on={step.at === 'plus' || undefined}
                        data-spot="plus"
                        data-inspect="code-diff-add-comment"
                      >
                        <Icon d={ICONS.plus} />
                      </span>
                    )}
                  </div>
                  {target && <Thread step={step} />}
                </div>
              );
            })}
          </div>
        </div>

        <div className={`${styles.file} ${styles.next}`}>
          <div className={styles.header}>
            <span className={styles.chevron}>
              <Icon d={ICONS.chevronRight} />
            </span>
            <span className={styles.path}>src/shipping/zones.js</span>
            <span className={styles.copy}>
              <Icon d={ICONS.copy} />
            </span>
            <Diffstat added={6} removed={0} />
            <Viewed checked />
            <span className={styles.kebab}>
              <Icon d={ICONS.more} />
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
