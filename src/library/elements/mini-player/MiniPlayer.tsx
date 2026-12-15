import { useEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import cover from '../photos/streetlights.webp';
import styles from './MiniPlayer.module.css';

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  back: 'M15 4.5 7.5 12l7.5 7.5',
  search: 'M10.8 4.8a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15.3 15.3 20 20',
  shuffle: 'M3.5 7.5h2.8c1.6 0 3 .8 3.9 2.1l2.6 4.3c.9 1.4 2.3 2.1 3.9 2.1h3.8M17.5 13.5l3 2.5-3 2.5M3.5 16.5h2.8c1.3 0 2.5-.5 3.4-1.5M14.4 9c.9-1 2.1-1.5 3.4-1.5h2.7M17.5 5l3 2.5-3 2.5',
  star: 'M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z',
  radio:
    'M8.4 8.4a5.1 5.1 0 0 0 0 7.2M15.6 8.4a5.1 5.1 0 0 1 0 7.2M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8',
};

/** Filled glyphs on a 24px grid, as the system draws media controls. */
const GLYPHS = {
  play: 'M7.5 5.3v13.4c0 .9 1 1.4 1.7.9l10.4-6.7c.7-.4.7-1.4 0-1.8L9.2 4.4c-.7-.5-1.7 0-1.7.9z',
  pause: 'M6.5 5.2c0-.6.5-1.2 1.2-1.2h2.1c.7 0 1.2.6 1.2 1.2v13.6c0 .6-.5 1.2-1.2 1.2H7.7c-.7 0-1.2-.6-1.2-1.2zM13 5.2c0-.6.5-1.2 1.2-1.2h2.1c.7 0 1.2.6 1.2 1.2v13.6c0 .6-.5 1.2-1.2 1.2h-2.1c-.7 0-1.2-.6-1.2-1.2z',
  next: 'M2.5 6.6v10.8c0 .8.9 1.3 1.6.8l7.6-5.4c.6-.4.6-1.2 0-1.6L4.1 5.8c-.7-.5-1.6 0-1.6.8zM12 6.6v10.8c0 .8.9 1.3 1.6.8l7.6-5.4c.6-.4.6-1.2 0-1.6l-7.6-5.4c-.7-.5-1.6 0-1.6.8z',
  previous:
    'M21.5 6.6v10.8c0 .8-.9 1.3-1.6.8l-7.6-5.4c-.6-.4-.6-1.2 0-1.6l7.6-5.4c.7-.5 1.6 0 1.6.8zM12 6.6v10.8c0 .8-.9 1.3-1.6.8l-7.6-5.4c-.6-.4-.6-1.2 0-1.6l7.6-5.4c.7-.5 1.6 0 1.6.8z',
  more: 'M5.5 12a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0-3.2 0zM10.4 12a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0-3.2 0zM15.3 12a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0-3.2 0z',
  home: 'M10.7 3.9a2 2 0 0 1 2.6 0l6.4 5.4c.5.4.8 1 .8 1.6V19a2 2 0 0 1-2 2h-3.3v-5.3a1 1 0 0 0-1-1h-4.4a1 1 0 0 0-1 1V21H5.5a2 2 0 0 1-2-2v-8.1c0-.6.3-1.2.8-1.6z',
  grid: 'M4 6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM13 6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2zM4 15a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM13 15a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2z',
  dot: 'M10 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0z',
  /* A rounded square with a music note cut out of it (even-odd), and the edge of a second one behind it */
  library:
    'M7.5 3.5h9a1 1 0 0 1 0 2h-9a1 1 0 0 1 0-2zM7 7h10a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3zM14.6 9.4l-3.6 1v5.1a2 2 0 1 0 1.4 1.9v-4.8l2.2-.6z',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Glyph({ d, className = styles.glyph }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fillRule="evenodd" />
    </svg>
  );
}

/** The album, after the music player in the library: Juno Vale's After the Rain, its first song playing. */
const SONG = { title: 'Night Bus Home', artist: 'Juno Vale', length: 208 };
const TRACKS = [
  'Night Bus Home',
  'Streetlights After the Rain',
  'Wet Asphalt',
  'Neon in the Puddles',
  'Last Train Out',
  'Umbrella Season',
  'Four A.M. Taxi',
  'Sodium Glow',
  'Morning, Finally',
];

/** Where the song is when the demo starts, and in the still picture: 1:12 of 3:28. */
const START = 72;

const TABS = [
  { name: 'Home', glyph: GLYPHS.home },
  { name: 'New', glyph: GLYPHS.grid },
  { name: 'Radio', glyph: GLYPHS.dot, icon: ICONS.radio },
  { name: 'Library', glyph: GLYPHS.library },
];

/**
 * Where the finger is: on the list (low, or high after dragging it up), on play/pause, on the bar, or on the big
 * artwork (and lower, after swiping Now Playing down).
 */
type Spot = 'low' | 'high' | 'play' | 'bar' | 'art' | 'art-low';

/**
 * One beat of the loop: whether the album page is scrolled, where the finger is, whether it's down (it shows only
 * then) and dragging (it moves only then, and jumps while it's lifted), the player's view, whether the song is paused,
 * and how long the beat lasts.
 */
type Step = {
  scroll: 'start' | 'down';
  finger: Spot;
  down?: boolean;
  drag?: boolean;
  view: 'bar' | 'open' | 'drag';
  paused?: boolean;
  ms: number;
};

/**
 * The album page scrolls under the player and the tab bar while the song plays on. A finger drags the list up, pauses
 * and plays the song from the bar, taps the bar and Now Playing grows out of it, the cover with it. It swipes Now
 * Playing down, which shrinks back into the bar, and drags the list back down to where it was.
 */
const STEPS: Step[] = [
  { scroll: 'start', finger: 'low', view: 'bar', ms: 900 },
  { scroll: 'start', finger: 'low', down: true, view: 'bar', ms: 160 },
  { scroll: 'down', finger: 'high', down: true, drag: true, view: 'bar', ms: 620 },
  { scroll: 'down', finger: 'high', view: 'bar', ms: 400 },
  { scroll: 'down', finger: 'play', down: true, view: 'bar', ms: 180 },
  { scroll: 'down', finger: 'play', paused: true, view: 'bar', ms: 1000 },
  { scroll: 'down', finger: 'play', down: true, paused: true, view: 'bar', ms: 180 },
  { scroll: 'down', finger: 'play', view: 'bar', ms: 700 },
  { scroll: 'down', finger: 'bar', down: true, view: 'bar', ms: 180 },
  { scroll: 'down', finger: 'bar', view: 'open', ms: 2300 },
  { scroll: 'down', finger: 'art', down: true, view: 'open', ms: 180 },
  { scroll: 'down', finger: 'art-low', down: true, drag: true, view: 'drag', ms: 380 },
  { scroll: 'down', finger: 'art-low', view: 'bar', ms: 900 },
  { scroll: 'down', finger: 'high', down: true, view: 'bar', ms: 160 },
  { scroll: 'start', finger: 'low', down: true, drag: true, view: 'bar', ms: 620 },
  { scroll: 'start', finger: 'low', view: 'bar', ms: 600 },
];

/** The still picture: the bar over the album page, the song playing. */
const FINAL: Step = { scroll: 'start', finger: 'low', view: 'bar', ms: 0 };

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

/** The song's position in seconds, a second at a time while it plays; it carries on across loops, as a song would. */
function useElapsed(running: boolean) {
  const [elapsed, setElapsed] = useState(START);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setElapsed((current) => (current + 1) % SONG.length), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  return elapsed;
}

const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * Mini player: an album page in a music app on an iPhone screen (on a squarer picture, the lower part of a phone),
 * with the song playing in a glass bar above the tab bar. A tap on the bar grows it into Now Playing, the cover
 * growing out of it; a swipe down shrinks it back.
 */
export function MiniPlayer() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);
  const running = playing && !step.paused;
  const elapsed = useElapsed(running);
  const progress = { transform: `scaleX(${elapsed / SONG.length})` };
  const toggle = step.paused ? GLYPHS.play : GLYPHS.pause;

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-scroll={step.scroll}
      data-finger={step.finger}
      data-down={step.down || undefined}
      data-drag={step.drag || undefined}
      data-view={step.view}
      data-running={running || undefined}
    >
      <div className={styles.screen}>
        <div className={styles.page}>
          <div className={styles.content}>
            <img className={styles.cover} src={cover} alt="" />
            <span className={styles.album}>After the Rain</span>
            <span className={styles.albumArtist}>{SONG.artist}</span>
            <span className={styles.albumMeta}>Electronic · 2026</span>
            <span className={styles.buttons}>
              <span className={styles.pill}>
                <Glyph d={GLYPHS.play} className={styles.pillIcon} />
                Play
              </span>
              <span className={styles.pill}>
                <Icon d={ICONS.shuffle} className={styles.pillStroke} />
                Shuffle
              </span>
            </span>
            <span className={styles.tracks}>
              {TRACKS.map((title, index) => (
                <span key={title} className={styles.track}>
                  {index === 0 ? (
                    <span className={styles.bars}>
                      <span />
                      <span />
                      <span />
                      <span />
                    </span>
                  ) : (
                    <span className={styles.number}>{index + 1}</span>
                  )}
                  <span className={styles.trackTitle}>{title}</span>
                  <Glyph d={GLYPHS.more} className={styles.trackMore} />
                </span>
              ))}
            </span>
            <span className={styles.footer}>9 songs, 34 minutes</span>
          </div>
          <span className={styles.edge} />
          <span className={styles.bottomEdge} />
          <span className={styles.round} data-side="left">
            <Icon d={ICONS.back} />
          </span>
          <span className={styles.round} data-side="right">
            <Glyph d={GLYPHS.more} />
          </span>
        </div>

        <div className={styles.tabs} data-inspect="mini-player-tab-bar">
          <span className={styles.tabBar}>
            {TABS.map((tab) => (
              <span key={tab.name} className={styles.tab} data-active={tab.name === 'Library' || undefined}>
                <svg className={styles.tabIcon} viewBox="0 0 24 24" aria-hidden="true">
                  <path d={tab.glyph} fillRule="evenodd" />
                  {tab.icon && <path className={styles.tabStroke} d={tab.icon} />}
                </svg>
                {tab.name}
              </span>
            ))}
          </span>
          <span className={styles.search}>
            <Icon d={ICONS.search} />
          </span>
        </div>

        <div
          className={styles.bar}
          data-inspect="mini-player"
          data-pressed={(step.down && step.finger === 'bar') || undefined}
        >
          <img className={styles.barArt} src={cover} alt="" data-inspect="mini-player-artwork" />
          <span className={styles.barText} data-inspect="mini-player-track">
            <span className={styles.barTitle}>{SONG.title}</span>
            <span className={styles.barArtist}>{SONG.artist}</span>
          </span>
          <span className={styles.barControls} data-inspect="mini-player-controls">
            <span className={styles.barButton} data-pressed={(step.down && step.finger === 'play') || undefined}>
              <Glyph d={toggle} />
            </span>
            <span className={styles.barButton}>
              <Glyph d={GLYPHS.next} />
            </span>
          </span>
          <span className={styles.progress} data-inspect="mini-player-progress">
            <span className={styles.progressFill} style={progress} />
          </span>
        </div>

        <div className={styles.nowPlaying}>
          <span className={styles.grabber} />
          <img className={styles.npArt} src={cover} alt="" />
          <span className={styles.npInfo}>
            <span className={styles.npRow}>
              <span className={styles.npText}>
                <span className={styles.npTitle}>{SONG.title}</span>
                <span className={styles.npArtist}>{SONG.artist}</span>
              </span>
              <span className={styles.npRound}>
                <Icon d={ICONS.star} />
              </span>
              <span className={styles.npRound}>
                <Glyph d={GLYPHS.more} />
              </span>
            </span>
            <span className={styles.scrubber}>
              <span className={styles.scrubTrack}>
                <span className={styles.scrubFill} style={progress} />
              </span>
              <span className={styles.times}>
                <span>{time(elapsed)}</span>
                <span>-{time(SONG.length - elapsed)}</span>
              </span>
            </span>
            <span className={styles.npControls}>
              <Glyph d={GLYPHS.previous} className={styles.npSkip} />
              <Glyph d={toggle} className={styles.npToggle} />
              <Glyph d={GLYPHS.next} className={styles.npSkip} />
            </span>
          </span>
        </div>

        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>
        <span className={styles.homeIndicator} />

        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span className={styles.finger} />
      </div>
    </div>
  );
}
