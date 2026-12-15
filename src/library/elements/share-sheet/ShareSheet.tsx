import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import imani from '../photos/imani.webp';
import kofi from '../photos/kofi.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import leila from '../photos/leila.webp';
import noah from '../photos/noah.webp';
import sofia from '../photos/sofia.webp';
import styles from './ShareSheet.module.css';

/** Stroke icons on a 24px grid, in the style of the system's symbols; color and width come from the stylesheet. */
const ICONS = {
  back: 'M15 4.5 7.5 12l7.5 7.5',
  forward: 'M9 4.5 16.5 12 9 19.5',
  share: 'M12 3.5v11M8 7.5l4-4 4 4M7.5 10.5H6.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6.5a2 2 0 0 0-2-2h-1',
  book: 'M12 6.5C10.2 5 7.6 4.5 4 4.8v13.4c3.6-.3 6.2.2 8 1.7 1.8-1.5 4.4-2 8-1.7V4.8c-3.6-.3-6.2.2-8 1.7zM12 6.5v13.4',
  tabs: 'M8 8V5.5A1.5 1.5 0 0 1 9.5 4h9A1.5 1.5 0 0 1 20 5.5v9a1.5 1.5 0 0 1-1.5 1.5H16M5.5 8h9A1.5 1.5 0 0 1 16 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 18.5v-9A1.5 1.5 0 0 1 5.5 8z',
  lock: 'M7.5 11V8.5a4.5 4.5 0 0 1 9 0V11M6.5 11h11v8.5h-11z',
  reload: 'M19 12a7 7 0 1 1-2.05-4.95M19 4.5v3.5h-3.5',
  close: 'M7.5 7.5l9 9M16.5 7.5l-9 9',
  copy: 'M9 9h9.5a1.5 1.5 0 0 1 1.5 1.5V19a1.5 1.5 0 0 1-1.5 1.5H10.5A1.5 1.5 0 0 1 9 19zM15 9V5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15H9',
  glasses: 'M3 14a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0zM14 14a3.5 3.5 0 1 0 7 0 3.5 3.5 0 0 0-7 0zM10 13.5c1.2-.9 2.8-.9 4 0M3.4 12.3 5.5 7M20.6 12.3 18.5 7',
  star: 'M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z',
  check: 'M5 12.5l4.5 4.5L19 7.5',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/**
 * The apps the page can go to: our own apps from the library, each on its tile in its own color with a white mark,
 * and More at the end, as the system adds it.
 */
const APPS: { name: string; tone: string; mark: ReactNode }[] = [
  {
    name: 'Chatter',
    tone: 'chatter',
    mark: <path d="M12 6c-3.9 0-7 2.5-7 5.6 0 1.8 1 3.4 2.6 4.4l-.6 2.6 3-1.5c.6.1 1.3.2 2 .2 3.9 0 7-2.5 7-5.7S15.9 6 12 6z" />,
  },
  {
    name: 'Inbox',
    tone: 'inbox',
    mark: (
      <>
        <rect x="5" y="7" width="14" height="10.5" rx="2" />
        <path className={styles.markCut} d="M5.8 8.2 12 12.8l6.2-4.6" />
      </>
    ),
  },
  {
    name: 'Relay',
    tone: 'relay',
    mark: (
      <>
        <path className={styles.markStroke} d="M8.6 17.4v-5.9a4.3 4.3 0 0 1 4.3-4.3h.9" />
        <circle cx="15.9" cy="15.9" r="1.9" />
      </>
    ),
  },
  {
    name: 'Folio',
    tone: 'folio',
    mark: (
      <>
        <path d="M6.5 8h5.5v9.5H6.5z" />
        <path className={styles.markFaint} d="M12 8l5.5-2.25v9.5L12 17.5z" />
      </>
    ),
  },
  {
    name: 'Cadence',
    tone: 'cadence',
    mark: (
      <>
        <path className={styles.markStroke} d="M16.4 8.4a5.2 5.2 0 1 0 0 7.2" />
        <circle cx="16.6" cy="12" r="1.6" />
      </>
    ),
  },
  {
    name: 'Lanes',
    tone: 'lanes',
    mark: (
      <>
        <rect x="6.3" y="6.5" width="3" height="11" rx="1.5" />
        <rect x="10.5" y="6.5" width="3" height="7" rx="1.5" />
        <rect x="14.7" y="6.5" width="3" height="9" rx="1.5" />
      </>
    ),
  },
  {
    name: 'Loop',
    tone: 'loop',
    mark: (
      <>
        <circle className={styles.markStroke} cx="9.6" cy="12" r="3.6" />
        <circle className={styles.markStroke} cx="14.4" cy="12" r="3.6" />
      </>
    ),
  },
  {
    name: 'More',
    tone: 'more',
    mark: (
      <>
        <circle cx="7.5" cy="12" r="1.5" />
        <circle cx="12" cy="12" r="1.5" />
        <circle cx="16.5" cy="12" r="1.5" />
      </>
    ),
  },
];

function AppIcon({ tone, mark, className }: { tone: string; mark: ReactNode; className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" data-tone={tone} aria-hidden="true">
      <rect className={styles.appTile} width="24" height="24" rx="5.4" />
      <g className={styles.mark}>{mark}</g>
    </svg>
  );
}

/** Recent conversations: each person with the app they were last reached in, shown as a badge on their photo. */
const PEOPLE = [
  { name: 'Leila', photo: leila, app: APPS[0] },
  { name: 'Kofi', photo: kofi, app: APPS[1] },
  { name: 'Sofia', photo: sofia, app: APPS[0] },
  { name: 'Noah', photo: noah, app: APPS[2] },
  { name: 'Imani', photo: imani, app: APPS[0] },
];

/** The actions, in two groups: Copy on its own, then the browser's own. */
const ACTIONS = [
  [{ label: 'Copy', icon: ICONS.copy }],
  [
    { label: 'Add to Reading List', icon: ICONS.glasses },
    { label: 'Add Bookmark', icon: ICONS.book },
    { label: 'Add to Favorites', icon: ICONS.star },
  ],
];

/** Where the finger is: on the share button, on the row of apps (which it drags sideways), or on Copy. */
type Spot = 'share' | 'apps' | 'copy';

/**
 * How far the row of apps has scrolled: at rest, following the finger's drag, or gliding on once the finger lifts
 * (the way a flicked scroll view slows down).
 */
type Scroll = 'rest' | 'drag' | 'glide';

/**
 * One beat of the loop: whether the sheet is open, where the finger is and whether it's down (it shows only then, and
 * jumps only while it's lifted), the app row's scroll, whether Copied shows, and how long the beat lasts.
 */
type Step = { open?: boolean; finger: Spot; down?: boolean; scroll: Scroll; copied?: boolean; ms: number };

/**
 * A finger taps the share button: the sheet rises over the dimmed page. The finger drags the row of apps to the left
 * and lets go, and the row glides on to show more. Then it taps Copy: the sheet slides away and Copied shows above
 * the toolbar for a moment.
 */
const STEPS: Step[] = [
  { finger: 'share', scroll: 'rest', ms: 1200 },
  { finger: 'share', down: true, scroll: 'rest', ms: 240 },
  { finger: 'share', open: true, scroll: 'rest', ms: 1100 },
  { finger: 'apps', open: true, down: true, scroll: 'rest', ms: 220 },
  { finger: 'apps', open: true, down: true, scroll: 'drag', ms: 600 },
  { finger: 'apps', open: true, scroll: 'glide', ms: 1000 },
  { finger: 'copy', open: true, down: true, scroll: 'glide', ms: 280 },
  { finger: 'copy', scroll: 'glide', ms: 420 },
  { finger: 'copy', scroll: 'glide', copied: true, ms: 1600 },
  { finger: 'copy', scroll: 'glide', ms: 500 },
];

/** The still picture: the sheet open, its rows at rest. */
const FINAL: Step = { finger: 'copy', open: true, scroll: 'rest', ms: 0 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing]);

  return final ? FINAL : STEPS[index];
}

/**
 * Share sheet: an article in a Safari-style browser on an iPhone screen (on a squarer picture, the lower part of a
 * phone). The share button raises the sheet: a header with the page's preview, a row of people with the app each was
 * last reached in, a row of apps that scrolls sideways, and the actions in grouped rows. In the loop a finger drags the
 * apps along, then taps Copy; the sheet closes and Copied shows.
 */
export function ShareSheet() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-open={step.open || undefined}
      data-finger={step.finger}
      data-down={step.down || undefined}
      data-scroll={step.scroll}
      data-copied={step.copied || undefined}
    >
      <div className={styles.screen}>
        <div className={styles.page}>
          <img className={styles.hero} src={lakeLodge} alt="" />
          <span className={styles.kicker}>Fieldnotes · Habits</span>
          <span className={styles.headline}>Five small habits for a calmer week</span>
          <span className={styles.byline}>By Hannah Pierce · 6 min read</span>
          <p className={styles.paragraph}>
            This week: a ten-minute evening reset, the one-tab rule, and why a paper list still beats every app we
            tried.
          </p>
          <p className={styles.paragraph}>
            <b>1. The ten-minute reset.</b> Before bed, set a timer and put the kitchen back the way you’d like to find
            it in the morning. Ten minutes is short enough to start and long enough to matter.
          </p>
          <p className={styles.paragraph}>
            <b>2. One tab at a time.</b> Close everything you aren’t reading. A page worth keeping goes on your reading
            list instead of staying open all week.
          </p>
        </div>

        <div className={styles.chrome}>
          <div className={styles.address}>
            <span className={styles.reader}>
              <span className={styles.readerSmall}>a</span>A
            </span>
            <span className={styles.domain}>
              <Icon d={ICONS.lock} className={styles.lock} />
              fieldnotes.blog
            </span>
            <Icon d={ICONS.reload} />
          </div>
          <div className={styles.toolbar}>
            <Icon d={ICONS.back} />
            <span className={styles.disabled}>
              <Icon d={ICONS.forward} />
            </span>
            <span className={styles.shareButton} data-pressed={(step.down && step.finger === 'share') || undefined}>
              <Icon d={ICONS.share} />
            </span>
            <Icon d={ICONS.book} />
            <Icon d={ICONS.tabs} />
          </div>
          <span className={styles.homeIndicator} />
        </div>

        <span className={styles.toast} role="status">
          <Icon d={ICONS.check} className={styles.toastIcon} />
          Copied
        </span>

        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>

        <span className={styles.dim} />

        <div className={styles.sheet} role="dialog" aria-label="Share" data-inspect="share-sheet">
          <div className={styles.header} data-inspect="share-sheet-header">
            <img className={styles.thumb} src={lakeLodge} alt="" />
            <span className={styles.headText}>
              <span className={styles.headTitle}>Five small habits for a calmer week</span>
              <span className={styles.headUrl}>fieldnotes.blog</span>
              <span className={styles.options}>Options ›</span>
            </span>
            <span className={styles.close} data-inspect="share-sheet-close">
              <Icon d={ICONS.close} />
            </span>
          </div>

          <div className={styles.people} data-inspect="share-sheet-people">
            {PEOPLE.map((person) => (
              <span key={person.name} className={styles.person}>
                <span className={styles.avatar}>
                  <img className={styles.face} src={person.photo} alt="" />
                  <AppIcon tone={person.app.tone} mark={person.app.mark} className={styles.badge} />
                </span>
                <span className={styles.itemName}>{person.name}</span>
              </span>
            ))}
          </div>

          <div className={styles.apps} data-inspect="share-sheet-apps">
            <span className={styles.track}>
              {APPS.map((app) => (
                <span key={app.name} className={styles.app}>
                  <AppIcon tone={app.tone} mark={app.mark} className={styles.appIcon} />
                  <span className={styles.itemName}>{app.name}</span>
                </span>
              ))}
            </span>
          </div>

          <div className={styles.actions} data-inspect="share-sheet-actions">
            {ACTIONS.map((group) => (
              <span key={group[0].label} className={styles.group}>
                {group.map((action) => (
                  <span
                    key={action.label}
                    className={styles.action}
                    data-pressed={(action.label === 'Copy' && step.down && step.finger === 'copy') || undefined}
                  >
                    {action.label}
                    <Icon d={action.icon} />
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span className={styles.finger} />
      </div>
    </div>
  );
}
