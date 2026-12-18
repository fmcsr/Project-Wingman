import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import hills from '../photos/hills.webp';
import styles from './Tooltip.module.css';

/** Line icons on a 24px grid with a 1px stroke, as Forma's toolbar draws them; color comes from the stylesheet. */
const ICONS = {
  move: 'M7.5 5.5l3.6 12.3 2-5 5-2z',
  frame: 'M9.5 5.5v13M14.5 5.5v13M5.5 9.5h13M5.5 14.5h13',
  shape: 'M6.5 6.5h11v11h-11z',
  pen: 'M12 18.5l-4.5-6.25L9.5 7h5l2 5.25zM12 18.5v-5M12 13.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM9.5 4.5h5',
  text: 'M6.5 7.5v-2h11v2M12 5.5v13M10 18.5h4',
  comment: 'M12 18.5a6.5 6.5 0 1 0-5.66-3.3L5.5 18.5l3.36-.8A6.47 6.47 0 0 0 12 18.5z',
  actions: 'M6.5 6.5h4v4h-4zM13.5 6.5h4v4h-4zM6.5 13.5h4v4h-4zM15.5 13v5M13 15.5h5',
  groupChevron: 'M8 10l4 4 4-4',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

type ToolId = 'move' | 'frame' | 'shape' | 'pen' | 'text' | 'comment' | 'actions';

/**
 * The toolbar's tools, as in Forma: each with its name and the keys that pick it. The first four are groups (their
 * arrow opens related tools; the shape tool is on Rectangle); Actions shows only where the toolbar has room for it.
 */
const TOOLS: { id: ToolId; name: string; keys: string[]; group?: boolean; roomy?: boolean }[] = [
  { id: 'move', name: 'Move', keys: ['V'], group: true },
  { id: 'frame', name: 'Frame', keys: ['F'], group: true },
  { id: 'shape', name: 'Rectangle', keys: ['R'], group: true },
  { id: 'pen', name: 'Pen', keys: ['P'], group: true },
  { id: 'text', name: 'Text', keys: ['T'] },
  { id: 'comment', name: 'Comment', keys: ['C'] },
  { id: 'actions', name: 'Actions', keys: ['⌘', 'K'], roomy: true },
];

/** Where the pointer is: resting on the canvas, on one of the tools it visits, or back up on the canvas. */
type Spot = 'canvas' | 'shape' | 'pen' | 'text' | 'away';

/**
 * One beat of the loop: where the pointer is headed, the tool under it (which shows its hover fill), the tool whose
 * tooltip shows, whether that tooltip took over from another without the delay (`warm`), and how long the beat lasts.
 */
type Step = { at: Spot; hover?: ToolId; tip?: ToolId; warm?: boolean; ms: number };

/**
 * The pointer comes down from the canvas onto Rectangle and rests: the button fills at once, and after the delay its
 * tooltip fades in above it. It moves on to Pen, then Text, and each one's tooltip is there the moment the pointer
 * crosses into it, with no delay, since a tooltip was already showing. It leaves for the canvas and the tooltip goes.
 */
const STEPS: Step[] = [
  { at: 'canvas', ms: 1200 },
  { at: 'shape', ms: 420 },
  { at: 'shape', hover: 'shape', ms: 600 },
  { at: 'shape', hover: 'shape', tip: 'shape', ms: 1500 },
  // Halfway to the next button, the pointer crosses into it: that's when its tooltip takes over
  { at: 'pen', hover: 'shape', tip: 'shape', ms: 140 },
  { at: 'pen', hover: 'pen', tip: 'pen', warm: true, ms: 1150 },
  { at: 'text', hover: 'pen', tip: 'pen', warm: true, ms: 140 },
  { at: 'text', hover: 'text', tip: 'text', warm: true, ms: 1400 },
  { at: 'away', hover: 'text', tip: 'text', warm: true, ms: 100 },
  { at: 'away', ms: 1600 },
];

/** Reduced motion: the pointer resting on Rectangle, its tooltip showing. */
const FINAL = STEPS[3];

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

type Box = { x: number; y: number; width: number; height: number };

/**
 * Where the pointer's stops are: the box of each tool (marked `data-spot`), measured again whenever the tile changes
 * size, and the tile's own size for the spots on the canvas. Offsets leave transforms out, so the toolbar is centered
 * with margins rather than a translate.
 */
function useSpots(scene: RefObject<HTMLDivElement | null>) {
  const [spots, setSpots] = useState<{ width: number; height: number; boxes: Partial<Record<ToolId, Box>> }>();

  useLayoutEffect(() => {
    const node = scene.current;
    if (!node) return;
    const measure = () => {
      const boxes: Partial<Record<ToolId, Box>> = {};
      for (const element of node.querySelectorAll<HTMLElement>('[data-spot]')) {
        let x = 0;
        let y = 0;
        for (let part: HTMLElement | null = element; part && part !== node; part = part.offsetParent as HTMLElement) {
          x += part.offsetLeft;
          y += part.offsetTop;
        }
        boxes[element.dataset.spot as ToolId] = { x, y, width: element.offsetWidth, height: element.offsetHeight };
      }
      setSpots({ width: node.clientWidth, height: node.clientHeight, boxes });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [scene]);

  return spots;
}

/** Where the pointer's tip goes: a little below and right of a tool's middle, so the icon stays in view. */
function pointerAt(spot: Spot, spots: NonNullable<ReturnType<typeof useSpots>>) {
  if (spot === 'canvas') return { x: spots.width * 0.6, y: spots.height * 0.3 };
  if (spot === 'away') return { x: spots.width * 0.68, y: spots.height * 0.42 };
  const box = spots.boxes[spot];
  if (!box) return { x: spots.width / 2, y: spots.height / 2 };
  return { x: box.x + box.width * 0.6, y: box.y + box.height * 0.62 };
}

/**
 * Tooltip: a design file in Forma, the library's design tool, with its toolbar floating at the bottom of the canvas.
 * Resting the pointer on a tool shows a small dark label above it after a short delay: the tool's name and the key
 * that picks it. The loop: the pointer rests on Rectangle until its tooltip fades in, then moves along to Pen and
 * Text, whose tooltips show at once, and leaves for the canvas.
 */
export function Tooltip() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const scene = useRef<HTMLDivElement>(null);
  const spots = useSpots(scene);
  const pointer = spots && pointerAt(step.at, spots);
  // To and from the toolbar the pointer travels farther than from one tool to the next, so it takes longer
  const far = step.at === 'canvas' || step.at === 'away' || !step.tip;

  return (
    <div ref={ref} className={styles.tile} data-warm={step.warm || undefined} data-far={far || undefined}>
      <div ref={scene} className={styles.scene}>
        {/* The file on the canvas: two screens of an app being designed, the same in both themes like any content */}
        <div className={styles.canvas}>
          <section className={styles.frame}>
            <span className={styles.frameLabel}>Welcome</span>
            <div className={styles.screen}>
              <img className={styles.photo} src={hills} alt="" />
              <span className={styles.heading}>Find your next trail</span>
              <span className={styles.line}>Routes picked for the weekend</span>
              <span className={styles.button}>Get started</span>
            </div>
          </section>
          <section className={styles.frame}>
            <span className={styles.frameLabel}>Sign in</span>
            <div className={styles.screen}>
              <span className={styles.heading}>Welcome back</span>
              <span className={styles.field}>Email</span>
              <span className={styles.field}>Password</span>
              <span className={styles.button}>Sign in</span>
            </div>
          </section>
          <section className={`${styles.frame} ${styles.roomyFrame}`}>
            <span className={styles.frameLabel}>Saved</span>
            <div className={styles.screen}>
              <span className={styles.heading}>Saved routes</span>
              <span className={styles.card} />
              <span className={styles.card} />
            </div>
          </section>
        </div>

        <div className={styles.toolbar} role="toolbar" aria-label="Tools" data-inspect="tooltip-toolbar">
          {TOOLS.map((tool) => (
            <span key={tool.id} className={styles.slot} data-roomy={tool.roomy || undefined}>
              <span
                className={styles.tool}
                role="button"
                aria-label={tool.name}
                aria-pressed={tool.id === 'move'}
                aria-keyshortcuts={tool.keys.join('+')}
                data-spot={tool.id}
                data-hovered={step.hover === tool.id || undefined}
                data-inspect="tooltip-trigger"
              >
                <Icon d={ICONS[tool.id]} />
              </span>
              {tool.group && <Icon d={ICONS.groupChevron} className={styles.chevron} />}
              <span
                className={styles.tooltip}
                role="tooltip"
                data-shown={step.tip === tool.id || undefined}
                data-inspect="tooltip"
              >
                {tool.name}
                <span className={styles.keys} data-inspect="tooltip-shortcut">
                  {tool.keys.map((key) => (
                    <kbd key={key} className={styles.key}>
                      {key}
                    </kbd>
                  ))}
                </span>
              </span>
            </span>
          ))}
        </div>

        {pointer && (
          <svg
            className={styles.pointer}
            viewBox="0 0 14 20"
            style={{ translate: `${pointer.x - 1}px ${pointer.y - 1}px` }}
            aria-hidden="true"
          >
            <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
          </svg>
        )}
      </div>
    </div>
  );
}
