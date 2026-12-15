import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './Modal.module.css';
import clara from '../photos/clara.webp';
import erik from '../photos/erik.webp';
import imani from '../photos/imani.webp';
import kofi from '../photos/kofi.webp';
import maya from '../photos/maya.webp';
import noah from '../photos/noah.webp';
import rosa from '../photos/rosa.webp';
import sofia from '../photos/sofia.webp';

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  inbox:
    'M3.5 13.5l2.4-7.1A2 2 0 0 1 7.8 5h8.4a2 2 0 0 1 1.9 1.4l2.4 7.1M3.5 13.5V18a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5v-4.5M3.5 13.5h4.3l1.4 2.5h5.6l1.4-2.5h4.3',
  myIssues: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.6 18.2a6 6 0 0 1 10.8 0',
  projects: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  views: 'M12 3.5l8.5 4.5-8.5 4.5L3.5 8zM3.5 12.5l8.5 4.5 8.5-4.5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  compose: 'M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M17.5 3.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z',
  chevron: 'M7 10l5 5 5-5',
  chevronRight: 'M9 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  expand: 'M14 4h6v6M20 4l-6.5 6.5M10 20H4v-6M4 20l6.5-6.5',
  lead: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0',
  calendar: 'M5 5.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1zM4 10h16M8.5 3.5v4M15.5 3.5v4',
  label:
    'M12.6 3.6A2 2 0 0 0 11.2 3H5a2 2 0 0 0-2 2v6.2a2 2 0 0 0 .6 1.4l7.8 7.8a2.4 2.4 0 0 0 3.4 0l5.4-5.4a2.4 2.4 0 0 0 0-3.4zM8 8.5h.01',
  filter: 'M4 7h16M7 12h10M10 17h4',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path d={d} />
    </svg>
  );
}

/** A project's state, as the list's Health column shows it. */
type Health = 'on' | 'risk' | 'off';

const HEALTH: Record<Health, string> = { on: 'On track', risk: 'At risk', off: 'Off track' };

type Project = {
  name: string;
  hue: string;
  health: Health;
  lead: string;
  photo: string;
  target: string;
  progress: number;
};

/** The team's projects. "Today" in this picture is Wednesday, November 18. */
const PROJECTS: Project[] = [
  { name: 'Checkout redesign', hue: '#e5484d', health: 'on', lead: 'Rosa', photo: rosa, target: 'Dec 12', progress: 72 },
  { name: 'Mobile onboarding', hue: '#3e8ef7', health: 'risk', lead: 'Kofi', photo: kofi, target: 'Jan 8', progress: 45 },
  { name: 'Billing v2', hue: '#30a46c', health: 'on', lead: 'Imani', photo: imani, target: 'Feb 2', progress: 30 },
  { name: 'Faster search', hue: '#f76b15', health: 'off', lead: 'Noah', photo: noah, target: 'Dec 20', progress: 58 },
  { name: 'Help center', hue: '#8e4ec6', health: 'on', lead: 'Clara', photo: clara, target: 'Jan 15', progress: 12 },
  { name: 'Team invites', hue: '#12a594', health: 'on', lead: 'Erik', photo: erik, target: 'Dec 4', progress: 88 },
  { name: 'Dark mode', hue: '#d6409f', health: 'risk', lead: 'Maya', photo: maya, target: 'Feb 20', progress: 8 },
  { name: 'Data export', hue: '#ab6400', health: 'on', lead: 'Sofia', photo: sofia, target: 'Nov 28', progress: 96 },
  { name: 'Status page', hue: '#0090ff', health: 'on', lead: 'Kofi', photo: kofi, target: 'Jan 22', progress: 20 },
  { name: 'Audit log', hue: '#7d66d9', health: 'risk', lead: 'Imani', photo: imani, target: 'Mar 3', progress: 5 },
];

/** The name the loop types into the dialog; the project it creates lands at the top of the list. */
const NAME = 'Referral program';

/** Where the pointer is: resting on the list, on the New project button, or on the dialog's Create project button. */
type Spot = 'rest' | 'trigger' | 'create';

/**
 * One beat of the loop: where the pointer is, whether the dialog is open, how many letters of the name are typed,
 * whether the pointer is pressing, whether the new project is in the list, and how long the beat lasts. `typing`
 * keeps the caret solid.
 */
type Step = {
  at: Spot;
  open: boolean;
  typed: number;
  press?: boolean;
  typing?: boolean;
  created?: boolean;
  ms: number;
};

/**
 * The pointer goes to New project and clicks: the scrim dims the app and the dialog scales in, its name field ready
 * for typing. "Referral program" types out, and Create project, faded while the name was empty, lights up. The pointer
 * clicks it, the dialog closes, and the new project arrives at the top of the list with a brief tint.
 */
const STEPS: Step[] = [
  { at: 'rest', open: false, typed: 0, ms: 1200 },
  { at: 'trigger', open: false, typed: 0, ms: 750 },
  { at: 'trigger', open: false, typed: 0, press: true, ms: 140 },
  { at: 'trigger', open: true, typed: 0, ms: 800 },
  ...[...NAME].map((_, index) => ({ at: 'trigger' as const, open: true, typed: index + 1, typing: true, ms: 85 })),
  { at: 'trigger', open: true, typed: NAME.length, ms: 600 },
  { at: 'create', open: true, typed: NAME.length, ms: 850 },
  { at: 'create', open: true, typed: NAME.length, press: true, ms: 140 },
  { at: 'create', open: false, typed: NAME.length, created: true, ms: 1300 },
  { at: 'rest', open: false, typed: NAME.length, created: true, ms: 1700 },
];

/** Reduced motion: the dialog open with the name typed, the pointer on Create project. */
const FINAL = STEPS.findIndex((step) => step.at === 'create' && step.open && !step.press);

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return STEPS[final ? FINAL : index];
}

type Box = { x: number; y: number; width: number; height: number };

/**
 * Where the pointer's stops are: the box of each element marked `data-spot`, measured again whenever the tile changes
 * size, and the tile's own size for the resting spot. Offsets leave transforms out, so the dialog, scaled down while
 * it's closed, measures where it will be once it's open.
 */
function useSpots(scene: RefObject<HTMLDivElement | null>) {
  const [spots, setSpots] = useState<{ width: number; height: number; boxes: Partial<Record<Spot, Box>> }>();

  useLayoutEffect(() => {
    const node = scene.current;
    if (!node) return;
    const measure = () => {
      const boxes: Partial<Record<Spot, Box>> = {};
      for (const element of node.querySelectorAll<HTMLElement>('[data-spot]')) {
        let x = 0;
        let y = 0;
        for (let part: HTMLElement | null = element; part && part !== node; part = part.offsetParent as HTMLElement) {
          x += part.offsetLeft;
          y += part.offsetTop;
        }
        boxes[element.dataset.spot as Spot] = { x, y, width: element.offsetWidth, height: element.offsetHeight };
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

/**
 * Where the pointer's tip goes: on a button, near its lower right corner, so the arrow hangs below the label rather
 * than over it; at rest, down on the list.
 */
function pointerAt(spot: Spot, spots: NonNullable<ReturnType<typeof useSpots>>) {
  const box = spot === 'rest' ? undefined : spots.boxes[spot];
  if (!box) return { x: spots.width * 0.58, y: spots.height * 0.74 };
  return { x: box.x + box.width - 22, y: box.y + box.height - 10 };
}

/** A small ring that fills with the project's progress, as the list's Progress column draws it. */
function ProgressRing({ value }: { value: number }) {
  const length = 2 * Math.PI * 5;
  return (
    <svg className={styles.ring} viewBox="0 0 14 14" aria-hidden="true">
      <circle className={styles.ringTrack} cx="7" cy="7" r="5" />
      <circle
        className={styles.ringFill}
        cx="7"
        cy="7"
        r="5"
        strokeDasharray={`${(value / 100) * length} ${length}`}
      />
    </svg>
  );
}

/** A project's row: its icon and name, health, lead, target date and progress. */
function Row({ project }: { project: Project }) {
  return (
    <>
      <span className={styles.name}>
        <svg className={styles.projectIcon} viewBox="0 0 16 16" style={{ color: project.hue }} aria-hidden="true">
          <path d="M8 1.5l5.5 3.1v6.8L8 14.5l-5.5-3.1V4.6z" />
        </svg>
        <span className={styles.nameText}>{project.name}</span>
      </span>
      <span className={styles.health} data-health={project.health}>
        <span className={styles.healthDot} />
        {HEALTH[project.health]}
      </span>
      <span className={styles.lead}>
        <img className={styles.avatar} src={project.photo} alt="" width={18} height={18} />
      </span>
      <span className={styles.target}>{project.target}</span>
      <span className={styles.progress}>
        <ProgressRing value={project.progress} />
        {project.progress}%
      </span>
    </>
  );
}

/** The project tracker behind the dialog: the workspace's sidebar on wider tiles, and the team's projects. */
function TrackerApp({ created }: { created: boolean }) {
  return (
    <div className={styles.app}>
      <aside className={styles.sidebar}>
        <span className={styles.workspace}>
          <span className={styles.workspaceLogo}>H</span>
          Halyard
          <Icon d={ICONS.chevron} className={`${styles.icon} ${styles.small}`} />
          <span className={styles.workspaceTools}>
            <Icon d={ICONS.search} />
            <Icon d={ICONS.compose} />
          </span>
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.inbox} />
          Inbox
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.myIssues} />
          My issues
        </span>
        <span className={styles.navLabel}>Workspace</span>
        <span className={styles.navItem} aria-current="page">
          <Icon d={ICONS.projects} />
          Projects
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.views} />
          Views
        </span>
        <span className={styles.navLabel}>Your teams</span>
        <span className={styles.navItem}>
          <span className={styles.teamIcon}>P</span>
          Product
          <Icon d={ICONS.chevronRight} className={`${styles.icon} ${styles.small}`} />
        </span>
        <span className={styles.navItem}>
          <span className={`${styles.teamIcon} ${styles.teamOther}`}>G</span>
          Growth
          <Icon d={ICONS.chevronRight} className={`${styles.icon} ${styles.small}`} />
        </span>
      </aside>

      <div className={styles.main}>
        <header className={styles.header}>
          <span className={styles.pageTitle}>Projects</span>
          <span className={styles.tabs}>
            <span className={styles.tabActive}>All projects</span>
            <span className={styles.tab}>Active</span>
          </span>
          <span className={styles.headerTools}>
            <Icon d={ICONS.filter} />
          </span>
          <span className={styles.trigger} data-spot="trigger" data-inspect="modal-trigger">
            <Icon d={ICONS.plus} className={`${styles.icon} ${styles.small}`} />
            New project
          </span>
        </header>

        <div className={styles.table}>
          <div className={`${styles.row} ${styles.head}`}>
            <span className={styles.name}>Name</span>
            <span className={styles.health}>Health</span>
            <span className={styles.lead}>Lead</span>
            <span className={styles.target}>Target date</span>
            <span className={styles.progress}>Progress</span>
          </div>
          {/* The project the dialog creates: in place all along, opened up once it exists */}
          <div className={`${styles.row} ${styles.newRow}`} data-created={created || undefined}>
            <span className={styles.name}>
              <svg className={styles.projectIcon} viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 1.5l5.5 3.1v6.8L8 14.5l-5.5-3.1V4.6z" />
              </svg>
              <span className={styles.nameText}>{NAME}</span>
            </span>
            <span className={styles.health}>
              <span className={styles.healthDot} />
              No updates
            </span>
            <span className={styles.lead}>
              <span className={`${styles.avatar} ${styles.noLead}`} />
            </span>
            <span className={styles.target}>—</span>
            <span className={styles.progress}>
              <ProgressRing value={0} />
              0%
            </span>
          </div>
          {PROJECTS.map((project) => (
            <div key={project.name} className={styles.row}>
              <Row project={project} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Modal: a project tracker's New project dialog, in the style of the issue trackers it's modeled on. The app behind
 * lists the team's projects; over it, a scrim and a centered dialog: its title and a close button along the top, a
 * name field, a summary, property chips and a description, then Cancel and Create project. The loop: the pointer
 * clicks New project, the dialog scales in, a name types out, Create project is clicked and the dialog closes onto the
 * new project in the list.
 */
export function Modal() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const scene = useRef<HTMLDivElement>(null);
  const spots = useSpots(scene);
  const typed = NAME.slice(0, step.typed);
  const pointer = spots && pointerAt(step.at, spots);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-at={step.at}
      data-open={step.open || undefined}
      data-press={step.press || undefined}
      data-typing={step.typing || undefined}
      data-paused={!playing || undefined}
      data-still={final || undefined}
    >
      <div ref={scene} className={styles.scene}>
        <TrackerApp created={Boolean(step.created)} />

        <div className={styles.scrim} data-inspect="modal-scrim" />

        <div className={styles.layer}>
          <div className={styles.dialog} role="dialog" aria-label="New project" data-inspect="modal">
            <div className={styles.dialogHeader}>
              <span className={styles.teamChip}>
                <span className={styles.teamIcon}>P</span>
                Product
              </span>
              <Icon d={ICONS.chevronRight} className={styles.crumbChevron} />
              <span className={styles.title} data-inspect="modal-title">
                New project
              </span>
              <span className={styles.headerButton}>
                <Icon d={ICONS.expand} />
              </span>
              <span className={styles.headerButton} data-inspect="modal-close">
                <Icon d={ICONS.close} />
              </span>
            </div>

            <div className={styles.field} data-inspect="modal-field">
              {typed}
              <span className={styles.caret} />
              {typed === '' && <span className={styles.placeholder}>Project name</span>}
            </div>
            <span className={styles.summary}>Add a short summary…</span>

            <div className={styles.chips}>
              <span className={styles.chip}>
                <svg className={styles.backlog} viewBox="0 0 14 14" aria-hidden="true">
                  <circle cx="7" cy="7" r="5.5" />
                </svg>
                Backlog
              </span>
              <span className={styles.chip}>
                <Icon d={ICONS.lead} />
                Lead
              </span>
              <span className={`${styles.chip} ${styles.dateChip}`}>
                <Icon d={ICONS.calendar} />
                Target date
              </span>
              <span className={`${styles.chip} ${styles.extraChip}`}>
                <Icon d={ICONS.label} />
                Labels
              </span>
            </div>

            <span className={styles.description}>Write a description, a project brief, or collect ideas…</span>

            <div className={styles.actions} data-inspect="modal-actions">
              <span className={styles.button}>Cancel</span>
              <span
                className={`${styles.button} ${styles.primary}`}
                data-spot="create"
                data-disabled={typed === '' || undefined}
              >
                Create project
              </span>
            </div>
          </div>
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
