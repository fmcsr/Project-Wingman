import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import imani from '../photos/imani.webp';
import styles from './InlineEdit.module.css';

/** The project's two names: each loop renames it from one to the other. */
const NAMES = ['Onboarding revamp', 'Quick start flow'] as const;

/** The text cursor's shape: a vertical beam with curved serifs at both ends. */
const BEAM =
  'M2.5 1.75c1.8 0 2.9.55 3.5 1.6.6-1.05 1.7-1.6 3.5-1.6M2.5 20.25c1.8 0 2.9-.55 3.5-1.6.6 1.05 1.7 1.6 3.5 1.6M6 3.35v15.3';

/** Where the pointer is: off to the side, or over the project's name. */
type Spot = 'rest' | 'title';

/**
 * One beat of the loop: where the pointer is and whether it's pressing, whether the name is a field, how many letters
 * of the new name are typed (0: the old name, selected once it's a field), whether Enter is down or just let go,
 * whether the new name is saved and the Saved check shows, and how long the beat lasts.
 */
type Step = {
  pointer: Spot;
  editing: boolean;
  typed: number;
  press?: boolean;
  typing?: boolean;
  key?: 'down' | 'up';
  saved?: boolean;
  check?: boolean;
  ms: number;
};

/**
 * Renaming to `name`: the pointer comes to the old name, which takes a gray background and a pencil; a click turns it
 * into a field with the name selected. The new name replaces it a key at a time, Enter saves it: the field turns back
 * into text, a Saved check comes up beside it, and the breadcrumb takes the new name too. The pointer moves off and
 * the check fades.
 */
function rename(name: string): Step[] {
  return [
    { pointer: 'rest', editing: false, typed: 0, ms: 1000 },
    { pointer: 'title', editing: false, typed: 0, ms: 950 },
    { pointer: 'title', editing: false, typed: 0, press: true, ms: 120 },
    { pointer: 'title', editing: true, typed: 0, ms: 750 },
    // An uneven typing rhythm, 80 to 109 ms a key
    ...[...name].map((_, index) => ({
      pointer: 'title' as const,
      editing: true,
      typed: index + 1,
      typing: true,
      ms: 80 + ((index * 7) % 30),
    })),
    { pointer: 'title', editing: true, typed: name.length, ms: 550 },
    { pointer: 'title', editing: true, typed: name.length, key: 'down', ms: 160 },
    { pointer: 'title', editing: false, typed: name.length, key: 'up', saved: true, check: true, ms: 500 },
    { pointer: 'title', editing: false, typed: name.length, saved: true, check: true, ms: 1200 },
    { pointer: 'rest', editing: false, typed: name.length, saved: true, check: true, ms: 700 },
    { pointer: 'rest', editing: false, typed: name.length, saved: true, ms: 800 },
  ];
}

/** The loops take turns: one renames the project, the next one renames it back. */
const ROUNDS = [rename(NAMES[1]), rename(NAMES[0])];

/** Reduced motion: just renamed, the pointer still over the name, the Saved check beside it. */
const FINAL: Step = { pointer: 'title', editing: false, typed: NAMES[1].length, saved: true, check: true, ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [at, setAt] = useState({ index: 0, round: 0 });

  useEffect(() => {
    if (final || !playing) return;
    const steps = ROUNDS[at.round % 2];
    const id = window.setTimeout(
      () =>
        setAt(({ index, round }) =>
          index === steps.length - 1 ? { index: 0, round: round + 1 } : { index: index + 1, round },
        ),
      steps[at.index].ms,
    );
    return () => window.clearTimeout(id);
  }, [at, playing, final]);

  if (final) return { step: FINAL, from: NAMES[0], to: NAMES[1] };
  const even = at.round % 2 === 0;
  return { step: ROUNDS[at.round % 2][at.index], from: even ? NAMES[0] : NAMES[1], to: even ? NAMES[1] : NAMES[0] };
}

/**
 * Puts the drawn pointer over the name, a little past its middle, measured against the page so it lands right at any
 * tile width; off to the side when it rests. Measured again when the tile resizes, not while the name changes under
 * it. The transition switches on once the first place is set, so the pointer doesn't fly in from the corner on load.
 */
function usePointer(page: RefObject<HTMLDivElement | null>, spot: Spot) {
  useLayoutEffect(() => {
    const node = page.current;
    if (!node) return;
    const place = () => {
      const box = node.getBoundingClientRect();
      // In case the tile is drawn scaled: positions are set in the page's own pixels
      const scale = box.width / node.offsetWidth || 1;
      const target = spot === 'title' ? node.querySelector('[data-spot="title"]') : null;
      const rect = target?.getBoundingClientRect();
      const x = rect ? (rect.left - box.left + rect.width * 0.62) / scale : node.offsetWidth * 0.82;
      const y = rect ? (rect.top - box.top + rect.height / 2) / scale : node.offsetHeight - 30;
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

/**
 * Inline edit: a project's page in the issue tracker's idiom, its name plain text until it's clicked. Under the
 * pointer the name takes a gray background and a pencil; a click turns it into a field in the same place with the
 * name selected, Enter saves the new name (a Saved check comes up) and Esc would put the old one back. Each loop
 * renames the project, the next one renames it back.
 */
export function InlineEdit() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { step, from, to } = useLoop(playing, final);
  const page = useRef<HTMLDivElement>(null);
  usePointer(page, step.pointer);

  const saved = step.saved ? to : from;
  const hover = step.pointer === 'title' && !step.editing;

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-pointer={step.pointer}
      data-hover={hover || undefined}
      data-editing={step.editing || undefined}
      data-press={step.press || undefined}
      data-typing={step.typing || undefined}
      data-key={step.key}
      data-check={step.check || undefined}
      data-paused={!playing || undefined}
      data-still={final || undefined}
    >
      <div ref={page} className={styles.page}>
        <header className={styles.bar}>
          <span className={styles.crumbs}>
            <span className={styles.crumb}>Projects</span>
            <svg className={styles.chevron} viewBox="0 0 16 16" aria-hidden="true">
              <path d="m6.5 4 4 4-4 4" />
            </svg>
            <span className={styles.current}>
              <ProjectGlyph className={styles.crumbGlyph} />
              {/* Keyed on the name, so a new one fades in */}
              <span key={saved} className={styles.crumbName}>
                {saved}
              </span>
            </span>
          </span>
          <span className={styles.barIcons}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m8 2.2 1.75 3.6 3.95.55-2.87 2.77.7 3.93L8 11.2l-3.53 1.85.7-3.93L2.3 6.35l3.95-.55z" />
            </svg>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 8h.01M8 8h.01M12.5 8h.01" />
            </svg>
          </span>
        </header>

        <div className={styles.content}>
          <span className={styles.icon}>
            <ProjectGlyph />
          </span>

          <div className={styles.titleRow}>
            <Title step={step} from={from} to={to} />
            <span className={styles.saved} data-inspect="inline-edit-saved">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m3.5 8.4 2.9 2.85L12.5 5" />
              </svg>
              Saved
            </span>
            <kbd className={styles.key} aria-hidden="true">
              Enter
              <svg viewBox="0 0 16 16">
                <path d="M12.5 4v3.5a2 2 0 0 1-2 2h-7m2.5-2.5L3.5 9.5 6 12" />
              </svg>
            </kbd>
          </div>

          <span className={styles.summary} data-inspect="inline-edit-placeholder">
            Add a short summary…
          </span>

          <div className={styles.properties}>
            <span className={styles.property}>
              <svg className={styles.status} viewBox="0 0 14 14" aria-hidden="true">
                <circle cx="7" cy="7" r="5.75" />
                <path d="M7 3.25a3.75 3.75 0 0 1 0 7.5z" />
              </svg>
              In progress
            </span>
            <span className={styles.property}>
              <svg className={styles.priority} viewBox="0 0 14 14" aria-hidden="true">
                <rect x="1.5" y="8" width="2.5" height="4.5" rx="0.75" />
                <rect x="5.75" y="5" width="2.5" height="7.5" rx="0.75" />
                <rect x="10" y="2" width="2.5" height="10.5" rx="0.75" />
              </svg>
              High
            </span>
            <span className={styles.property}>
              <img className={styles.avatar} src={imani} alt="" width={16} height={16} />
              <span>
                Imani<span className={styles.last}> Okafor</span>
              </span>
            </span>
            <span className={`${styles.property} ${styles.date}`}>
              <svg className={styles.calendar} viewBox="0 0 14 14" aria-hidden="true">
                <rect x="1.75" y="2.75" width="10.5" height="9.5" rx="2" />
                <path d="M1.75 5.75h10.5M4.75 1.5v2.5M9.25 1.5v2.5" />
              </svg>
              Dec 12
            </span>
          </div>
        </div>

        <span className={styles.pointer} data-text={step.pointer === 'title' || undefined}>
          <svg className={styles.arrow} viewBox="0 0 14 20">
            <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
          </svg>
          {/* The text cursor, drawn twice: a white halo under the dark beam, as on screen */}
          <svg className={styles.beam} viewBox="0 0 12 22">
            <path className={styles.halo} d={BEAM} />
            <path d={BEAM} />
          </svg>
        </span>
      </div>
    </div>
  );
}

/**
 * The name itself, the element: text with a pencil that shows under the pointer, or, once clicked, a field in the
 * same place: the old name selected, then the new one typed with the caret after it.
 */
function Title({ step, from, to }: { step: Step; from: string; to: string }) {
  let text = step.saved ? to : from;
  if (step.editing && step.typed > 0) text = to.slice(0, step.typed);
  const selected = step.editing && step.typed === 0;

  return (
    <span className={styles.title} data-inspect="inline-edit">
      <span className={styles.text} data-spot="title">
        {selected ? <span className={styles.selection}>{text}</span> : text}
        {step.editing && !selected && <span className={styles.caret} />}
      </span>
      <svg className={styles.pencil} viewBox="0 0 16 16" aria-hidden="true" data-inspect="inline-edit-pencil">
        <path d="M10.6 2.9a1.6 1.6 0 0 1 2.3 2.3l-7.6 7.6-3 .7.7-3zM9.4 4.1l2.3 2.3" />
      </svg>
    </span>
  );
}

/** The project's icon: a small stack of layers. */
function ProjectGlyph({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 2 14 5.2 8 8.4 2 5.2zM2 8.2l6 3.2 6-3.2M2 11l6 3.2 6-3.2" />
    </svg>
  );
}
