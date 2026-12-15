import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import nico from '../photos/nico.webp';
import styles from './SpeedDial.module.css';

/**
 * What the finger and the menu are doing: resting on the file list; the finger on the button; the menu open; the
 * finger on Upload; the menu closed again, with the upload's note at the bottom.
 */
type Phase = 'rest' | 'press' | 'open' | 'tap' | 'done';

type Step = { phase: Phase; ms: number };

/**
 * The finger taps the + button: it turns into a round ×, the screen dims and the actions come up above it one after
 * another. The finger taps Upload: the menu folds away, the button turns back into +, and a note says the file is
 * uploading, with the button moved up out of its way.
 */
const STEPS: Step[] = [
  { phase: 'rest', ms: 1000 },
  { phase: 'press', ms: 280 },
  { phase: 'open', ms: 1700 },
  { phase: 'tap', ms: 380 },
  { phase: 'done', ms: 2800 },
  { phase: 'rest', ms: 900 },
];

/** The still picture: the menu open, the finger on Upload. */
const FINAL = 3;

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : index;
}

function Icon({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

/** The menu's actions, top to bottom: the one nearest the button comes in first. */
const ACTIONS = [
  {
    key: 'folder',
    label: 'Folder',
    icon: <path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.2l2 2H19A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5zM12 10.5v5M9.5 13h5" />,
  },
  {
    key: 'upload',
    label: 'Upload',
    icon: <path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9M5 19.5h14" />,
  },
  {
    key: 'scan',
    label: 'Scan',
    icon: <path d="M4 8.5V6a2 2 0 0 1 2-2h2.5M15.5 4H18a2 2 0 0 1 2 2v2.5M20 15.5V18a2 2 0 0 1-2 2h-2.5M8.5 20H6a2 2 0 0 1-2-2v-2.5M4 12h16" />,
  },
  {
    key: 'document',
    label: 'Document',
    icon: <path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5zM13.5 3.5v5h5M9 13h6M9 16.5h6" />,
  },
] as const;

/** The file list behind the menu, with each file's kind for its icon. */
const FILES = [
  { name: 'Kitchen remodel', detail: 'In My Attic', kind: 'folder' },
  { name: 'Budget 2026', detail: 'You edited · Mar 3', kind: 'sheet' },
  { name: 'Moodboard.png', detail: 'You opened · Feb 27', kind: 'image' },
  { name: 'Move-in checklist', detail: 'Shared with you · Feb 20', kind: 'doc' },
  { name: 'Insurance.pdf', detail: 'You uploaded · Feb 12', kind: 'pdf' },
  { name: 'Paint swatches.jpg', detail: 'You opened · Feb 9', kind: 'image' },
] as const;

const FILE_ICONS: Record<(typeof FILES)[number]['kind'], ReactNode> = {
  folder: <path className={styles.filled} d="M3 7A1.5 1.5 0 0 1 4.5 5.5h4.7l2 2h8.3A1.5 1.5 0 0 1 21 9v8.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />,
  sheet: <path d="M5.5 4.5h13a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1zM4.5 9.5h15M4.5 14.5h15M10 9.5v10" />,
  image: <path d="M5.5 4.5h13a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1zM4.5 16l4.5-4.5 4 4 2-2 4.5 4.5M15 9.5a1 1 0 1 0 0-.01" />,
  doc: <path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5zM13.5 3.5v5h5M9 13h6M9 16.5h4" />,
  pdf: <path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5zM13.5 3.5v5h5M9 16.5v-4h1.5a1.2 1.2 0 0 1 0 2.4H9" />,
};

/**
 * Speed dial: a floating action button that opens a short menu of related actions, in Material 3's style (its FAB
 * menu, as in a file storage app's + button). The + turns into a round ×, a scrim dims the screen and the actions
 * come up above the button as labeled pills, the nearest first. Tapping one runs it and closes the menu. The loop:
 * tap +, tap Upload, the file starts uploading. With reduced motion the menu stays open with the finger on Upload.
 */
export function SpeedDial() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const index = useSteps(playing, final);
  const { phase } = STEPS[index];

  return (
    <div ref={ref} className={styles.tile} data-phase={phase}>
      <div className={styles.screen}>
        <div className={styles.app}>
          <div className={styles.statusBar}>
            <span>9:41</span>
            <span className={styles.camera} />
            <span className={styles.indicators}>
              <Icon>
                <path className={styles.filled} d="M12 20.5 1.5 8.2a15.6 15.6 0 0 1 21 0z" />
              </Icon>
              <Icon>
                <path className={styles.filled} d="M2.5 20.5h18v-18z" />
              </Icon>
              <Icon>
                <path className={styles.filled} d="M9.5 2.5h5v2h2a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1h2z" />
              </Icon>
            </span>
          </div>

          <div className={styles.search}>
            <Icon className={styles.searchIcon}>
              <path d="M4 7h16M4 12h16M4 17h16" />
            </Icon>
            <span className={styles.placeholder}>Search in Attic</span>
            <img className={styles.avatar} src={nico} alt="" />
          </div>

          <div className={styles.section}>Suggested</div>
          <ul className={styles.files}>
            {FILES.map((file) => (
              <li key={file.name} className={styles.file}>
                <span className={styles.fileIcon}>
                  <Icon>{FILE_ICONS[file.kind]}</Icon>
                </span>
                <span className={styles.fileText}>
                  <span className={styles.fileName}>{file.name}</span>
                  <span className={styles.fileDetail}>{file.detail}</span>
                </span>
                <Icon className={styles.overflow}>
                  <path className={styles.filled} d="M12 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm0 7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm0 7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
                </Icon>
              </li>
            ))}
          </ul>

          <div className={styles.nav}>
            <span className={styles.navItem} data-active="">
              <span className={styles.indicator}>
                <Icon>
                  <path className={styles.filled} d="M4 10.2 12 3.8l8 6.4V19a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H5.5A1.5 1.5 0 0 1 4 19z" />
                </Icon>
              </span>
              Home
            </span>
            <span className={styles.navItem}>
              <span className={styles.indicator}>
                <Icon>
                  <path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z" />
                </Icon>
              </span>
              Starred
            </span>
            <span className={styles.navItem}>
              <span className={styles.indicator}>
                <Icon>
                  <path d="M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11zM3 19.5c.6-3.3 3-5.2 6-5.2s5.4 1.9 6 5.2M15.5 4.8a3.2 3.2 0 0 1 0 6.1M17.5 14.6c1.9.6 3.2 2.3 3.5 4.9" />
                </Icon>
              </span>
              Shared
            </span>
            <span className={styles.navItem}>
              <span className={styles.indicator}>
                <Icon>
                  <path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.2l2 2H19A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z" />
                </Icon>
              </span>
              Files
            </span>
          </div>

          <span className={styles.scrim} data-inspect="speed-dial-scrim" />

          {/* The upload's note; the button moves up out of its way */}
          <div className={styles.snackbar}>
            <span>Uploading 1 file</span>
            <span className={styles.snackAction}>Cancel</span>
          </div>

          <div className={styles.menu} data-inspect="speed-dial">
            {ACTIONS.map((action, i) => (
              <span
                key={action.key}
                className={styles.action}
                style={{ '--from-button': ACTIONS.length - 1 - i } as CSSProperties}
                data-tapped={action.key === 'upload' || undefined}
                data-inspect="speed-dial-action"
              >
                <Icon className={styles.actionIcon}>{action.icon}</Icon>
                {action.label}
                {action.key === 'upload' && <span className={styles.finger} data-for="upload" />}
              </span>
            ))}
            <span className={styles.button} data-inspect="speed-dial-button">
              <svg className={styles.toggle} viewBox="0 0 24 24" aria-hidden="true" data-inspect="speed-dial-icon">
                <path d="M12 5v14M5 12h14" />
              </svg>
              {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
              <span className={styles.finger} data-for="button" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
