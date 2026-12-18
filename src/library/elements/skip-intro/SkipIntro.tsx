import { useLayoutEffect, useRef } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import halflight from '../photos/halflight.webp';
import styles from './SkipIntro.module.css';

/** The season so far: each loop plays the next one, and the up-next panel names the one after. */
const EPISODES = [
  { number: 3, title: 'Route 9' },
  { number: 4, title: 'Last Bus Home' },
  { number: 5, title: 'Night Dispatch' },
  { number: 6, title: 'The 4:10' },
];

const SYNOPSES: Record<number, string> = {
  4: 'Under the bench, the dispatcher finds a ticket stub dated thirty years ago, and the depot phone rings after midnight.',
  5: 'A driver who retired in the nineties remembers the man in the pressed suit, and the night his route was cut.',
  6: 'The dispatcher takes the night shift on the last bus, and keeps the radio on.',
  3: 'Every night at 4:10, a stranger in a pressed suit waits at the last stop on Route 9 for a bus that stopped running.',
};

/** An episode is 47:30 long; its intro runs from 0:40 to 1:52. */
const LENGTH = 2850;
const INTRO = { from: 40, to: 112 };

/** The beats of the loop, in ms. */
const T = {
  /** The intro plays; the button appears in the lower right. */
  button: 500,
  /** The pointer comes in, the controls show and the button moves up above them. */
  enter: 1300,
  hover: 2150,
  /** A click skips to the end of the intro. */
  press: 2700,
  skip: 2850,
  /** The pointer moves off and, idle, hides with the controls. */
  rest: 3300,
  idle: 4600,
  /** The end credits: the picture moves into the corner and the next episode comes up beside it. */
  credits: 6000,
  countFrom: 6700,
  /** The countdown runs out and the next episode plays: its intro starts the loop again. */
  next: 10700,
};
const CYCLE = 11300;

/** The still picture: the intro, the pointer on the button, the controls up. */
const FINAL = 2500;

const clock = (seconds: number) => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};

/** The pointer's stop: outside, on the button, or moved off it. */
function pointerAt(t: number) {
  if (t < T.enter) return 'off';
  if (t < T.rest) return 'button';
  return 'rest';
}

/** Line icons and filled glyphs on a 24px grid. */
const ICON = {
  back: 'M5.2 8.5A8 8 0 1 1 4 12.5M4.6 3.8v5h5',
  forward: 'M18.8 8.5A8 8 0 1 0 20 12.5M19.4 3.8v5h-5',
  waves: 'M15 9.25a3.75 3.75 0 0 1 0 5.5M17.75 6.5a7.5 7.5 0 0 1 0 11',
  episodes: 'M4 8.5h12.5v10H4zM7.5 5.5H20v10',
  subtitles: 'M3.5 5.5h17v13h-17zM6.5 14h4M12.5 14h5M6.5 10.5h7M15.5 10.5h2',
  fullscreen: 'M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4',
};
const GLYPH = {
  pause: 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z',
  play: 'M7 4.5v15l12.5-7.5z',
  next: 'M5.5 5.6v12.8l9.6-6.4zM16.6 5.6H19v12.8h-2.4z',
  speaker: 'M3.5 9.25h3.25L11.5 5v14l-4.75-4.25H3.5z',
};

function Icon({ d }: { d: string }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Glyph({ d }: { d: string }) {
  return (
    <svg className={styles.glyph} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Back or ahead ten seconds: a circling arrow with the 10 inside. */
function Jump({ d }: { d: string }) {
  return (
    <svg className={`${styles.icon} ${styles.jump}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
      <text className={styles.ten} x="12" y="15.4">
        10
      </text>
    </svg>
  );
}

/**
 * Skip intro button: an episode of a series plays in a web player, starting with its intro, the show's title over a
 * bus shelter in the fog. A Skip Intro button appears in the lower right; the pointer comes in, the controls show and
 * the button moves up above them; a click jumps past the intro into the episode. At the end, the picture moves into
 * the top corner with the credits, the next episode comes up beside it and its Next Episode button fills from left to
 * right as a countdown, then plays, and the next intro starts. One clock drives it all and stops while the tile is
 * inspected or off screen.
 */
export function SkipIntro() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const player = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const episode = useRef<HTMLSpanElement>(null);
  const episodeTitle = useRef<HTMLSpanElement>(null);
  const nextNumber = useRef<HTMLSpanElement>(null);
  const nextTitle = useRef<HTMLSpanElement>(null);
  const synopsis = useRef<HTMLParagraphElement>(null);
  const clockRef = useRef(0);
  const loop = useRef(0);

  useLayoutEffect(() => {
    const setText = (element: HTMLElement | null, text: string) => {
      if (element && element.textContent !== text) element.textContent = text;
    };

    const draw = (t: number, round: number) => {
      const element = player.current;
      if (!element) return;
      const current = EPISODES[round % EPISODES.length];
      const upNext = EPISODES[(round + 1) % EPISODES.length];
      const skipped = t >= T.skip;
      const seconds = skipped ? INTRO.to + (t - T.skip) / 1000 : INTRO.from + t / 1000;

      element.dataset.shot = skipped && t < T.next ? 'scene' : 'intro';
      element.dataset.pointer = pointerAt(t);
      element.toggleAttribute('data-button', t >= T.button && t < T.skip);
      element.toggleAttribute('data-controls', t >= T.enter && t < T.idle);
      element.toggleAttribute('data-hidden-pointer', t < T.enter || t >= T.idle);
      element.toggleAttribute('data-hover', t >= T.hover && t < T.skip);
      element.toggleAttribute('data-press', t >= T.press && t < T.skip);
      element.toggleAttribute('data-credits', t >= T.credits && t < T.next);
      element.toggleAttribute('data-title', t < T.skip);
      // Each shot pushes in slowly as it plays; the intro's is back at its start when the next episode begins
      element.style.setProperty('--push-intro', (t < T.skip ? t / T.skip : 0).toFixed(4));
      const share = (from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)));
      element.style.setProperty('--push-scene', (t < T.next ? share(T.skip, T.next) : 0).toFixed(4));
      // The credits start rolling once the picture has settled in the corner
      element.style.setProperty('--roll', (t < T.next ? share(T.credits + 600, T.next) : 1).toFixed(4));
      element.style.setProperty('--count', (t < T.next ? share(T.countFrom, T.next) : 1).toFixed(4));
      element.style.setProperty('--played', (seconds / LENGTH).toFixed(4));

      setText(time.current, clock(LENGTH - seconds));
      setText(episode.current, `E${current.number}`);
      setText(episodeTitle.current, current.title);
      setText(nextNumber.current, `Episode ${upNext.number}`);
      setText(nextTitle.current, upNext.title);
      setText(synopsis.current, SYNOPSES[upNext.number]);
    };

    if (final) {
      draw(FINAL, 0);
      return;
    }
    draw(clockRef.current, loop.current);
    if (!playing) return;
    let last = performance.now();
    let id = requestAnimationFrame(function step(now) {
      // A long gap (a hidden tab) resumes where it was instead of jumping ahead; the first frame's time can come
      // before the effect ran, so the clock never steps back
      const next = clockRef.current + Math.max(0, Math.min(now - last, 50));
      // The next episode starts playing at T.next; from there on the loop shows it
      if (clockRef.current < T.next && next >= T.next) loop.current += 1;
      clockRef.current = next % CYCLE;
      last = now;
      draw(clockRef.current, clockRef.current >= T.next ? loop.current - 1 : loop.current);
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, final]);

  return (
    <div ref={ref} className={styles.tile}>
      <div ref={player} className={styles.player}>
        <div className={styles.picture}>
          <img className={styles.intro} src={halflight} alt="" />
          <img className={styles.scene} src={halflight} alt="" />
          <p className={styles.titleCard} data-inspect="skip-intro-title">
            Halflight
          </p>
          <div className={styles.credits}>
            <div className={styles.roll}>
              <span className={styles.creditsTitle}>Halflight</span>
              <span>Created by Ines Okoro</span>
              <span>Directed by Tomas Varga</span>
              <span>Adaeze Bello · Oren Kaplan</span>
              <span>Music by Wren Halloway</span>
            </div>
          </div>
        </div>

        <span className={styles.scrim} />
        <div className={styles.controls} data-inspect="skip-intro-controls">
          <div className={styles.timeline}>
            <span className={styles.track}>
              <span className={styles.played} />
              <span className={styles.knob} />
            </span>
            <span ref={time} className={styles.time} />
          </div>
          <div className={styles.row}>
            <div className={styles.group}>
              <Glyph d={GLYPH.pause} />
              <Jump d={ICON.back} />
              <Jump d={ICON.forward} />
              <svg className={`${styles.glyph} ${styles.volume}`} viewBox="0 0 24 24" aria-hidden="true">
                <path d={GLYPH.speaker} />
                <path className={styles.waves} d={ICON.waves} />
              </svg>
            </div>
            <span className={styles.nowPlaying}>
              <b>Halflight</b> <span ref={episode} /> <span ref={episodeTitle} />
            </span>
            <div className={styles.group}>
              <span className={styles.nextIcon}>
                <Glyph d={GLYPH.next} />
              </span>
              <span className={styles.episodesIcon}>
                <Icon d={ICON.episodes} />
              </span>
              <Icon d={ICON.subtitles} />
              <Icon d={ICON.fullscreen} />
            </div>
          </div>
        </div>

        <span className={styles.skip} data-inspect="skip-intro">
          Skip Intro
        </span>

        <div className={styles.upNext}>
          <span ref={nextNumber} className={styles.kicker} />
          <span ref={nextTitle} className={styles.nextTitle} />
          <p ref={synopsis} className={styles.synopsis} />
          <span className={styles.next} data-inspect="skip-intro">
            <span className={styles.nextLabel}>
              <Glyph d={GLYPH.play} />
              Next Episode
            </span>
            <span className={styles.fill} aria-hidden="true">
              <Glyph d={GLYPH.play} />
              Next Episode
            </span>
          </span>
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
