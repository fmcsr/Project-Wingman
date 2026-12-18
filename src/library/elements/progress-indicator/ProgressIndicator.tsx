import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import beach from '../photos/beach.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import trail from '../photos/trail.webp';
import styles from './ProgressIndicator.module.css';

/** The photos going up, with their sizes in megabytes. */
const PHOTOS = [
  { name: 'Low tide.jpg', photo: beach, mb: 2.4 },
  { name: 'Lake lodge.jpg', photo: lakeLodge, mb: 3.1 },
  { name: 'Morning trail.jpg', photo: trail, mb: 1.8 },
];

const TOTAL_MB = PHOTOS.reduce((sum, photo) => sum + photo.mb, 0);

/** A photo's upload: waiting its turn, sent up to a percentage, or done. */
type Upload = 'wait' | number | 'done';

/**
 * One moment of the loop: the three uploads and how long the moment lasts. The rings and the bar move to the new
 * values over that time, at a steady pace, so they fill smoothly between the uploads' updates. `dip` fades the list
 * out to start over.
 */
type Frame = { uploads: [Upload, Upload, Upload]; dip?: boolean; ms: number };

/**
 * The photos go up one at a time. While one fills its ring, in uneven steps as uploads do, the others wait with a
 * spinner; when it's done its ring turns into a check and the next one starts. The bar at the top fills with every
 * megabyte sent, so the bigger photo takes it further. When the last one is done, the list starts over.
 */
const SCRIPT: Frame[] = [
  { uploads: ['wait', 'wait', 'wait'], ms: 1000 },
  { uploads: [18, 'wait', 'wait'], ms: 600 },
  { uploads: [41, 'wait', 'wait'], ms: 600 },
  { uploads: [66, 'wait', 'wait'], ms: 500 },
  { uploads: [88, 'wait', 'wait'], ms: 500 },
  { uploads: [100, 'wait', 'wait'], ms: 300 },
  { uploads: ['done', 24, 'wait'], ms: 700 },
  { uploads: ['done', 45, 'wait'], ms: 500 },
  { uploads: ['done', 60, 'wait'], ms: 600 },
  { uploads: ['done', 81, 'wait'], ms: 500 },
  { uploads: ['done', 100, 'wait'], ms: 300 },
  { uploads: ['done', 'done', 35], ms: 600 },
  { uploads: ['done', 'done', 72], ms: 500 },
  { uploads: ['done', 'done', 100], ms: 300 },
  { uploads: ['done', 'done', 'done'], ms: 1800 },
  { uploads: ['done', 'done', 'done'], dip: true, ms: 300 },
  { uploads: ['wait', 'wait', 'wait'], dip: true, ms: 100 },
];

/** The still picture: the first photo up, the second at 60%, the third waiting its turn. */
const FINAL: Frame = { uploads: ['done', 60, 'wait'], ms: 0 };

/** Steps through the script while `playing`; each frame lasts its own time, and a held frame starts over. */
function useScript(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % SCRIPT.length), SCRIPT[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : SCRIPT[index];
}

/** How much of a photo is sent, from 0 to 100. */
function percent(upload: Upload) {
  return upload === 'done' ? 100 : upload === 'wait' ? 0 : upload;
}

/**
 * How long a value takes to reach its new number: the frame's length while it fills, and no time at all when it
 * starts over at 0 (out of sight) or in the dip.
 */
function fill(value: number, frame: Frame) {
  return value > 0 && !frame.dip ? `${frame.ms}ms` : '0ms';
}

function megabytes(value: number) {
  return value.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

/**
 * Progress indicator: an upload list in Material 3's style. A bar at the top fills with every megabyte sent, under a
 * title and the percentage; each photo shows its own state at the end of its row: a spinner while it waits, a ring
 * that fills while it goes up, and a check when it's done.
 */
export function ProgressIndicator() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useScript(playing, final);
  const sent = frame.uploads.reduce<number>(
    (sum, upload, index) => sum + (percent(upload) / 100) * PHOTOS[index].mb,
    0,
  );
  const overall = Math.round((sent / TOTAL_MB) * 100);
  const finished = frame.uploads.every((upload) => upload === 'done');

  return (
    <div ref={ref} className={styles.tile} data-dip={frame.dip || undefined}>
      <div className={styles.panel}>
        <div className={styles.header} data-inspect="progress-indicator-label">
          <span className={styles.title}>{finished ? '3 photos uploaded' : 'Uploading 3 photos'}</span>
          <span className={styles.percent}>{overall}%</span>
        </div>

        <div
          className={styles.bar}
          role="progressbar"
          aria-label="Upload"
          aria-valuenow={overall}
          style={{ '--progress-indicator': overall, '--fill': fill(overall, frame) } as CSSProperties}
          data-inspect="progress-indicator"
        >
          <span className={styles.track} />
          <span className={styles.stop} />
          <span className={styles.active} />
        </div>

        <div className={styles.rows}>
          {PHOTOS.map((photo, index) => {
            const upload = frame.uploads[index];
            const value = percent(upload);
            const state = upload === 'done' || upload === 'wait' ? upload : 'load';
            return (
              <div key={photo.name} className={styles.row} data-state={state}>
                <img className={styles.thumb} src={photo.photo} alt="" />
                <span className={styles.text}>
                  <span className={styles.name}>{photo.name}</span>
                  <span className={styles.meta}>
                    {state === 'wait' && 'Waiting…'}
                    {state === 'load' && `${megabytes((value / 100) * photo.mb)} of ${megabytes(photo.mb)} MB`}
                    {state === 'done' && `${megabytes(photo.mb)} MB · Uploaded`}
                  </span>
                </span>
                <span className={styles.status}>
                  <svg
                    className={styles.spinner}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    data-inspect="progress-indicator-spinner"
                  >
                    <circle cx="12" cy="12" r="9.5" pathLength="100" />
                  </svg>
                  <svg
                    className={styles.ring}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    style={{ '--progress-indicator': value, '--fill': fill(value, frame) } as CSSProperties}
                    data-inspect="progress-indicator-ring"
                  >
                    <circle className={styles.ringTrack} cx="12" cy="12" r="9.5" pathLength="100" />
                    <circle className={styles.ringActive} cx="12" cy="12" r="9.5" pathLength="100" />
                  </svg>
                  <svg
                    className={styles.done}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    data-inspect="progress-indicator-done"
                  >
                    <circle cx="12" cy="12" r="11" />
                    <path d="m7.4 12.3 3.1 3.1 6.1-6.3" />
                  </svg>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
