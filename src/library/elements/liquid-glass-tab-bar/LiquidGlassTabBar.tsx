import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { springEasing } from '../../../motion';
import { StatusIcons } from '../StatusIcons';
import aFrame from '../photos/a-frame.webp';
import alley from '../photos/alley.webp';
import breakers from '../photos/breakers.webp';
import dumplings from '../photos/dumplings.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import mileZero from '../photos/mile-zero.webp';
import squallLine from '../photos/squall-line.webp';
import trail from '../photos/trail.webp';
import styles from './LiquidGlassTabBar.module.css';
import { FADE, MORPH } from './motion';

/** The springs as CSS easings and durations (see ./motion, which specs.ts quotes too). */
const MORPH_CSS = springEasing(MORPH);
const FADE_CSS = springEasing(FADE);

/** Filled glyphs on a 24px grid; the cut-outs are even-odd holes. */
const GLYPHS = {
  today:
    'M5 4.5h11a2 2 0 0 1 2 2V9h1.5A1.5 1.5 0 0 1 21 10.5V17a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6.5a2 2 0 0 1 2-2zM6.5 8h8v1.6h-8zM6.5 11.5h8v1.4h-8zM6.5 15h5v1.4h-5z',
  audio:
    'M12 3.5a8 8 0 0 0-8 8V17a2.5 2.5 0 0 0 2.5 2.5H8a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H5.6v-1a6.4 6.4 0 0 1 12.8 0v1H16a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h1.5A2.5 2.5 0 0 0 20 17v-5.5a8 8 0 0 0-8-8z',
  local:
    'M12 2.8a6.7 6.7 0 0 0-6.7 6.7c0 4.6 5.1 10 6.1 11a.8.8 0 0 0 1.2 0c1-1 6.1-6.4 6.1-11A6.7 6.7 0 0 0 12 2.8zM12 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
  saved: 'M7 3h10a2 2 0 0 1 2 2v15.2a.8.8 0 0 1-1.3.6L12 16.5l-5.7 4.3a.8.8 0 0 1-1.3-.6V5a2 2 0 0 1 2-2z',
  pause:
    'M6.5 5.2c0-.6.5-1.2 1.2-1.2h2.1c.7 0 1.2.6 1.2 1.2v13.6c0 .6-.5 1.2-1.2 1.2H7.7c-.7 0-1.2-.6-1.2-1.2zM13 5.2c0-.6.5-1.2 1.2-1.2h2.1c.7 0 1.2.6 1.2 1.2v13.6c0 .6-.5 1.2-1.2 1.2h-2.1c-.7 0-1.2-.6-1.2-1.2z',
  next: 'M2.5 6.6v10.8c0 .8.9 1.3 1.6.8l7.6-5.4c.6-.4.6-1.2 0-1.6L4.1 5.8c-.7-.5-1.6 0-1.6.8zM12 6.6v10.8c0 .8.9 1.3 1.6.8l7.6-5.4c.6-.4.6-1.2 0-1.6l-7.6-5.4c-.7-.5-1.6 0-1.6.8z',
};

const SEARCH = 'M10.8 4.8a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15.3 15.3 20 20';

function Glyph({ d, className }: { d: string; className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fillRule="evenodd" />
    </svg>
  );
}

const TABS = [
  { name: 'Today', glyph: GLYPHS.today },
  { name: 'Audio', glyph: GLYPHS.audio },
  { name: 'Local', glyph: GLYPHS.local },
  { name: 'Saved', glyph: GLYPHS.saved },
];

/** The feed: the lead story with a big photo, then stories with a thumbnail, in two sections. */
const LEAD = {
  photo: lakeLodge,
  source: 'The Lakeshore Ledger',
  headline: 'Lake towns are betting on a longer winter season',
  meta: '2h ago · 6 min read',
};

const SECTIONS = [
  {
    title: 'Top Stories',
    stories: [
      { photo: breakers, source: 'Coastal Post', headline: 'A record swell is reshaping the north shore’s beaches' },
      { photo: aFrame, source: 'Field & Hearth', headline: 'Tiny cabins, long waitlists: inside the booking rush' },
      { photo: mileZero, source: 'Open Road', headline: 'Night drives on the last stretch of the old highway' },
    ],
  },
  {
    title: 'For You',
    stories: [
      { photo: dumplings, source: 'Table Talk', headline: 'The dumpling shop with a two-hour line, every day' },
      { photo: alley, source: 'City Desk', headline: 'Why the old town is closing its lanes to cars' },
      { photo: trail, source: 'Trailhead', headline: 'Five valley walks that are better in the rain' },
    ],
  },
];

/** The audio story playing in the accessory. */
const PLAYING = { title: 'Chasing the Storm', show: 'Dispatch Daily · 18 min' };

/** Where the finger is: low on the feed, high after dragging it up, or high again to drag it back down. */
type Spot = 'low' | 'high';

/**
 * One beat of the loop: whether the feed is scrolled, whether the bar is minimized, where the finger is, whether it's
 * down (it shows only then) and dragging (it moves only then, and jumps while it's lifted), and how long the beat
 * lasts.
 */
type Step = { scroll: 'top' | 'down'; small: boolean; finger: Spot; down?: boolean; drag?: boolean; ms: number };

/**
 * The feed at the top, the tab bar full and the audio story playing above it. A finger drags the feed up: as soon as
 * it scrolls down, the tab bar shrinks into a pill with Today's icon and the player moves down beside it, between
 * the pill and search. It rests there; then the finger drags the feed back down, and both grow back.
 */
const STEPS: Step[] = [
  { scroll: 'top', small: false, finger: 'low', ms: 1100 },
  { scroll: 'top', small: false, finger: 'low', down: true, ms: 160 },
  { scroll: 'down', small: true, finger: 'high', down: true, drag: true, ms: 700 },
  { scroll: 'down', small: true, finger: 'high', ms: 2300 },
  { scroll: 'down', small: true, finger: 'high', down: true, ms: 160 },
  { scroll: 'top', small: false, finger: 'low', down: true, drag: true, ms: 700 },
  { scroll: 'top', small: false, finger: 'low', ms: 1700 },
];

/** The still picture: scrolled down, the bar a pill with the player beside it. */
const FINAL: Step = { scroll: 'down', small: true, finger: 'high', ms: 0 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/**
 * Liquid Glass tab bar: a news app's Today feed on an iPhone screen (on a squarer picture, the lower part of a phone),
 * with iOS 26's floating glass tab bar and an audio story playing in the accessory above it. Scrolling down shrinks
 * the bar into a pill and brings the player down beside it; scrolling up brings both back.
 */
export function LiquidGlassTabBar() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);
  const springs = {
    '--morph': MORPH_CSS.easing,
    '--morph-ms': `${MORPH_CSS.duration}ms`,
    '--fade': FADE_CSS.easing,
    '--fade-ms': `${FADE_CSS.duration}ms`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={springs}
      data-scroll={step.scroll}
      data-small={step.small || undefined}
      data-finger={step.finger}
      data-down={step.down || undefined}
      data-drag={step.drag || undefined}
    >
      <div className={styles.screen}>
        <div className={styles.feed}>
          <span className={styles.date}>Thursday, December 17</span>
          <span className={styles.title}>Today</span>
          <span className={styles.lead}>
            <img className={styles.leadPhoto} src={LEAD.photo} alt="" />
            <span className={styles.leadText}>
              <span className={styles.source}>{LEAD.source}</span>
              <span className={styles.leadHeadline}>{LEAD.headline}</span>
              <span className={styles.meta}>{LEAD.meta}</span>
            </span>
          </span>
          {SECTIONS.map((section) => (
            <span key={section.title} className={styles.section}>
              <span className={styles.sectionTitle}>{section.title}</span>
              {section.stories.map((story) => (
                <span key={story.headline} className={styles.story}>
                  <span className={styles.storyText}>
                    <span className={styles.source}>{story.source}</span>
                    <span className={styles.headline}>{story.headline}</span>
                  </span>
                  <img className={styles.thumb} src={story.photo} alt="" />
                </span>
              ))}
            </span>
          ))}
        </div>
        <span className={styles.topEdge} />
        <span className={styles.bottomEdge} />

        {/* The glass's shadows, kept outside the glass so its clip doesn't cut them off */}
        <span className={styles.shadow} data-of="tabs" />
        <span className={styles.shadow} data-of="accessory" />

        {/* Under the bar and search: minimized, the player slides down into the room the shrinking bar leaves */}
        <div className={styles.accessory} data-inspect="liquid-glass-tab-bar-accessory">
          <span className={styles.rim} data-for="full" />
          <span className={styles.rim} data-for="inline" />
          {/* The full layout above the bar, and the compact one in the bar's row: they crossfade as it moves */}
          <span className={styles.full}>
            <img className={styles.art} src={squallLine} alt="" />
            <span className={styles.playingText}>
              <span className={styles.playingTitle}>{PLAYING.title}</span>
              <span className={styles.playingShow}>{PLAYING.show}</span>
            </span>
            <Glyph d={GLYPHS.pause} className={styles.control} />
            <Glyph d={GLYPHS.next} className={styles.control} />
          </span>
          <span className={styles.inline}>
            <img className={styles.art} src={squallLine} alt="" />
            <span className={styles.playingTitle}>{PLAYING.title}</span>
            <Glyph d={GLYPHS.pause} className={styles.control} />
          </span>
        </div>

        <div className={styles.tabBar} data-inspect="liquid-glass-tab-bar">
          <span className={styles.rim} data-for="bar" />
          <span className={styles.rim} data-for="pill" />
          {TABS.map((tab, index) => (
            <span
              key={tab.name}
              className={styles.tab}
              data-active={index === 0 || undefined}
              data-inspect={index === 0 ? 'liquid-glass-tab-bar-tab' : undefined}
            >
              <Glyph d={tab.glyph} className={styles.tabIcon} />
              <span className={styles.tabLabel}>{tab.name}</span>
            </span>
          ))}
        </div>

        <span className={styles.search} data-inspect="liquid-glass-tab-bar-search">
          <svg className={styles.searchIcon} viewBox="0 0 24 24" aria-hidden="true">
            <path d={SEARCH} />
          </svg>
        </span>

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
