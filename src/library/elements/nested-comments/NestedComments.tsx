import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import clara from '../photos/clara.webp';
import imani from '../photos/imani.webp';
import jonas from '../photos/jonas.webp';
import marcus from '../photos/marcus.webp';
import nico from '../photos/nico.webp';
import sofia from '../photos/sofia.webp';
import styles from './NestedComments.module.css';

type Comment = {
  id: string;
  author: string;
  photo: string;
  time: string;
  text: string;
  score: number;
  /** The post's author: an OP tag beside the name. */
  op?: boolean;
  replies?: Comment[];
};

/** The discussion under a question in a plant-care community, oldest branches first, as Best sorts them here. */
const THREAD: Comment[] = [
  {
    id: 'c1',
    author: 'sofia_grows',
    photo: sofia,
    time: '5h',
    score: 214,
    text: 'My snake plant. I forgot it for a whole summer and it put out two new leaves.',
    replies: [
      {
        id: 'c1-1',
        author: 'nico.m',
        photo: nico,
        time: '4h',
        score: 87,
        text: 'Same with my ZZ plant. I think they thrive on being ignored.',
        replies: [
          {
            id: 'c1-1-1',
            author: 'clara.greens',
            photo: clara,
            time: '4h',
            score: 31,
            op: true,
            text: 'Water it twice a month at most and it’s happy.',
          },
        ],
      },
      {
        id: 'c1-2',
        author: 'jonas_ldn',
        photo: jonas,
        time: '3h',
        score: 56,
        text: 'Pothos. It tried to climb out of the window while I was away.',
      },
    ],
  },
  {
    id: 'c2',
    author: 'imani.k',
    photo: imani,
    time: '2h',
    score: 40,
    text: 'Cast iron plant. The name says it all.',
    replies: [
      {
        id: 'c2-1',
        author: 'clara.greens',
        photo: clara,
        time: '1h',
        score: 18,
        op: true,
        text: 'Adding that to my list, thank you!',
      },
    ],
  },
  {
    id: 'c3',
    author: 'marcus_plants',
    photo: marcus,
    time: '1h',
    score: 9,
    text: 'Spider plant. It even had babies while I was gone.',
  },
];

/** The comment whose branch the pointer folds, and the reply in that branch it upvotes. */
const FOLDS = 'c1';
const VOTES = 'c1-1';

/** How many replies a comment holds, all the way down: what its folded branch says it hides. */
function count(comment: Comment): number {
  return (comment.replies ?? []).reduce((sum, reply) => sum + 1 + count(reply), 0);
}

/** Where the pointer is: resting on the right, on the thread line, on the folded branch's row, or on an upvote. */
type Spot = 'rest' | 'line' | 'more' | 'vote';

/**
 * One beat of the loop: where the pointer is, what's under it (the line darkens, the row underlines), whether it's
 * pressing, whether the branch is folded and the reply upvoted, and how long the beat lasts.
 */
type Step = {
  at: Spot;
  hover?: 'line' | 'more';
  press?: boolean;
  folded: boolean;
  voted: boolean;
  ms: number;
};

/**
 * The pointer comes to the thread line running down from sofia_grows' comment, which darkens under it, and clicks:
 * the three replies fold away into one row, “3 more replies”, and the next comment moves up. A click on that row
 * opens the branch again. Then the pointer upvotes nico.m’s reply, 87 becoming 88, and after a while takes the vote
 * back, ready to start over.
 */
const STEPS: Step[] = [
  { at: 'rest', folded: false, voted: false, ms: 1000 },
  { at: 'line', folded: false, voted: false, ms: 650 },
  { at: 'line', hover: 'line', folded: false, voted: false, ms: 550 },
  { at: 'line', hover: 'line', press: true, folded: false, voted: false, ms: 120 },
  { at: 'line', folded: true, voted: false, ms: 1500 },
  { at: 'more', folded: true, voted: false, ms: 450 },
  { at: 'more', hover: 'more', folded: true, voted: false, ms: 600 },
  { at: 'more', hover: 'more', press: true, folded: true, voted: false, ms: 120 },
  { at: 'more', folded: false, voted: false, ms: 900 },
  { at: 'vote', folded: false, voted: false, ms: 650 },
  { at: 'vote', press: true, folded: false, voted: false, ms: 120 },
  { at: 'vote', folded: false, voted: true, ms: 1700 },
  { at: 'vote', press: true, folded: false, voted: true, ms: 120 },
  { at: 'vote', folded: false, voted: false, ms: 600 },
  { at: 'rest', folded: false, voted: false, ms: 700 },
];

/** Reduced motion: the branch folded into its row, the pointer on it. */
const FINAL = STEPS.findIndex((step) => step.hover === 'more');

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
 * Puts the drawn pointer on its spot, measured against the page so it lands right at any tile width: on the thread
 * line beside the comment's text, on the folded row's words, on the upvote arrow, or off to the right when it rests.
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
      const target = spot === 'rest' ? null : node.querySelector(`[data-spot="${spot}"]`);
      const rect = target?.getBoundingClientRect();
      let x = node.offsetWidth * 0.8;
      let y = node.offsetHeight * 0.36;
      if (rect) {
        const left = (rect.left - box.left) / scale;
        const top = (rect.top - box.top) / scale;
        const width = rect.width / scale;
        const height = rect.height / scale;
        x = spot === 'more' ? left + width * 0.45 : left + width / 2;
        // On the line: a little way down from the avatar, beside the comment's text
        y = spot === 'line' ? top + 34 : top + height / 2 + 1;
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

/** Icons on a 20px grid; color and width come from the stylesheet. */
const ICONS = {
  up: 'M10 3.5 16.5 11H13v5.5H7V11H3.5z',
  down: 'M10 16.5 3.5 9H7V3.5h6V9h3.5z',
  reply: 'M10 3.5c3.9 0 6.75 2.5 6.75 5.9s-2.85 5.9-6.75 5.9c-.8 0-1.6-.1-2.3-.3L4 16.5l.9-3.1a5.5 5.5 0 0 1-1.65-4C3.25 6 6.1 3.5 10 3.5z',
  share: 'M10 12.5V3.5M6.75 6.75 10 3.5l3.25 3.25M4.5 11v4a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-4',
  more: 'M5 10h.01M10 10h.01M15 10h.01',
  minus: 'M6.5 10h7',
  plus: 'M6.5 10h7M10 6.5v7',
};

function Icon({ d }: { d: string }) {
  return (
    <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Where a reply sits in its parent's branch: the last one ends the line, and the pointer may be on that line. */
type Placement = { last: boolean; hover: boolean };

/** The thread line's piece inside a reply: the curve into its avatar, and the line going on past it to the next one. */
function Joint({ last, hover }: Placement) {
  return (
    <>
      <span className={styles.elbow} data-hover={hover || undefined} data-inspect="nested-comments-thread-line" />
      {!last && (
        <span className={styles.rail} data-hover={hover || undefined} data-inspect="nested-comments-thread-line" />
      )}
    </>
  );
}

/** The score between the arrows: a new one rolls in, up for a vote and down when it's taken back. */
function Score({ value }: { value: number }) {
  const shown = useRef(value);
  const roll = value > shown.current ? 'up' : value < shown.current ? 'down' : undefined;
  useEffect(() => {
    shown.current = value;
  });
  return (
    <span key={value} className={styles.score} data-roll={roll}>
      {value}
    </span>
  );
}

/**
 * One comment: avatar, name (with OP for the post's author) and age, the text, then the actions: votes with the
 * score, Reply, Share and more. A comment with replies has its thread line running down from its avatar, with the
 * fold button on it, and its replies indented under it; folded, they give way to a single row saying how many.
 */
function CommentView({ comment, step, joint }: { comment: Comment; step: Step; joint?: Placement }) {
  const replies = comment.replies ?? [];
  const folds = comment.id === FOLDS;
  const folded = folds && step.folded;
  const lineHover = folds && step.hover === 'line';
  const voted = comment.id === VOTES && step.voted;
  const score = comment.score + (voted ? 1 : 0);

  return (
    <div className={joint ? `${styles.comment} ${styles.reply}` : styles.comment}>
      {joint && <Joint {...joint} />}
      <div className={styles.own} data-inspect="nested-comments-comment">
        {replies.length > 0 && (
          <span
            className={styles.stem}
            data-hover={lineHover || undefined}
            data-spot={folds ? 'line' : undefined}
            data-inspect="nested-comments-thread-line"
          />
        )}
        <div className={styles.byline}>
          <img className={styles.avatar} src={comment.photo} alt="" width={24} height={24} />
          <span className={styles.author}>{comment.author}</span>
          {comment.op && (
            <span className={styles.op} data-inspect="nested-comments-op">
              OP
            </span>
          )}
          <span className={styles.age}>· {comment.time}</span>
        </div>
        <p className={styles.text}>{comment.text}</p>
        <div className={styles.actions}>
          {replies.length > 0 && (
            <span
              className={styles.toggle}
              data-hidden={folded || undefined}
              data-hover={lineHover || undefined}
              data-inspect="nested-comments-toggle"
            >
              <Icon d={ICONS.minus} />
            </span>
          )}
          <span
            className={styles.vote}
            data-voted={voted || undefined}
            data-press={(comment.id === VOTES && step.at === 'vote' && step.press) || undefined}
            data-inspect="nested-comments-vote"
          >
            <span className={styles.arrow} data-spot={comment.id === VOTES ? 'vote' : undefined}>
              <Icon d={ICONS.up} />
            </span>
            <Score value={score} />
            <span className={styles.arrow}>
              <Icon d={ICONS.down} />
            </span>
          </span>
          <span className={styles.action} data-inspect="nested-comments-reply">
            <Icon d={ICONS.reply} />
            Reply
          </span>
          <span className={`${styles.action} ${styles.share}`}>
            <Icon d={ICONS.share} />
            Share
          </span>
          <span className={`${styles.action} ${styles.dots}`}>
            <Icon d={ICONS.more} />
          </span>
        </div>
      </div>

      {replies.length > 0 && (
        <div>
          <div className={styles.fold} data-closed={folded || undefined}>
            <div className={styles.replies}>
              {replies.map((reply, index) => (
                <CommentView
                  key={reply.id}
                  comment={reply}
                  step={step}
                  joint={{ last: index === replies.length - 1, hover: lineHover }}
                />
              ))}
            </div>
          </div>
          {folds && (
            <div className={styles.fold} data-closed={!folded || undefined}>
              <div className={styles.replies}>
                <div className={`${styles.comment} ${styles.reply}`}>
                  <Joint last hover={false} />
                  <span
                    className={styles.more}
                    data-hover={step.hover === 'more' || undefined}
                    data-inspect="nested-comments-more"
                  >
                    <span className={styles.plus}>
                      <Icon d={ICONS.plus} />
                    </span>
                    <span data-spot="more">{count(comment)} more replies</span>
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Nested comments: the discussion under a question in a plant-care community, laid out like Reddit's threads. Each
 * reply is indented under the comment it answers and joined to it by a thread line that curves into its avatar;
 * votes, Reply and Share sit under every comment, and the post's author is marked OP. The loop folds a branch with a
 * click on its line, opens it again from its “3 more replies” row, and upvotes a reply.
 */
export function NestedComments() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const page = useRef<HTMLDivElement>(null);
  usePointer(page, step.at);

  return (
    <div ref={ref} className={styles.tile} data-at={step.at} data-press={step.press || undefined}>
      <div ref={page} className={styles.page}>
        <header className={styles.post}>
          <span className={styles.meta}>
            <span className={styles.community}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M14.5 4.5c-5.5 0-9 3-9 7.5 0 1.3.4 2.5 1 3.5M14.5 4.5c.5 5.5-2.5 9.5-7.5 9.5M14.5 4.5 8 11" />
              </svg>
            </span>
            <span className={styles.name}>c/plantcare</span>
            <span className={styles.age}>· 6h</span>
          </span>
          <span className={styles.title}>Which plant survived your worst neglect?</span>
        </header>

        <div data-inspect="nested-comments">
          {THREAD.map((comment) => (
            <CommentView key={comment.id} comment={comment} step={step} />
          ))}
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
