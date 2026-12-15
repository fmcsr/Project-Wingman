import { useEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import aFrame from '../photos/a-frame.webp';
import elderwood from '../photos/elderwood.webp';
import fogbound from '../photos/fogbound.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import mileZero from '../photos/mile-zero.webp';
import pinecrest from '../photos/pinecrest.webp';
import timberline from '../photos/timberline.webp';
import trail from '../photos/trail.webp';
import wildwood from '../photos/wildwood.webp';
import styles from './Lightbox.module.css';

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  previous: 'M14.5 5.5 8 12l6.5 6.5',
  next: 'M9.5 5.5 16 12l-6.5 6.5',
  share: 'M12 3.5v11M8 7.5l4-4 4 4M7.5 10.5H6.5a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-6.5a2 2 0 0 0-2-2h-1',
  heart: 'M12 19.5s-7.5-4.4-7.5-10a4.2 4.2 0 0 1 7.5-2.6 4.2 4.2 0 0 1 7.5 2.6c0 5.6-7.5 10-7.5 10z',
  grid: 'M5 5h3v3H5zM10.5 5h3v3h-3zM16 5h3v3h-3zM5 10.5h3v3H5zM10.5 10.5h3v3h-3zM16 10.5h3v3h-3zM5 16h3v3H5zM10.5 16h3v3h-3zM16 16h3v3h-3z',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** The stay's nine photos, in the order of its tour; the first five fill the grid on the page. */
const PHOTOS = [
  { src: aFrame, caption: 'The cabin, at the edge of the pines' },
  { src: lakeLodge, caption: 'The lake, ten minutes down the path' },
  { src: fogbound, caption: 'Morning fog over the valley' },
  { src: pinecrest, caption: 'The forest from the ridge' },
  { src: elderwood, caption: 'The path behind the cabin' },
  { src: timberline, caption: 'Fog in the treetops after rain' },
  { src: trail, caption: 'The valley walk, two hours there and back' },
  { src: wildwood, caption: 'Dusk at the clearing' },
  { src: mileZero, caption: 'The road in, after dark' },
];

/** Where the pointer is: on the page, on the third photo, on the next arrow, or on Close. */
type Spot = 'away' | 'photo' | 'next' | 'close';

/**
 * One beat of the loop: whether the viewer is open, which photo it shows (1 to 9), whether this beat is the zoom in
 * or out (the photo flies between its place in the grid and the window), where the pointer is, whether it's
 * pressing, and how long the beat lasts.
 */
type Step = { open: boolean; current: number; zoom?: boolean; at: Spot; press?: boolean; ms: number };

/**
 * The pointer clicks the third photo, which grows from its place in the grid into the window. Next, twice: the
 * counter, the caption and the strip follow. Close: the fifth photo shrinks back into its place in the grid.
 */
const STEPS: Step[] = [
  { open: false, current: 3, at: 'away', ms: 1000 },
  { open: false, current: 3, at: 'photo', ms: 800 },
  { open: false, current: 3, at: 'photo', press: true, ms: 140 },
  { open: true, current: 3, zoom: true, at: 'photo', ms: 900 },
  { open: true, current: 3, at: 'next', ms: 900 },
  { open: true, current: 3, at: 'next', press: true, ms: 140 },
  { open: true, current: 4, at: 'next', ms: 900 },
  { open: true, current: 4, at: 'next', press: true, ms: 140 },
  { open: true, current: 5, at: 'next', ms: 1100 },
  { open: true, current: 5, at: 'close', ms: 800 },
  { open: true, current: 5, at: 'close', press: true, ms: 140 },
  { open: false, current: 5, zoom: true, at: 'close', ms: 900 },
  { open: false, current: 5, at: 'away', ms: 900 },
];

/** The still picture: the viewer open on the third photo, the pointer on the next arrow. */
const FINAL: Step = { open: true, current: 3, at: 'next', ms: 0 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/**
 * Lightbox: a stay's page with its photos in a grid, one big and four small. A click on a photo grows it from its
 * place into a viewer that fills the window over a dark backdrop, with Close, a counter, share and save, arrows on
 * either side, a caption and a strip of thumbnails. Closing shrinks the photo on screen back into its place.
 */
export function Lightbox() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);
  const { current } = step;
  const state = (index: number) => (index + 1 < current ? 'before' : index + 1 > current ? 'after' : 'current');

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-open={step.open || undefined}
      data-zoom={step.zoom || undefined}
      data-at={step.at}
      data-press={step.press || undefined}
    >
      <div className={styles.frame}>
        <div className={styles.page}>
          <span className={styles.title}>A-frame in the pines</span>
          <span className={styles.subtitle}>★ 4.92 · 128 reviews · Lindvik, Norway</span>
          <span className={styles.grid}>
            {PHOTOS.slice(0, 5).map((photo) => (
              <img key={photo.caption} className={styles.cell} src={photo.src} alt="" />
            ))}
          </span>
          <span className={styles.showAll}>
            <Icon d={ICONS.grid} className={styles.gridIcon} />
            Show all photos
          </span>
          <span className={styles.details}>
            <span className={styles.detailsTitle}>Entire cabin in Lindvik, Norway</span>
            <span className={styles.detailsMeta}>4 guests · 2 bedrooms · 3 beds · 1 bath</span>
          </span>
        </div>

        <div className={styles.viewer} role="dialog" aria-label="Photos" data-inspect="lightbox">
          <span className={styles.backdrop} />
          {PHOTOS.map((photo, index) => (
            <img
              key={photo.caption}
              className={styles.shot}
              src={photo.src}
              alt=""
              data-cell={index < 5 ? index + 1 : undefined}
              data-state={state(index)}
              data-inspect="lightbox-photo"
            />
          ))}
          <span className={styles.chrome}>
            <span className={styles.close} data-inspect="lightbox-close">
              <Icon d={ICONS.close} />
              Close
            </span>
            <span className={styles.counter} data-inspect="lightbox-counter">
              {current} / {PHOTOS.length}
            </span>
            <span className={styles.actions}>
              <Icon d={ICONS.share} />
              <Icon d={ICONS.heart} />
            </span>
            <span className={styles.arrow} data-side="previous" data-inspect="lightbox-arrow">
              <Icon d={ICONS.previous} />
            </span>
            <span
              className={styles.arrow}
              data-side="next"
              data-pressed={(step.press && step.at === 'next') || undefined}
              data-inspect="lightbox-arrow"
            >
              <Icon d={ICONS.next} />
            </span>
            <span className={styles.caption} data-inspect="lightbox-caption">
              {PHOTOS[current - 1].caption}
            </span>
            <span className={styles.strip} data-inspect="lightbox-strip">
              <span className={styles.thumbs} style={{ translate: `${(current - 1) * -58}px 0` }}>
                {PHOTOS.map((photo, index) => (
                  <img
                    key={photo.caption}
                    className={styles.thumb}
                    src={photo.src}
                    alt=""
                    data-current={index + 1 === current || undefined}
                  />
                ))}
              </span>
            </span>
          </span>
        </div>

        <span className={styles.pointer}>
          <svg className={styles.arrowCursor} viewBox="0 0 14 20" aria-hidden="true">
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
