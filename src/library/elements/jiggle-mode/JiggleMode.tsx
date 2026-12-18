import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import beach from '../photos/beach.webp';
import styles from './JiggleMode.module.css';

type AppId =
  | 'cadence'
  | 'folio'
  | 'glyph'
  | 'conduit'
  | 'stream'
  | 'relay'
  | 'lanes'
  | 'loop'
  | 'vault'
  | 'nest'
  | 'remedy'
  | 'forma'
  | 'shelf'
  | 'playback'
  | 'chatter'
  | 'inbox'
  | 'tempo'
  | 'files';

/** A rounded square with continuous corners (a superellipse), the shape of an app icon, on a 64-unit grid. */
const SQUIRCLE = (() => {
  const points: string[] = [];
  for (let step = 0; step < 128; step++) {
    const angle = (step / 128) * 2 * Math.PI;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const x = 32 + 32 * Math.sign(cos) * Math.abs(cos) ** 0.4;
    const y = 32 + 32 * Math.sign(sin) * Math.abs(sin) ** 0.4;
    points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return `M${points.join('L')}Z`;
})();

/**
 * Each app's icon: its tile color and its mark, as each product draws it in the library (Tempo, an iPhone app without
 * one, gets the magnifying dock's waveform), scaled from the mark's own grid to the icon's 64 units.
 */
const GLYPHS: Record<AppId, { fill: string; art: ReactNode }> = {
  // A C that stops short of closing, and the dot where it would
  cadence: {
    fill: '#6453e0',
    art: (
      <g transform="scale(2.6667)" fill="#fff">
        <path d="M16.1 8.1a5.6 5.6 0 1 0 0 7.8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="17.4" cy="12" r="1.75" />
      </g>
    ),
  },
  // A sheet folded once, the left leaf flat and the right one lifting
  folio: {
    fill: '#0f6f8f',
    art: (
      <g transform="scale(2.909)" fill="#fff">
        <path d="M5.5 7h5.5v9.5H5.5z" />
        <path d="M11 7l5.5-2.25v9.5L11 16.5z" opacity="0.55" />
      </g>
    ),
  },
  // A lowercase g in one stroke
  glyph: {
    fill: '#0e7c5f',
    art: (
      <path
        transform="scale(4)"
        d="M7.6 4.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM10.2 4.25v6.35a2.5 2.5 0 0 1-2.5 2.5H5.9"
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    ),
  },
  // A pipe that turns a corner, from one step to the next
  conduit: {
    fill: '#2e5ce6',
    art: (
      <g transform="scale(3.2)" fill="#fff">
        <circle cx="6" cy="6.5" r="2" />
        <path d="M8 6.5h2.5a3 3 0 0 1 3 3v2.25" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        <path d="M10.75 11.5h5.5l-2.75 3.5z" />
      </g>
    ),
  },
  // Five rounded bars that add up to a play arrow
  stream: {
    fill: '#161616',
    art: (
      <path
        transform="translate(32 32) scale(1.9) translate(-11.5 -12)"
        d="M4 3.5h3.5M4 8h9M4 12h15M4 16h9M4 20.5h3.5"
        fill="none"
        stroke="#f6b12d"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    ),
  },
  // An r passing a dot
  relay: {
    fill: '#c2501c',
    art: (
      <g transform="scale(2.6667)" fill="#fff">
        <path d="M8.6 17.4v-5.9a4.3 4.3 0 0 1 4.3-4.3h.9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="15.9" cy="15.9" r="1.9" />
      </g>
    ),
  },
  // Three columns of cards hanging from one rail
  lanes: {
    fill: '#0b7468',
    art: (
      <g transform="scale(2.6667)" fill="#fff">
        <rect x="6.3" y="6.5" width="3" height="11" rx="1.5" />
        <rect x="10.5" y="6.5" width="3" height="7" rx="1.5" />
        <rect x="14.7" y="6.5" width="3" height="9" rx="1.5" />
      </g>
    ),
  },
  // Two rings that overlap
  loop: {
    fill: '#00a67e',
    art: (
      <g transform="scale(2.6667)" fill="none" stroke="#fff" strokeWidth="2.4">
        <circle cx="9.6" cy="12" r="3.6" />
        <circle cx="14.4" cy="12" r="3.6" />
      </g>
    ),
  },
  // A V with flat-cut tops
  vault: {
    fill: '#0b6b3c',
    art: <path transform="translate(32 32) scale(1.75) translate(-12 -12.25)" fill="#fff" d="M3.5 4h4.6L12 15.2 15.9 4h4.6L14.3 20.5h-4.6z" />,
  },
  // Two eggs in a nest
  nest: {
    fill: '#c65029',
    art: (
      <path
        transform="translate(32 33) scale(2.2) translate(-12 -13)"
        d="M6.9 12.3c-.1-.4-.1-.8-.1-1.3 0-2.2 1.1-3.9 2.5-3.9s2.5 1.7 2.5 3.9c0 .5 0 .9-.1 1.3M12.4 12.3c-.1-.4-.1-.8-.1-1.3 0-2.2 1.1-3.9 2.5-3.9s2.5 1.7 2.5 3.9c0 .5 0 .9-.1 1.3M2.5 12.5h19M4 12.5c.4 4.2 3.8 6.8 8 6.8s7.6-2.6 8-6.8M6.2 15.9c3.8.9 7.8.9 11.6 0"
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  // A capsule, one half filled
  remedy: {
    fill: '#8fd6fa',
    art: (
      <g transform="translate(32 32) scale(2.1) rotate(-45) translate(-12 -12)" fill="#0b3a57">
        <rect x="2.5" y="7.2" width="19" height="9.6" rx="4.8" fill="none" stroke="#0b3a57" strokeWidth="2" />
        <path d="M12 7.2h4.7a4.8 4.8 0 0 1 0 9.6H12z" />
      </g>
    ),
  },
  // A circle and a square, the two shapes every design starts from
  forma: {
    fill: '#1d1d1f',
    art: (
      <g transform="translate(32 32) scale(2.5) translate(-12 -12)" fill="#fff">
        <circle cx="9.25" cy="9.25" r="3.5" />
        <rect x="11.75" y="11.75" width="7" height="7" rx="1.5" />
      </g>
    ),
  },
  // Two parcels on a shelf, in mint
  shelf: {
    fill: '#4a2d5b',
    art: (
      <g transform="translate(32 33) scale(1.95) translate(-14 -12.5)">
        <rect x="3.5" y="5" width="9" height="11" rx="1.75" fill="#3dd6a0" />
        <rect x="14.5" y="8.5" width="10" height="7.5" rx="1.75" fill="#a7ecd2" />
        <path d="M2 20.25h24" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    ),
  },
  // A lowercase p whose round bowl holds a play symbol
  playback: {
    fill: '#2f5cff',
    art: (
      <g transform="translate(32 32) scale(1.85) translate(-12.4 -12.5)" fill="#fff">
        <rect x="2.5" y="4.5" width="4.6" height="18" rx="2.3" />
        <path fillRule="evenodd" d="M13.75 2.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM11.9 7.35v7.3l5.7-3.65z" />
      </g>
    ),
  },
  // A speech bubble
  chatter: {
    fill: '#0b7a75',
    art: (
      <path
        transform="scale(2.6667)"
        fill="#fff"
        d="M12 6c-3.9 0-7 2.5-7 5.6 0 1.8 1 3.4 2.6 4.4l-.6 2.6 3-1.5c.6.1 1.3.2 2 .2 3.9 0 7-2.5 7-5.7S15.9 6 12 6z"
      />
    ),
  },
  // An envelope with its flap
  inbox: {
    fill: '#2f6fe4',
    art: (
      <g transform="scale(2.6667)">
        <rect x="5" y="7" width="14" height="10.5" rx="2" fill="#fff" />
        <path d="M5.8 8.2 12 12.8l6.2-4.6" fill="none" stroke="#2f6fe4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
  },
  tempo: {
    fill: '#ff5c93',
    art: (
      <g fill="#1f0a12">
        <rect x="12.25" y="26" width="5.5" height="12" rx="2.75" />
        <rect x="20.75" y="20" width="5.5" height="24" rx="2.75" />
        <rect x="29.25" y="15" width="5.5" height="34" rx="2.75" />
        <rect x="37.75" y="22" width="5.5" height="20" rx="2.75" />
        <rect x="46.25" y="27" width="5.5" height="10" rx="2.75" />
      </g>
    ),
  },
  files: {
    fill: '#f3f5f8',
    art: (
      <>
        <path fill="#3f8ef0" d="M14 22a3 3 0 0 1 3-3h9.6l3.8 3.8H47a3 3 0 0 1 3 3V44a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" />
        <path fill="#78b6fb" d="M14 28.5a3 3 0 0 1 3-3h30a3 3 0 0 1 3 3V44a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3z" />
      </>
    ),
  },
};

const NAMES: Record<AppId, string> = {
  cadence: 'Cadence',
  folio: 'Folio',
  glyph: 'Glyph',
  conduit: 'Conduit',
  stream: 'Stream',
  relay: 'Relay',
  lanes: 'Lanes',
  loop: 'Loop',
  vault: 'Vault',
  nest: 'Nest',
  remedy: 'Remedy',
  forma: 'Forma',
  shelf: 'Shelf',
  playback: 'Playback',
  chatter: 'Chatter',
  inbox: 'Inbox',
  tempo: 'Tempo',
  files: 'Files',
};

/** The Home Screen's page, four to a row, and the dock under it. The last row isn't full, as on most phones. */
const PAGE: AppId[] = [
  'cadence',
  'folio',
  'glyph',
  'conduit',
  'stream',
  'relay',
  'lanes',
  'loop',
  'vault',
  'nest',
  'remedy',
  'forma',
  'shelf',
  'playback',
];
const DOCK: AppId[] = ['chatter', 'inbox', 'tempo', 'files'];

/** The icon the finger holds, and the place it's dragged to; the icons between move along one place to make room. */
const DRAGGED: AppId = 'loop';
const TO = 1;
const MOVED: AppId[] = (() => {
  const rest = PAGE.filter((app) => app !== DRAGGED);
  return [...rest.slice(0, TO), DRAGGED, ...rest.slice(TO)];
})();

/**
 * Where the loop is: the Home Screen at rest; a finger pressing and holding an icon; edit mode starting with the icon
 * lifted; the drag to its new place; the drop; a tap on Done; edit mode over; and a dip to put the icon back.
 */
type Phase = 'rest' | 'press' | 'lift' | 'drag' | 'drop' | 'done' | 'still' | 'dip';

const STEPS: { phase: Phase; ms: number }[] = [
  { phase: 'rest', ms: 1400 },
  { phase: 'press', ms: 700 },
  { phase: 'lift', ms: 700 },
  { phase: 'drag', ms: 1300 },
  { phase: 'drop', ms: 1500 },
  { phase: 'done', ms: 260 },
  { phase: 'still', ms: 1500 },
  { phase: 'dip', ms: 450 },
];

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean): Phase {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing]);

  // The still picture: edit mode, the icon held over its new place and the others moved along to make room
  return final ? 'drag' : STEPS[index].phase;
}

const EDITING: Phase[] = ['lift', 'drag', 'drop', 'done'];
const REORDERED: Phase[] = ['drag', 'drop', 'done', 'still'];

/** The minus badge's symbol, on a 24px grid. */
const MINUS = 'M7 12h10';
const MAGNIFIER = 'M10.5 4.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l4.5 4.5';

function AppIcon({ id }: { id: AppId }) {
  const { fill, art } = GLYPHS[id];
  return (
    <svg className={styles.art} viewBox="0 0 64 64" aria-hidden="true">
      <path d={SQUIRCLE} fill={fill} />
      {art}
      {/* A hairline around the edge, so a pale icon still has a shape on a pale wallpaper */}
      <path className={styles.edge} d={SQUIRCLE} />
    </svg>
  );
}

/**
 * Jiggle mode: an iPhone's Home Screen (on a squarer picture, the top of a phone) with our own apps. A finger presses
 * and holds an app until every icon starts to jiggle with a minus badge to remove it, Edit and Done take the status
 * bar's place, and the search pill turns into page dots. The finger drags the icon to a new place, the icons between
 * move along to make room, and a tap on Done stills them all.
 */
export function JiggleMode() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const phase = useSteps(playing, final);
  const editing = EDITING.includes(phase);
  const order = REORDERED.includes(phase) ? MOVED : PAGE;

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-phase={phase}
      data-editing={editing || undefined}
      data-paused={!playing || undefined}
    >
      <div className={styles.screen}>
        <div className={styles.wallpaper}>
          <img src={beach} alt="" />
        </div>

        {/* The status bar, and in edit mode Edit and Done in its place, all at an iPhone's 402pt width */}
        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
          <span className={styles.pill} data-side="left" data-inspect="jiggle-mode-controls">
            Edit
          </span>
          <span
            className={styles.pill}
            data-side="right"
            data-pressed={phase === 'done' || undefined}
            data-inspect="jiggle-mode-controls"
          >
            Done
          </span>
        </div>

        <div className={styles.home} data-inspect="jiggle-mode">
          {PAGE.map((id, index) => {
            const slot = order.indexOf(id);
            // Held under the finger from the moment edit mode starts until it's let go
            const held = id === DRAGGED && (phase === 'lift' || phase === 'drag');
            return (
              <span
                key={id}
                className={styles.app}
                data-held={held || undefined}
                data-pressed={(id === DRAGGED && phase === 'press') || undefined}
                data-inspect={held ? 'jiggle-mode-dragged' : 'jiggle-mode-icon'}
                style={
                  {
                    '--col': slot % 4,
                    '--row': Math.floor(slot / 4),
                    '--beat': index,
                    '--turn': index % 2 ? 'reverse' : 'normal',
                  } as CSSProperties
                }
              >
                <span className={styles.jiggle}>
                  <AppIcon id={id} />
                  <span className={styles.badge} data-inspect="jiggle-mode-badge">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={MINUS} />
                    </svg>
                  </span>
                  <span className={styles.label}>{NAMES[id]}</span>
                </span>
              </span>
            );
          })}

          {/* Search under the apps; in edit mode, the page dots, where a tap edits the pages */}
          <span className={styles.search} data-inspect={editing ? 'jiggle-mode-pages' : undefined}>
            <span className={styles.searchLabel}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={MAGNIFIER} />
              </svg>
              Search
            </span>
            <span className={styles.dots}>
              <span />
              <span />
            </span>
          </span>

          <span className={styles.dock} />
          {DOCK.map((id, index) => (
            <span
              key={id}
              className={styles.app}
              data-dock
              data-inspect="jiggle-mode-icon"
              style={
                {
                  '--col': index,
                  '--beat': PAGE.length + index,
                  '--turn': index % 2 ? 'normal' : 'reverse',
                } as CSSProperties
              }
            >
              <span className={styles.jiggle}>
                <AppIcon id={id} />
                <span className={styles.badge} data-inspect="jiggle-mode-badge">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={MINUS} />
                  </svg>
                </span>
              </span>
            </span>
          ))}
        </div>

        <span className={styles.finger} />
        <span className={styles.homeIndicator} />
      </div>
    </div>
  );
}
