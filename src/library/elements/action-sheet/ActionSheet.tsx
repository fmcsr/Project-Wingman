import { useEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import alley from '../photos/alley.webp';
import beach from '../photos/beach.webp';
import styles from './ActionSheet.module.css';

/** Stroke icons on a 24px grid, in the style of the system's toolbar symbols; color and width come from the stylesheet. */
const ICONS = {
  back: 'M14.5 4.5 7 12l7.5 7.5',
  share: 'M12 3.5v11M8 7.5l4-4 4 4M7.5 10.5H6.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6.5a2 2 0 0 0-2-2h-1',
  heart: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20z',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.6v.1',
  trash: 'M4 6.5h16M9.5 6.5V4.5h5v2M6 6.5l1 13.5h10l1-13.5M10 10.5v6M14 10.5v6',
};

function Icon({ d }: { d: string }) {
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Where a finger touches: the trash in the toolbar, or Delete Photo in the sheet. */
type Touch = 'trash' | 'delete';

/**
 * Which photo the viewer shows: the beach at sunset; the same photo shrinking away once deleted; the next one, slid
 * in from the right; and a dip to black before the loop starts over with the first photo back.
 */
type Photo = 'first' | 'leaving' | 'next' | 'dip';

/**
 * One beat of the loop: the photo, whether the sheet is open, where the finger is and whether it's down (it shows only
 * then, and moves only while it's lifted, so it never slides across the screen), and how long the beat lasts.
 */
type Step = { photo: Photo; open?: boolean; finger: Touch; down?: boolean; ms: number };

/**
 * A finger taps the trash: the screen dims and the sheet rises from the bottom. It rests long enough to read, then the
 * finger taps Delete Photo: the sheet slides away, the photo shrinks and fades, and the next one slides in. After a
 * while the viewer fades out and starts over.
 */
const STEPS: Step[] = [
  { photo: 'first', finger: 'trash', ms: 1300 },
  { photo: 'first', finger: 'trash', down: true, ms: 240 },
  { photo: 'first', finger: 'trash', open: true, ms: 1900 },
  { photo: 'first', finger: 'delete', down: true, open: true, ms: 280 },
  { photo: 'leaving', finger: 'delete', ms: 420 },
  { photo: 'next', finger: 'delete', ms: 2300 },
  { photo: 'dip', finger: 'delete', ms: 360 },
];

/** The still picture: the sheet open over the dimmed photo, before anything is chosen. */
const FINAL: Step = { photo: 'first', finger: 'delete', open: true, ms: 0 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing]);

  return final ? FINAL : STEPS[index];
}

/**
 * Action sheet: a photo viewer in the iOS Photos style on an iPhone screen (on a squarer picture, the lower part of a
 * phone). A tap on the trash dims the screen and raises the sheet: a gray message, Remove from Album, Delete Photo in
 * red, and Cancel apart on a button of its own. In the loop a finger taps Delete Photo, the sheet slides away, the
 * photo shrinks out of view and the next one slides in.
 */
export function ActionSheet() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);
  const deleted = step.photo === 'leaving' || step.photo === 'next';

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-photo={step.photo}
      data-open={step.open || undefined}
      data-finger={step.finger}
      data-down={step.down || undefined}
    >
      <div className={styles.screen}>
        <div className={styles.app}>
          <div className={styles.navBar}>
            <span className={styles.back}>
              <Icon d={ICONS.back} />
            </span>
            <span className={styles.title}>
              <span className={styles.date}>November 14</span>
              <span className={styles.time}>{deleted ? '6:38 PM' : '6:42 PM'}</span>
            </span>
            <span className={styles.edit}>Edit</span>
          </div>

          <div className={styles.viewer}>
            <img className={styles.photo} data-which="first" src={beach} alt="" />
            <img className={styles.photo} data-which="next" src={alley} alt="" />
          </div>

          <div className={styles.toolbar}>
            <span className={styles.tool}>
              <Icon d={ICONS.share} />
            </span>
            <span className={styles.tool}>
              <Icon d={ICONS.heart} />
            </span>
            <span className={styles.tool}>
              <Icon d={ICONS.info} />
            </span>
            <span className={styles.tool} data-pressed={(step.down && step.finger === 'trash') || undefined}>
              <Icon d={ICONS.trash} />
            </span>
          </div>
          <span className={styles.homeIndicator} />
        </div>

        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>

        {/* Dims everything behind the sheet; a tap on it would cancel, like the Cancel button */}
        <span className={styles.dim} data-inspect="action-sheet-dimming" />

        <div className={styles.sheet} role="dialog" aria-label="Delete photo" data-inspect="action-sheet">
          <div className={styles.group}>
            <span className={styles.message} data-inspect="action-sheet-message">
              This photo will be deleted from all your devices. It stays in Recently Deleted for 30 days.
            </span>
            <span className={styles.action} data-inspect="action-sheet-action">
              Remove from Album
            </span>
            <span
              className={styles.action}
              data-destructive=""
              data-pressed={(step.down && step.finger === 'delete') || undefined}
              data-inspect="action-sheet-destructive"
            >
              Delete Photo
            </span>
          </div>
          <span className={styles.cancel} data-inspect="action-sheet-cancel">
            Cancel
          </span>
        </div>

        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span className={styles.finger} />
      </div>
    </div>
  );
}
