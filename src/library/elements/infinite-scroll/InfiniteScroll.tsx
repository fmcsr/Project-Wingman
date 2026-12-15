import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import amani from '../photos/amani.webp';
import clara from '../photos/clara.webp';
import erik from '../photos/erik.webp';
import imani from '../photos/imani.webp';
import jonas from '../photos/jonas.webp';
import kofi from '../photos/kofi.webp';
import leila from '../photos/leila.webp';
import marcus from '../photos/marcus.webp';
import maya from '../photos/maya.webp';
import nico from '../photos/nico.webp';
import noah from '../photos/noah.webp';
import rosa from '../photos/rosa.webp';
import sofia from '../photos/sofia.webp';
import styles from './InfiniteScroll.module.css';

/** A post, and the page of the feed it arrives with: 1 to 3 are the new posts, 4 the older ones behind Load more. */
type Post = { user: string; photo: string; time: string; text: string; likes: number; replies: number; page: number };

const POSTS: Post[] = [
  {
    user: 'maya.lin',
    photo: maya,
    time: '2m',
    text: 'Finally finished the mural on 5th Street. Three weeks, eleven colors, one very patient landlord.',
    likes: 214,
    replies: 18,
    page: 1,
  },
  {
    user: 'kofi.builds',
    photo: kofi,
    time: '9m',
    text: 'The best feature you can ship this week might be deleting one you shipped last year.',
    likes: 96,
    replies: 31,
    page: 1,
  },
  {
    user: 'leila.reads',
    photo: leila,
    time: '14m',
    text: 'Started a book club at work. Eight people signed up, two read the book, everyone came for the snacks.',
    likes: 57,
    replies: 9,
    page: 1,
  },
  {
    user: 'noah.k',
    photo: noah,
    time: '21m',
    text: 'Ran my first 10k this morning. Slow, but done. Next goal: not walking up the last hill.',
    likes: 140,
    replies: 22,
    page: 1,
  },
  {
    user: 'sofia.bakes',
    photo: sofia,
    time: '32m',
    text: 'Sourdough attempt number six. It finally looks like bread and not a frisbee.',
    likes: 88,
    replies: 12,
    page: 2,
  },
  {
    user: 'marcus.dev',
    photo: marcus,
    time: '40m',
    text: '“It works on my machine” is the start of a conversation, not the end of one.',
    likes: 301,
    replies: 44,
    page: 2,
  },
  {
    user: 'clara.trails',
    photo: clara,
    time: '52m',
    text: 'Sunrise from the ridge was worth the 4 a.m. alarm. Mostly.',
    likes: 75,
    replies: 6,
    page: 2,
  },
  {
    user: 'erik.plays',
    photo: erik,
    time: '1h',
    text: 'Learned three chords on the ukulele this weekend. My neighbors have opinions.',
    likes: 63,
    replies: 14,
    page: 3,
  },
  {
    user: 'imani.codes',
    photo: imani,
    time: '1h',
    text: 'Shipped dark mode today. The hardest part was the gray of one single divider.',
    likes: 187,
    replies: 27,
    page: 3,
  },
  {
    user: 'jonas.eats',
    photo: jonas,
    time: '2h',
    text: 'The best dumplings in town are at the place with no sign and a twenty-minute line.',
    likes: 112,
    replies: 19,
    page: 3,
  },
  {
    user: 'rosa.grows',
    photo: rosa,
    time: '1d',
    text: 'Repotted the monstera. It’s taller than me now and still asking for more light.',
    likes: 49,
    replies: 5,
    page: 4,
  },
  {
    user: 'nico.films',
    photo: nico,
    time: '1d',
    text: 'Rewatched a film I loved at fifteen. Still love it, for completely different reasons.',
    likes: 92,
    replies: 11,
    page: 4,
  },
  {
    user: 'amani.sounds',
    photo: amani,
    time: '2d',
    text: 'Recorded rain on the balcony for an hour. Best sleep I’ve had all month.',
    likes: 130,
    replies: 8,
    page: 4,
  },
];

/** The new posts come in three pages; past them, the feed stops loading by itself and offers Load more. */
const NEW_PAGES = 3;

/**
 * Where the feed is scrolled to: the top, the loading row at its end, the end of everything (Load more and the
 * footer), or where it was.
 */
type Scroll = 'top' | 'loader' | 'end' | 'keep';

/**
 * One beat of the loop: how many pages have loaded, whether the loading row or the Load more button's spinner shows,
 * where the feed is scrolled to, the pointer (resting, or on Load more, moving there or pressing), and how long the
 * beat lasts.
 */
type Step = {
  pages: number;
  loading?: boolean;
  busy?: boolean;
  scroll: Scroll;
  pointer?: 'more';
  move?: boolean;
  press?: boolean;
  ms: number;
};

/**
 * The feed scrolls down to its end, where a spinner shows while the next page loads and its posts join; it does it
 * twice. Past the new posts, Load more takes over: the pointer clicks it, it spins, and the older posts join. Then
 * the feed scrolls back to the top.
 */
const STEPS: Step[] = [
  { pages: 1, scroll: 'top', ms: 700 },
  { pages: 1, loading: true, scroll: 'loader', ms: 1300 },
  { pages: 2, scroll: 'keep', ms: 500 },
  { pages: 2, loading: true, scroll: 'loader', ms: 1300 },
  { pages: 3, scroll: 'keep', ms: 500 },
  { pages: 3, scroll: 'end', ms: 1300 },
  { pages: 3, scroll: 'keep', pointer: 'more', move: true, ms: 600 },
  { pages: 3, scroll: 'keep', pointer: 'more', ms: 200 },
  { pages: 3, scroll: 'keep', pointer: 'more', press: true, ms: 140 },
  { pages: 3, busy: true, scroll: 'keep', pointer: 'more', ms: 900 },
  { pages: 4, scroll: 'keep', pointer: 'more', ms: 500 },
  { pages: 4, scroll: 'end', ms: 1300 },
  { pages: 4, scroll: 'top', ms: 1000 },
];

/** Reduced motion: at the end of the new posts, Load more clicked and spinning, the pointer still on it. */
const FINAL: Step = { pages: 3, busy: true, scroll: 'end', pointer: 'more', ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/**
 * Scrolls the feed the way the step says, by moving its content: demos can't scroll inside, so the content moves up
 * and a drawn scrollbar follows. Measured from the layout after each step and whenever the tile changes size, into
 * CSS variables on the tile: --scroll, the scrollbar thumb's --thumb-size and --thumb-y, and --more-x/y for the
 * pointer on Load more (only while the feed moves, so the pointer stays put when the older posts push the button
 * down).
 */
function useScroll(tile: HTMLDivElement | null, step: Step) {
  const last = useRef(0);

  useLayoutEffect(() => {
    if (!tile) return;
    const viewport = tile.querySelector<HTMLElement>('[data-viewport]');
    const content = tile.querySelector<HTMLElement>('[data-content]');
    const loader = tile.querySelector<HTMLElement>('[data-loader]');
    const more = tile.querySelector<HTMLElement>('[data-more]');
    if (!viewport || !content) return;

    const measure = (moved: boolean) => {
      const height = viewport.clientHeight;
      const max = Math.max(0, content.offsetHeight - height);
      let scroll = last.current;
      if (moved && step.scroll === 'top') scroll = 0;
      if (moved && step.scroll === 'end') scroll = max;
      if (moved && step.scroll === 'loader' && loader) scroll = loader.offsetTop + loader.offsetHeight + 8 - height;
      scroll = Math.min(Math.max(scroll, 0), max);
      last.current = scroll;

      const track = height - 8;
      const thumb = Math.max(28, (track * height) / content.offsetHeight);
      tile.style.setProperty('--scroll', `${scroll}px`);
      tile.style.setProperty('--thumb-size', `${thumb}px`);
      tile.style.setProperty('--thumb-y', `${max ? ((track - thumb) * scroll) / max : 0}px`);
      if (more && (moved || !tile.style.getPropertyValue('--more-y'))) {
        tile.style.setProperty('--more-x', `${more.offsetLeft + more.offsetWidth * 0.62}px`);
        tile.style.setProperty(
          '--more-y',
          `${viewport.offsetTop + more.offsetTop - scroll + more.offsetHeight * 0.6}px`,
        );
      }
    };

    measure(step.scroll !== 'keep');
    const observer = new ResizeObserver(() => measure(step.scroll !== 'keep'));
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [tile, step]);
}

function Heart() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 16.5S3 12.4 3 7.6A3.6 3.6 0 0 1 10 6a3.6 3.6 0 0 1 7 1.6c0 4.8-7 8.9-7 8.9z" />
    </svg>
  );
}

function Reply() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M16.6 13.6A7 7 0 1 0 14 16l2.9.9z" />
    </svg>
  );
}

function Repost() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 9V7.5A2.5 2.5 0 0 1 6.5 5H15m-2.5-2.5L15 5l-2.5 2.5M16 11v1.5a2.5 2.5 0 0 1-2.5 2.5H5m2.5 2.5L5 15l2.5-2.5" />
    </svg>
  );
}

function Share() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M17 3 8.5 11.5M17 3l-5.2 14-3.3-5.5L3 8.2z" />
    </svg>
  );
}

/** A post: avatar, user name and time, two lines of text, and likes, replies, repost and share. */
function PostView({ post, shown }: { post: Post; shown: boolean }) {
  return (
    <article className={styles.post} data-shown={shown || undefined}>
      <img className={styles.avatar} src={post.photo} alt="" />
      <span className={styles.body}>
        <span className={styles.meta}>
          <span className={styles.user}>{post.user}</span>
          <span className={styles.time}>{post.time}</span>
        </span>
        <span className={styles.text}>{post.text}</span>
        <span className={styles.actions}>
          <span className={styles.action}>
            <Heart />
            {post.likes}
          </span>
          <span className={styles.action}>
            <Reply />
            {post.replies}
          </span>
          <span className={styles.action}>
            <Repost />
          </span>
          <span className={styles.action}>
            <Share />
          </span>
        </span>
      </span>
    </article>
  );
}

/**
 * Infinite scroll: a social app's feed on the web that loads more as you reach its end. Past the posts, a sentinel
 * that nobody sees; when it scrolls into view a spinner shows while the next page loads, and its posts join. After
 * three pages of new posts the feed stops loading by itself: a marker says you're all caught up, and Load more brings
 * older posts, so the footer under it can be reached. The loop: the feed scrolls on its own (its content moves up,
 * and a drawn scrollbar follows), loads twice, then the pointer clicks Load more.
 */
export function InfiniteScroll() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const [tile, setTile] = useState<HTMLDivElement | null>(null);
  const tileRef = useCallback(
    (node: HTMLDivElement | null) => {
      ref(node);
      setTile(node);
    },
    [ref],
  );
  useScroll(tile, step);
  const caughtUp = step.pages >= NEW_PAGES;
  // The pointer's on Load more once it gets there, until the older posts push the button out from under it
  const hovered = step.pointer === 'more' && !step.move && step.pages <= NEW_PAGES;

  return (
    <div
      ref={tileRef}
      className={styles.tile}
      data-pointer={step.pointer ?? 'away'}
      data-hover={hovered || undefined}
      data-press={step.press || undefined}
      data-paused={!playing || undefined}
    >
      <header className={styles.bar}>
        For you
        <svg className={styles.barChevron} viewBox="0 0 12 12" aria-hidden="true">
          <path d="m3 4.5 3 3 3-3" />
        </svg>
      </header>

      <section className={styles.viewport} data-viewport data-inspect="infinite-scroll">
        <div className={styles.content} data-content>
          {POSTS.filter((post) => post.page <= NEW_PAGES).map((post) => (
            <PostView key={post.user} post={post} shown={post.page <= step.pages} />
          ))}

          <span className={styles.sentinel} data-inspect="infinite-scroll-sentinel" />
          <span className={styles.loader} data-loader data-shown={step.loading || undefined}>
            <span className={styles.spinner} data-inspect="infinite-scroll-loader" />
          </span>

          {/* Past the new posts the feed stops loading by itself, so the footer can be reached */}
          {caughtUp && (
            <>
              <div className={styles.end} data-inspect="infinite-scroll-end">
                <svg className={styles.endIcon} viewBox="0 0 40 40" aria-hidden="true">
                  <circle cx="20" cy="20" r="18" />
                  <path d="m13 20.5 4.8 4.8L27.5 15" />
                </svg>
                <span className={styles.endTitle}>You’re all caught up</span>
                <span className={styles.endText}>You’ve seen all new posts from the past day.</span>
              </div>
              {POSTS.filter((post) => post.page > NEW_PAGES).map((post) => (
                <PostView key={post.user} post={post} shown={step.pages > NEW_PAGES} />
              ))}
              <div className={styles.moreRow}>
                <span
                  className={styles.more}
                  data-more
                  data-busy={step.busy || undefined}
                  data-inspect="infinite-scroll-load-more"
                >
                  <span className={styles.moreLabel}>Load more</span>
                  <span className={styles.spinner} data-inspect="infinite-scroll-loader" />
                </span>
              </div>
              <footer className={styles.footer} data-inspect="infinite-scroll-footer">
                <span>About · Help · Privacy · Terms</span>
                <span>© 2026 Murmur</span>
              </footer>
            </>
          )}
        </div>
      </section>

      <span className={styles.scrollbar} data-inspect="infinite-scroll-scrollbar">
        <span className={styles.thumb} />
      </span>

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
