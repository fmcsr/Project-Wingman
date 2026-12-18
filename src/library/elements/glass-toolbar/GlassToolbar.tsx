import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { springEasing } from '../../../motion';
import { StatusIcons } from '../StatusIcons';
import cook from '../photos/cook.webp';
import hills from '../photos/hills.webp';
import styles from './GlassToolbar.module.css';
import { GAP, PAGE, TONE, glide } from './motion';

/** The tone change as a CSS easing and duration (see ./motion, which specs.ts quotes too). */
const TONE_CSS = springEasing(TONE);

/**
 * The two photos, with the look the glass takes over each: the misty hills are light all over, the night market dark
 * all over (measured under each control, from 147 to 191 and from 22 to 90 on a 0–255 scale).
 */
const PHOTOS = [
  { src: hills, position: '40% 50%', tone: 'light', place: 'Misty Ridge', time: '7:02 AM' },
  { src: cook, position: '50% 50%', tone: 'dark', place: 'Night Market', time: '9:47 PM' },
] as const;

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  back: 'M15 4.5 7.5 12l7.5 7.5',
  share:
    'M12 3.5v11M8 7.5l4-4 4 4M8.5 10.5H6.5a1.5 1.5 0 0 0-1.5 1.5v7a1.5 1.5 0 0 0 1.5 1.5h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-2',
  heart: 'M12 19.5s-7.5-4.4-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.6-7.5 10-7.5 10z',
  info: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 11v5.5M12 7.8v.1',
  adjust: 'M4 7.5h9M17 7.5h3M15 5.5v4M4 16.5h3M11 16.5h9M9 14.5v4',
  trash:
    'M4.5 6.5h15M9.5 6.5V5A1.5 1.5 0 0 1 11 3.5h2A1.5 1.5 0 0 1 14.5 5v1.5M6.5 6.5l1 13a1.5 1.5 0 0 0 1.5 1.4h6a1.5 1.5 0 0 0 1.5-1.4l1-13M10 10.5v6M14 10.5v6',
  more: 'M6.5 12h.01M12 12h.01M17.5 12h.01',
};

function Icon({ d }: { d: string }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** The glass controls, in the order they're drawn; each takes its look from the photo under its middle. */
const CONTROLS = ['back', 'title', 'more', 'share', 'group', 'trash'] as const;
type Control = (typeof CONTROLS)[number];

/**
 * One beat of the loop: the photo in view (0 or 1), the one a swipe takes it to, whether the finger is down (it
 * shows only then) and how long the beat lasts.
 */
type Step = { page: number; to?: number; finger?: boolean; ms: number };

/**
 * The misty hills, light under every control. A finger swipes left: the night market slides in, and each piece of
 * glass turns dark, its symbols white, as the photo's edge passes it, right side first. A rest, and the swipe back.
 */
const STEPS: Step[] = [
  { page: 0, ms: 1300 },
  { page: 0, finger: true, ms: 180 },
  { page: 0, to: 1, finger: true, ms: 1050 },
  { page: 1, ms: 1900 },
  { page: 1, finger: true, ms: 180 },
  { page: 1, to: 0, finger: true, ms: 1050 },
  { page: 0, ms: 900 },
];

/**
 * The still picture: partway through the swipe, the night market across the right two fifths, so the controls on
 * the right are dark glass and the others light, the finger dragging.
 */
const FINAL: Step = { page: 0.4, finger: true, ms: 0 };
const FINAL_UNDER: Record<Control, number> = { back: 0, title: 0, more: 1, share: 0, group: 0, trash: 1 };

/** The finger's drag: it moves the photos 30% of the screen in 240ms, speeding up as a flick does, then lets go. */
const DRAG = 0.3;
const DRAG_MS = 240;

/** Where the finger presses: on the right of the photo to swipe left, on the left to swipe back. */
const PRESS = { left: 0.72, right: 0.28 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return index;
}

/**
 * Glass toolbar: a photo viewer in iOS 26's look on an iPhone screen (on a squarer picture, the lower part of a
 * phone), with floating glass controls at the top and a glass toolbar at the bottom. A swipe brings in a dark photo
 * after a light one, and each control turns from light glass with dark symbols to dark glass with white ones as the
 * new photo passes under it.
 */
export function GlassToolbar() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const index = useSteps(playing, final);
  const step = final ? FINAL : STEPS[index];
  const screen = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const finger = useRef<HTMLSpanElement>(null);
  // While a swipe runs: the photo under each control's middle, worked out frame by frame
  const [swiping, setSwiping] = useState<{ index: number; under: number[] } | null>(null);

  useEffect(() => {
    const swipe = STEPS[index];
    const node = screen.current;
    const track = strip.current;
    const touch = finger.current;
    if (final || !playing || swipe.to === undefined || !node || !track || !touch) return;

    const width = node.offsetWidth;
    const span = width + GAP;
    // The controls' middles, in the screen's own px (in case the tile is drawn scaled)
    const box = node.getBoundingClientRect();
    const scale = box.width / width || 1;
    const middles = [...node.querySelectorAll<HTMLElement>('[data-control]')].map((control) => {
      const rect = control.getBoundingClientRect();
      return (rect.left - box.left + rect.width / 2) / scale;
    });
    const from = -swipe.page * span;
    const to = -swipe.to * span;
    const dragged = Math.sign(to - from) * DRAG * width;
    // The finger's speed as it lets go (px a second): the drag eases in, so it's twice the average
    const velocity = ((2 * dragged) / DRAG_MS) * 1000;
    const begin = performance.now();

    let frame = requestAnimationFrame(function tick(now) {
      const t = now - begin;
      let offset: number;
      if (t < DRAG_MS) {
        offset = from + dragged * (t / DRAG_MS) ** 2;
      } else {
        // Let go: the rest of the way on the spring, carrying the finger's speed
        touch.setAttribute('data-lifted', '');
        offset = to - glide(PAGE, to - (from + dragged), -velocity, (t - DRAG_MS) / 1000);
      }
      track.style.translate = `${offset}px 0`;
      touch.style.translate = `${Math.max(-DRAG * width, Math.min(DRAG * width, offset - from))}px 0`;
      // Which photo is under each control's middle: the boundary is the middle of the gap between them
      const under = middles.map((middle) => Math.min(1, Math.max(0, Math.floor((middle - offset + GAP / 2) / span))));
      setSwiping((current) =>
        current?.index === index && current.under.every((page, at) => page === under[at]) ? current : { index, under },
      );
      frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(frame);
      track.style.translate = '';
      touch.style.translate = '';
      touch.removeAttribute('data-lifted');
    };
  }, [index, playing, final]);

  const underOf = (control: Control) => {
    if (final) return FINAL_UNDER[control];
    if (step.to !== undefined && swiping?.index === index) return swiping.under[CONTROLS.indexOf(control)];
    return step.page;
  };
  const tone = (control: Control) => PHOTOS[underOf(control)].tone;
  const titled = PHOTOS[underOf('title')];
  const springs = {
    '--tone': TONE_CSS.easing,
    '--tone-ms': `${TONE_CSS.duration}ms`,
    '--page': step.page,
    '--gap': `${GAP}px`,
    '--press': step.to === 0 || step.page === 1 ? PRESS.right : PRESS.left,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={springs}
      data-finger={step.finger || undefined}
      data-still={final || undefined}
      data-left={tone('back')}
      data-right={tone('more')}
      data-bottom={tone('group')}
    >
      <div ref={screen} className={styles.screen}>
        <div ref={strip} className={styles.strip}>
          {PHOTOS.map((photo, at) => (
            <img
              key={photo.place}
              className={styles.photo}
              src={photo.src}
              alt=""
              style={{ '--at': at, objectPosition: photo.position } as CSSProperties}
            />
          ))}
        </div>

        <div className={styles.top} data-inspect="glass-toolbar-nav">
          <span className={styles.glass} data-control="back" data-tone={tone('back')} data-inspect="glass-toolbar-button">
            <Icon d={ICONS.back} />
          </span>
          <span
            className={`${styles.glass} ${styles.title}`}
            data-control="title"
            data-tone={tone('title')}
            data-inspect="glass-toolbar-title"
          >
            <span key={titled.place} className={styles.titleText}>
              <span className={styles.place}>{titled.place}</span>
              <span className={styles.time}>{titled.time}</span>
            </span>
          </span>
          <span className={styles.glass} data-control="more" data-tone={tone('more')} data-inspect="glass-toolbar-button">
            <Icon d={ICONS.more} />
          </span>
        </div>

        <div className={styles.bottom} data-inspect="glass-toolbar">
          <span className={styles.glass} data-control="share" data-tone={tone('share')} data-inspect="glass-toolbar-button">
            <Icon d={ICONS.share} />
          </span>
          <span
            className={`${styles.glass} ${styles.group}`}
            data-control="group"
            data-tone={tone('group')}
            data-inspect="glass-toolbar-group"
          >
            <Icon d={ICONS.heart} />
            <Icon d={ICONS.info} />
            <Icon d={ICONS.adjust} />
          </span>
          <span className={styles.glass} data-control="trash" data-tone={tone('trash')} data-inspect="glass-toolbar-button">
            <Icon d={ICONS.trash} />
          </span>
        </div>

        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>
        <span className={styles.homeIndicator} />

        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span ref={finger} className={styles.finger} />
      </div>
    </div>
  );
}
