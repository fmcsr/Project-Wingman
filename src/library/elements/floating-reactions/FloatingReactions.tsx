import { useLayoutEffect, useRef } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import cook from '../photos/cook.webp';
import imani from '../photos/imani.webp';
import jonas from '../photos/jonas.webp';
import kofi from '../photos/kofi.webp';
import leila from '../photos/leila.webp';
import marcus from '../photos/marcus.webp';
import maya from '../photos/maya.webp';
import noah from '../photos/noah.webp';
import sofia from '../photos/sofia.webp';
import styles from './FloatingReactions.module.css';

/** Viewers' comments, in the order they come in; the list keeps going round. */
const COMMENTS = [
  { name: 'maya.brooks', photo: maya, text: 'that flame 🔥🔥' },
  { name: 'kofi.mensah', photo: kofi, text: 'what’s in the sauce?' },
  { name: 'leila.haddad', photo: leila, text: 'watching from the night bus 👋' },
  { name: 'jonas.weber', photo: jonas, text: 'how long do the noodles take?' },
  { name: 'sofia.reyes', photo: sofia, text: 'I can smell it from here' },
  { name: 'marcus.lee', photo: marcus, text: 'he’s done this a million times' },
  { name: 'imani.okafor', photo: imani, text: 'more garlic!!' },
  { name: 'noah.moretti', photo: noah, text: 'first time catching you live' },
];

/** A new comment every 1.6 seconds; four are in view, and a fifth slides in below them. */
const COMMENT_EVERY = 1600;
const ROWS = 5;

/** The loop, in ms: six comments come in per loop. */
const CYCLE = 9600;

/** The finger taps the heart three times, rests, then taps three more. */
const TAPS = [1100, 1450, 1800, 5400, 5750, 6100];
const TAP = 130;

type Kind = 'mine' | 'heart' | '🔥' | '😍' | '👏' | '😋';

/**
 * Every reaction in a loop: when it leaves, what it is, and its path (how high it rises as a share of the room above
 * the buttons, how far it sways to each side, how many swings, and where it starts in its swing). The viewer's own
 * hearts follow the taps; everyone else's come in at their own times.
 */
const LAUNCHES: { at: number; kind: Kind; rise: number; sway: number; waves: number; phase: number; ms: number }[] = [
  ...TAPS.map((at, index) => ({
    at: at + 40,
    kind: 'mine' as const,
    rise: 0.86 - (index % 3) * 0.08,
    sway: 11 + (index % 3) * 4,
    waves: 1.2,
    phase: index * 1.7,
    ms: 2900,
  })),
  { at: 300, kind: 'heart', rise: 0.7, sway: 13, waves: 1.1, phase: 0.4, ms: 2800 },
  { at: 700, kind: '😋', rise: 0.78, sway: 10, waves: 0.9, phase: 2.1, ms: 3000 },
  { at: 2000, kind: '🔥', rise: 0.82, sway: 14, waves: 1.0, phase: 3.3, ms: 3000 },
  { at: 2400, kind: 'heart', rise: 0.66, sway: 16, waves: 1.3, phase: 1.2, ms: 2700 },
  { at: 2900, kind: 'heart', rise: 0.74, sway: 9, waves: 1.0, phase: 4.4, ms: 2800 },
  { at: 3300, kind: '😍', rise: 0.8, sway: 12, waves: 1.1, phase: 0.9, ms: 3000 },
  { at: 3900, kind: 'heart', rise: 0.62, sway: 15, waves: 1.2, phase: 2.8, ms: 2700 },
  { at: 4300, kind: '👏', rise: 0.76, sway: 11, waves: 0.9, phase: 5.1, ms: 3000 },
  { at: 4700, kind: 'heart', rise: 0.7, sway: 13, waves: 1.1, phase: 3.9, ms: 2800 },
  { at: 6500, kind: '🔥', rise: 0.78, sway: 12, waves: 1.0, phase: 1.6, ms: 3000 },
  { at: 6800, kind: 'heart', rise: 0.68, sway: 14, waves: 1.2, phase: 0.2, ms: 2800 },
  { at: 7200, kind: '😋', rise: 0.74, sway: 10, waves: 1.0, phase: 4.8, ms: 3000 },
  { at: 7600, kind: 'heart', rise: 0.72, sway: 12, waves: 1.1, phase: 2.5, ms: 2800 },
  { at: 8000, kind: '😍', rise: 0.8, sway: 13, waves: 1.0, phase: 3.6, ms: 3000 },
  { at: 8400, kind: 'heart', rise: 0.64, sway: 15, waves: 1.3, phase: 1.1, ms: 2700 },
  { at: 9100, kind: 'heart', rise: 0.7, sway: 11, waves: 1.0, phase: 5.6, ms: 2800 },
  { at: 9300, kind: '👏', rise: 0.76, sway: 12, waves: 0.9, phase: 0.7, ms: 3000 },
];

/**
 * The pool: one element per slot, reused. A slot holds one kind, and each launch takes the slot of its kind that has
 * been free longest, so 15 elements carry all 24 reactions of a loop, the ones that run over into the next loop too.
 */
const SLOTS: Kind[] = ['mine', 'mine', 'mine', 'mine', 'heart', 'heart', 'heart', 'heart', 'heart', '🔥', '😍', '👏', '😋', '🔥', '👏'];

const ASSIGNED = (() => {
  const freeAt = SLOTS.map(() => -Infinity);
  return [...LAUNCHES]
    .sort((a, b) => a.at - b.at)
    .map((launch) => {
      const candidates = SLOTS.map((kind, slot) => ({ kind, slot })).filter(({ kind }) => kind === launch.kind);
      const { slot } = candidates.reduce((best, next) => (freeAt[next.slot] < freeAt[best.slot] ? next : best));
      freeAt[slot] = launch.at + launch.ms;
      return { ...launch, slot };
    });
})();

/** The still picture: the second burst of taps, the finger on the heart and reactions all the way up. */
const FINAL = 6170;

/** Where a reaction is `age` ms after it left: how far up, how far to the side, how big and how visible. */
function flight(launch: (typeof ASSIGNED)[number], age: number) {
  const u = age / launch.ms;
  const up = 1 - (1 - u) ** 1.6;
  const swing = Math.sin(launch.phase + u * launch.waves * 2 * Math.PI);
  const pop = age < 160 ? 0.35 + 0.8 * (age / 160) : age < 280 ? 1.15 - 0.15 * ((age - 160) / 120) : 1;
  return {
    x: swing * launch.sway * Math.min(1, u * 4),
    rise: up * launch.rise,
    turn: swing * 9,
    scale: pop * (1 - 0.15 * u),
    opacity: u < 0.06 ? u / 0.06 : u > 0.55 ? Math.max(0, 1 - (u - 0.55) / 0.45) : 1,
  };
}

function Heart({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20.6l-1.2-1.1C6.1 15.3 3 12.5 3 8.9a4.7 4.7 0 0 1 9-1.9 4.7 4.7 0 0 1 9 1.9c0 3.6-3.1 6.4-7.8 10.6z" />
    </svg>
  );
}

/** Outline icons on a 24px grid. */
const ICON = {
  eye: 'M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6zM12 14.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z',
  close: 'M6 6l12 12M18 6L6 18',
  share: 'M21 3.5L10.2 13.8M21 3.5l-6.8 17-4-6.7-6.7-4z',
  heart: 'M12 20.6l-1.2-1.1C6.1 15.3 3 12.5 3 8.9a4.7 4.7 0 0 1 9-1.9 4.7 4.7 0 0 1 9 1.9c0 3.6-3.1 6.4-7.8 10.6z',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/**
 * Floating reactions: a phone watching a live video, a cook at a night-market stall tossing a flaming wok, with the
 * comments coming in at the bottom. The finger taps the heart a few times and the viewer's own hearts, in jade, float
 * up from it along wavy paths and fade, among other viewers' hearts and emoji. A small fixed pool of elements carries
 * every reaction. One clock drives it all and stops while the tile is inspected or off screen.
 */
export function FloatingReactions() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const screen = useRef<HTMLDivElement>(null);
  const particles = useRef<(HTMLSpanElement | null)[]>([]);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const list = useRef<HTMLOListElement>(null);
  const clockRef = useRef(0);
  const loop = useRef(0);

  useLayoutEffect(() => {
    const draw = (t: number, round: number) => {
      const element = screen.current;
      if (!element) return;

      const tapping = TAPS.some((at) => t >= at && t < at + TAP);
      element.toggleAttribute('data-down', tapping);
      element.dataset.burst = t < 4000 ? 'first' : 'second';

      for (const [slot, particle] of particles.current.entries()) {
        if (!particle) continue;
        // The flight of this slot that's in the air now, if any, including one that left late in the last loop
        const launch = ASSIGNED.find((each) => each.slot === slot && (t - each.at + CYCLE) % CYCLE < each.ms);
        if (!launch) {
          particle.style.opacity = '0';
          continue;
        }
        const { x, rise, turn, scale, opacity } = flight(launch, (t - launch.at + CYCLE) % CYCLE);
        particle.style.setProperty('--x', x.toFixed(1));
        particle.style.setProperty('--rise', rise.toFixed(4));
        particle.style.setProperty('--turn', turn.toFixed(1));
        particle.style.setProperty('--scale', scale.toFixed(3));
        particle.style.opacity = opacity.toFixed(3);
      }

      // The comments: the newest at the bottom, sliding up a row as each one comes in
      const step = Math.floor(t / COMMENT_EVERY);
      const since = t - step * COMMENT_EVERY;
      const count = round * (CYCLE / COMMENT_EVERY) + step;
      for (const [index, row] of rows.current.entries()) {
        if (!row) continue;
        const comment = COMMENTS[(count + index) % COMMENTS.length];
        const [photo, name, text] = row.children as unknown as [HTMLImageElement, HTMLElement, HTMLElement];
        if (name.textContent !== comment.name) {
          photo.src = comment.photo;
          name.textContent = comment.name;
          text.textContent = comment.text;
        }
      }
      const slide = Math.min(1, since / 380);
      list.current?.style.setProperty('--slide', (1 - (1 - slide) ** 3).toFixed(4));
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
      if (next >= CYCLE) loop.current += 1;
      clockRef.current = next % CYCLE;
      last = now;
      draw(clockRef.current, loop.current);
      id = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [playing, final]);

  return (
    <div ref={ref} className={styles.tile}>
      <div ref={screen} className={styles.screen}>
        <img className={styles.video} src={cook} alt="" />
        <span className={styles.shade} />

        <div className={styles.statusBar}>
          <span className={styles.time}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>

        <div className={styles.header}>
          <span className={styles.host}>
            <span className={styles.ring}>
              <span className={styles.avatar}>
                <img src={cook} alt="" />
              </span>
            </span>
            <span className={styles.handle}>lins.wok</span>
          </span>
          <span className={styles.badges} data-inspect="floating-reactions-live">
            <span className={styles.live}>Live</span>
            <span className={styles.viewers}>
              <Icon d={ICON.eye} />
              2,418
            </span>
          </span>
          <Icon d={ICON.close} className={`${styles.icon} ${styles.close}`} />
        </div>

        <ol ref={list} className={styles.comments} data-inspect="floating-reactions-comments">
          {Array.from({ length: ROWS }, (_, index) => (
            <li
              key={index}
              ref={(row) => {
                rows.current[index] = row;
              }}
              className={styles.comment}
            >
              <img className={styles.commenter} src={COMMENTS[index].photo} alt="" />
              <span className={styles.name}>{COMMENTS[index].name}</span>
              <span className={styles.text}>{COMMENTS[index].text}</span>
            </li>
          ))}
        </ol>

        <div className={styles.bar}>
          <span className={styles.field}>Comment…</span>
          <Icon d={ICON.share} />
          <span className={styles.like} data-inspect="floating-reactions-like">
            <Icon d={ICON.heart} />
          </span>
        </div>

        <div className={styles.reactions} data-inspect="floating-reactions">
          {SLOTS.map((kind, slot) => (
            <span
              key={slot}
              ref={(particle) => {
                particles.current[slot] = particle;
              }}
              className={styles.particle}
            >
              {kind === 'mine' ? (
                <Heart className={styles.mine} />
              ) : kind === 'heart' ? (
                <Heart className={styles.theirs} />
              ) : (
                <span className={styles.emoji}>{kind}</span>
              )}
            </span>
          ))}
        </div>

        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span className={styles.finger} />
        <span className={styles.homeIndicator} />
      </div>
    </div>
  );
}
