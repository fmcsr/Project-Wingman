import { useLayoutEffect, useRef } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import dovetails from '../photos/dovetails.webp';
import frame from '../photos/frame.webp';
import glueUp from '../photos/glue-up.webp';
import styles from './ChapterSeekBar.module.css';

/** The video: a desk build, 18:36 long, in eight chapters. */
const DURATION = 1116;

const CHAPTERS = [
  { title: 'Intro', start: 0, end: 48 },
  { title: 'Choosing the walnut', start: 48, end: 185 },
  { title: 'Milling by hand', start: 185, end: 400 },
  { title: 'Cutting the joinery', start: 400, end: 552 },
  { title: 'Glue-up in a tiny kitchen', start: 552, end: 750 },
  { title: 'Flattening the top', start: 750, end: 920 },
  { title: 'Oil finish', start: 920, end: 1022 },
  { title: 'The finished desk', start: 1022, end: DURATION },
];

/** The chapter a moment falls in; the very end belongs to the last one. */
function chapterAt(seconds: number) {
  const index = CHAPTERS.findIndex((chapter) => seconds < chapter.end);
  return index < 0 ? CHAPTERS.length - 1 : index;
}

/** The most replayed moment: the first long shaving curling off the plane. */
const PEAK = 804;

/**
 * How often each moment is watched again, 0 to 1: high at the start as everyone begins there, a low hum through the
 * middle, a little rise at the glue-up and the reveal, and the peak.
 */
function replays(seconds: number) {
  const bump = (center: number, width: number) => Math.exp(-(((seconds - center) / width) ** 2));
  const hum = 0.035 * Math.sin(seconds / 23 + 1) + 0.025 * Math.sin(seconds / 8.7);
  const value = 0.16 + 0.42 * bump(0, 45) + 0.24 * bump(575, 40) + 0.84 * bump(PEAK, 26) + 0.3 * bump(1040, 36) + hum;
  return Math.min(1, Math.max(0.08, value));
}

/** The graph's top edge over the whole bar, on a 1000 × 100 box, smoothed through 72 samples (Catmull-Rom). */
const HEATMAP_LINE = (() => {
  const points = Array.from({ length: 73 }, (_, index) => {
    const seconds = (index / 72) * DURATION;
    return [(seconds / DURATION) * 1000, 100 - replays(seconds) * 92];
  });
  let d = `M${points[0][0]} ${points[0][1].toFixed(1)}`;
  for (let index = 0; index < points.length - 1; index++) {
    const p0 = points[index - 1] ?? points[index];
    const [p1, p2] = [points[index], points[index + 1]];
    const p3 = points[index + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${[...c1, ...c2, ...p2].map((n) => n.toFixed(1)).join(' ')}`;
  }
  return d;
})();

/** The same edge closed along the bar, for the area under it. */
const HEATMAP_AREA = `M0 100L${HEATMAP_LINE.slice(1)}L1000 100Z`;

/** The preview's frames, by chapter: the planing shot, the dovetails, the glue-up and the close-up of the plane. */
const PREVIEWS = [
  { src: frame, until: 400, closeUp: false },
  { src: dovetails, until: 552, closeUp: false },
  { src: glueUp, until: 750, closeUp: false },
  { src: frame, until: DURATION, closeUp: true },
];

const clock = (seconds: number) => {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/** A span of the video as it falls on one chapter's segment: where it starts and how wide it is, in percent. */
function across(from: number, to: number, chapter: { start: number; end: number }) {
  const length = chapter.end - chapter.start;
  const start = Math.min(Math.max(from - chapter.start, 0), length);
  // Nothing when the span runs backwards, as from the playhead to a pointer behind it
  const end = Math.min(Math.max(to - chapter.start, start), length);
  return [`${((start / length) * 100).toFixed(2)}%`, `${(((end - start) / length) * 100).toFixed(2)}%`];
}

/** Loaded before the seek, and after it, from the new spot on. */
const LOADED = [0, 478];
const LOADED_AFTER = [804, 880];

/** One loop, in ms. */
const CYCLE = 10800;

/**
 * The pointer's path: `x` along the bar (0 to 1, past 1 is off the right edge) and `up`, 0 on the bar and 1 up in the
 * picture. It eases from one stop to the next.
 */
const PATH = [
  { t: 0, x: 1.1, up: 0.6 },
  { t: 700, x: 1.1, up: 0.6 },
  { t: 1500, x: 485 / DURATION, up: 0 },
  { t: 2100, x: 485 / DURATION, up: 0 },
  { t: 3100, x: 640 / DURATION, up: 0 },
  { t: 3600, x: 640 / DURATION, up: 0 },
  { t: 4600, x: PEAK / DURATION, up: 0 },
  { t: 6300, x: PEAK / DURATION, up: 0 },
  { t: 7000, x: 0.64, up: 1 },
  { t: CYCLE, x: 0.64, up: 1 },
];

/** The beats of the loop, in ms. */
const T = {
  /** The pointer comes in over the picture and the controls show. */
  enter: 950,
  /** It presses on the bar at the peak, and the video jumps there. */
  press: 5300,
  jump: 5450,
  /** Still, after three seconds the controls and the pointer hide. */
  idle: 9000,
  /** The close-up dissolves back into the first shot for the next loop. */
  fade: 10200,
};

/** The still picture: on the bar at the peak, before the click, with the graph, the preview and its label up. */
const FINAL = 5000;

function ease(u: number) {
  const v = Math.min(1, Math.max(0, u));
  return v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2;
}

function pointerAt(t: number) {
  const next = PATH.findIndex((stop) => stop.t > t);
  const [from, to] = next <= 0 ? [PATH[PATH.length - 1], PATH[PATH.length - 1]] : [PATH[next - 1], PATH[next]];
  const u = to.t === from.t ? 1 : ease((t - from.t) / (to.t - from.t));
  return { x: from.x + (to.x - from.x) * u, up: from.up + (to.up - from.up) * u };
}

/** Filled transport glyphs and line icons on a 24px grid. */
const GLYPH = {
  pause: 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z',
  play: 'M8 5.5v13l10.5-6.5z',
  next: 'M5.5 5.6v12.8l9.6-6.4zM16.6 5.6H19v12.8h-2.4z',
  speaker: 'M3.5 9.25h3.25L11.5 5v14l-4.75-4.25H3.5z',
  gear: 'M10.4 5.2l.3-2.5a9.4 9.4 0 0 1 2.6 0l.3 2.5a7 7 0 0 1 2.1.9l2-1.6a9.4 9.4 0 0 1 1.8 1.8l-1.6 2a7 7 0 0 1 .9 2.1l2.5.3a9.4 9.4 0 0 1 0 2.6l-2.5.3a7 7 0 0 1-.9 2.1l1.6 2a9.4 9.4 0 0 1-1.8 1.8l-2-1.6a7 7 0 0 1-2.1.9l-.3 2.5a9.4 9.4 0 0 1-2.6 0l-.3-2.5a7 7 0 0 1-2.1-.9l-2 1.6a9.4 9.4 0 0 1-1.8-1.8l1.6-2a7 7 0 0 1-.9-2.1l-2.5-.3a9.4 9.4 0 0 1 0-2.6l2.5-.3a7 7 0 0 1 .9-2.1l-1.6-2a9.4 9.4 0 0 1 1.8-1.8l2 1.6a7 7 0 0 1 2.1-.9zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
};
const ICON = {
  chevron: 'M9 6l6 6-6 6',
  theater: 'M3.5 7.5a1 1 0 0 1 1-1h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z',
  fullscreen: 'M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4',
  waves: 'M15 9.25a3.75 3.75 0 0 1 0 5.5M17.75 6.5a7.5 7.5 0 0 1 0 11',
};

function Glyph({ d }: { d: string }) {
  return (
    <svg className={styles.glyph} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fillRule="evenodd" />
    </svg>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/**
 * Chapter seek bar: a video player whose progress bar is split into chapters with small gaps. The pointer comes in
 * and the controls show; on the bar, the chapter under it swells, a graph of the most replayed moments rises above
 * the bar, and a preview follows the pointer with the frame, the chapter's title and the time. It glides along to the
 * graph's peak (“Most replayed”) and clicks: the video jumps there, the chapter title in the controls changes, and the
 * controls hide again. One clock drives it all and stops while the tile is inspected or off screen.
 */
export function ChapterSeekBar() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const player = useRef<HTMLDivElement>(null);
  const segments = useRef<(HTMLSpanElement | null)[]>([]);
  const previews = useRef<(HTMLImageElement | null)[]>([]);
  const previewTitle = useRef<HTMLSpanElement>(null);
  const previewTime = useRef<HTMLSpanElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const chapterName = useRef<HTMLSpanElement>(null);
  const clockRef = useRef(0);

  useLayoutEffect(() => {
    const setText = (element: HTMLElement | null, text: string) => {
      if (element && element.textContent !== text) element.textContent = text;
    };

    const draw = (t: number) => {
      const element = player.current;
      if (!element) return;
      const { x, up } = pointerAt(t);
      const hovering = up < 0.02 && x <= 1;
      const jumped = t >= T.jump;
      const now = jumped ? PEAK + (Math.min(t, T.fade) - T.jump) / 1000 : 252 + t / 1000;
      const at = Math.min(Math.max(x, 0), 1);
      const hover = at * DURATION;
      const hovered = hovering ? chapterAt(hover) : -1;

      element.style.setProperty('--x', x.toFixed(4));
      element.style.setProperty('--up', up.toFixed(4));
      element.style.setProperty('--at', at.toFixed(4));
      element.style.setProperty('--now', (now / DURATION).toFixed(4));
      // Each shot pushes in slowly while it plays, as a video moves; the first one is back at its start as it fades in
      element.style.setProperty('--drift-wide', (t < T.jump ? t / T.jump : t < T.fade ? 1 : 0).toFixed(4));
      element.style.setProperty('--drift-close', (jumped ? (t - T.jump) / (CYCLE - T.jump) : 0).toFixed(4));
      element.dataset.controls = t >= T.enter && t < T.idle ? 'shown' : 'hidden';
      element.dataset.pointer = t >= 700 && t < T.idle ? (hovering ? 'hand' : 'arrow') : 'none';
      element.dataset.shot = jumped && t < T.fade ? 'close' : 'wide';
      element.toggleAttribute('data-hover', hovering);
      element.toggleAttribute('data-press', t >= T.press && t < T.jump);
      element.toggleAttribute('data-replayed', hovering && Math.abs(hover - PEAK) < 45);

      for (const [index, segment] of segments.current.entries()) {
        if (!segment) continue;
        const chapter = CHAPTERS[index];
        segment.toggleAttribute('data-hovered', index === hovered);
        const [loaded, loadedAfter, ahead, played] = segment.children as unknown as HTMLElement[];
        [loaded.style.left, loaded.style.width] = across(LOADED[0], LOADED[1], chapter);
        [loadedAfter.style.left, loadedAfter.style.width] = jumped
          ? across(LOADED_AFTER[0], LOADED_AFTER[1], chapter)
          : ['0%', '0%'];
        [ahead.style.left, ahead.style.width] = hovering ? across(now, hover, chapter) : ['0%', '0%'];
        played.style.width = across(0, now, chapter)[1];
      }

      const shown = PREVIEWS.findIndex((preview) => hover < preview.until || preview.until === DURATION);
      for (const [index, image] of previews.current.entries()) image?.toggleAttribute('data-shown', index === shown);
      setText(previewTitle.current, CHAPTERS[chapterAt(hover)].title);
      setText(previewTime.current, clock(hover));
      setText(time.current, `${clock(now)} / ${clock(DURATION)}`);
      setText(chapterName.current, CHAPTERS[chapterAt(now)].title);
    };

    if (final) {
      draw(FINAL);
      return;
    }
    draw(clockRef.current);
    if (!playing) return;
    let last = performance.now();
    let id = requestAnimationFrame(function step(stamp) {
      // A long gap (a hidden tab) resumes where it was instead of jumping ahead; the first frame's time can come
      // before the effect ran, so the clock never steps back
      clockRef.current = (clockRef.current + Math.max(0, Math.min(stamp - last, 50))) % CYCLE;
      last = stamp;
      draw(clockRef.current);
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, final]);

  return (
    <div ref={ref} className={styles.tile}>
      <div ref={player} className={styles.player}>
        <img className={styles.wide} src={frame} alt="" />
        <img className={styles.close} src={frame} alt="" />
        <span className={styles.scrim} />

        <div className={styles.scrubber}>
          <svg
            className={styles.heatmap}
            viewBox="0 0 1000 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            data-inspect="chapter-seek-bar-heatmap"
          >
            <path className={styles.area} d={HEATMAP_AREA} />
            <path className={styles.line} d={HEATMAP_LINE} />
          </svg>

          <div className={styles.preview} data-inspect="chapter-seek-bar-preview">
            <span className={styles.replayed}>Most replayed</span>
            <span className={styles.previewFrame}>
              {PREVIEWS.map((preview, index) => (
                <img
                  key={index}
                  ref={(image) => {
                    previews.current[index] = image;
                  }}
                  className={preview.closeUp ? `${styles.previewImage} ${styles.previewClose}` : styles.previewImage}
                  src={preview.src}
                  alt=""
                />
              ))}
            </span>
            <span ref={previewTitle} className={styles.previewTitle} />
            <span ref={previewTime} className={styles.previewTime} />
          </div>

          <div className={styles.bar} data-inspect="chapter-seek-bar">
            {CHAPTERS.map((chapter, index) => (
              <span
                key={chapter.title}
                ref={(segment) => {
                  segments.current[index] = segment;
                }}
                className={styles.segment}
                style={{ flexGrow: chapter.end - chapter.start }}
              >
                <span className={styles.loaded} />
                <span className={styles.loaded} />
                <span className={styles.ahead} />
                <span className={styles.played} />
              </span>
            ))}
            <span className={styles.knob} data-inspect="chapter-seek-bar-playhead" />
          </div>
        </div>

        <div className={styles.controls}>
          <div className={styles.group}>
            <span className={styles.control}>
              <Glyph d={GLYPH.pause} />
            </span>
            <span className={`${styles.control} ${styles.next}`}>
              <Glyph d={GLYPH.next} />
            </span>
            <span className={`${styles.control} ${styles.volume}`}>
              <svg className={styles.glyph} viewBox="0 0 24 24" aria-hidden="true">
                <path d={GLYPH.speaker} />
                <path className={styles.waves} d={ICON.waves} />
              </svg>
            </span>
            <span ref={time} className={styles.time} />
            <span className={styles.chapterName} data-inspect="chapter-seek-bar-chapter">
              <span className={styles.dot}>•</span>
              <span ref={chapterName} className={styles.chapterLabel} />
              <Icon d={ICON.chevron} />
            </span>
          </div>
          <div className={styles.group}>
            <span className={styles.autoplay}>
              <span className={styles.autoplayKnob}>
                <Glyph d={GLYPH.play} />
              </span>
            </span>
            <span className={styles.control}>
              <Glyph d={GLYPH.gear} />
              <span className={styles.hd}>HD</span>
            </span>
            <span className={`${styles.control} ${styles.theater}`}>
              <Icon d={ICON.theater} />
            </span>
            <span className={styles.control}>
              <Icon d={ICON.fullscreen} />
            </span>
          </div>
        </div>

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
    </div>
  );
}
