import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import aFrame from '../photos/a-frame.webp';
import fogbound from '../photos/fogbound.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import styles from './CookieBanner.module.css';

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  chevron: 'M7 10l5 5 5-5',
  cookie:
    'M20.5 12.5a8.5 8.5 0 1 1-9-9 3 3 0 0 0 3.5 3.5 3 3 0 0 0 3 3 2.5 2.5 0 0 0 2.5 2.5zM8.5 9.5h.01M8 15h.01M12.5 13h.01M15.5 16.5h.01',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** The site's stays, as its listing cards show them. */
const STAYS = [
  { name: 'A-frame by the creek', place: 'Hollins Ridge', price: '$184', photo: aFrame },
  { name: 'Lake lodge', place: 'Marten Lake', price: '$236', photo: lakeLodge },
  { name: 'Ridge cabin in the fog', place: 'Alder Hills', price: '$198', photo: fogbound },
];

/** Where the pointer is: resting on the page, or on Customize, the Analytics switch or Save preferences. */
type Spot = 'rest' | 'customize' | 'analytics' | 'save';

/**
 * One beat of the loop: where the pointer is, whether the banner is up, whether its preferences are open, whether
 * analytics is on, whether the choice is saved, whether the page is dipped to start over, whether the pointer is
 * pressing, and how long the beat lasts.
 */
type Step = {
  at: Spot;
  up: boolean;
  prefs?: boolean;
  analytics?: boolean;
  saved?: boolean;
  dip?: boolean;
  press?: boolean;
  ms: number;
};

/**
 * The page loads and the banner slides up in the corner. The pointer opens Customize, and the categories fold out:
 * Necessary, always on, then Analytics and Marketing, both off. It turns Analytics on and saves; the banner slides
 * away and a small button stays in the corner for changing the choice later. The page dips, as a new visit, and the
 * banner comes up again.
 */
const STEPS: Step[] = [
  { at: 'rest', up: false, ms: 700 },
  { at: 'rest', up: true, ms: 1300 },
  { at: 'customize', up: true, ms: 700 },
  { at: 'customize', up: true, press: true, ms: 140 },
  { at: 'customize', up: true, prefs: true, ms: 900 },
  { at: 'analytics', up: true, prefs: true, ms: 650 },
  { at: 'analytics', up: true, prefs: true, press: true, ms: 140 },
  { at: 'analytics', up: true, prefs: true, analytics: true, ms: 900 },
  { at: 'save', up: true, prefs: true, analytics: true, ms: 650 },
  { at: 'save', up: true, prefs: true, analytics: true, press: true, ms: 140 },
  { at: 'save', up: false, prefs: true, analytics: true, saved: true, ms: 900 },
  { at: 'rest', up: false, prefs: true, analytics: true, saved: true, ms: 1300 },
  { at: 'rest', up: false, prefs: true, analytics: true, saved: true, dip: true, ms: 320 },
];

/** Reduced motion: the banner up with its preferences open and Analytics just turned on. */
const FINAL = STEPS.findIndex((step) => step.at === 'analytics' && step.analytics && !step.press);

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
 * size or the banner opens its preferences, and the tile's own size for the resting spot. Offsets leave transforms
 * out, so the banner, pushed below the page while it's down, measures where it will be once it's up.
 */
function useSpots(scene: RefObject<HTMLDivElement | null>, prefs: boolean) {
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
    // The banner grows as its preferences fold out, moving what's in it; measure again once it has
    const id = window.setTimeout(measure, 320);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => {
      window.clearTimeout(id);
      observer.disconnect();
    };
  }, [scene, prefs]);

  return spots;
}

/** Where the pointer's tip goes: on a control, a little inside its lower right; at rest, out on the page. */
function pointerAt(spot: Spot, spots: NonNullable<ReturnType<typeof useSpots>>) {
  const box = spot === 'rest' ? undefined : spots.boxes[spot];
  if (!box) return { x: spots.width * 0.78, y: spots.height * 0.5 };
  if (spot === 'analytics') return { x: box.x + box.width * 0.6, y: box.y + box.height * 0.6 };
  if (spot === 'customize') return { x: box.x + box.width - 8, y: box.y + box.height * 0.7 };
  return { x: box.x + box.width * 0.62, y: box.y + box.height - 9 };
}

/** The site behind the banner: a cabin-rental site's header, its headline and search, and a few stays. */
function Site() {
  return (
    <div className={styles.site}>
      <header className={styles.header}>
        <span className={styles.logo}>
          <svg className={styles.mark} viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 2.5l6 9h-3.5l4 6h-13l4-6H4z" />
          </svg>
          Bramble
        </span>
        <span className={styles.nav}>
          <span>Stays</span>
          <span>Experiences</span>
          <span>Journal</span>
        </span>
        <span className={styles.signIn}>Sign in</span>
        <Icon d={ICONS.menu} className={`${styles.icon} ${styles.menu}`} />
      </header>

      <div className={styles.hero}>
        <span className={styles.headline}>Cabins two hours from the city</span>
        <span className={styles.lead}>Book a quiet weekend in the woods, from creekside A-frames to lake lodges.</span>
        <span className={styles.search}>
          <Icon d={ICONS.search} />
          <span className={styles.searchText}>Where to?</span>
          <span className={styles.searchButton}>Search</span>
        </span>
      </div>

      <div className={styles.stays}>
        {STAYS.map((stay) => (
          <span key={stay.name} className={styles.stay}>
            <img className={styles.photo} src={stay.photo} alt="" />
            <span className={styles.stayName}>{stay.name}</span>
            <span className={styles.stayMeta}>
              {stay.place} · <b>{stay.price}</b> night
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Cookie banner: a consent card in the bottom-left corner of a cabin-rental site, after the banners consent tools
 * show across the web. Its copy says what cookies are for; Reject all and Accept all sit side by side with equal
 * weight; Customize folds out the categories, Necessary always on and the others off until turned on. The loop: the
 * banner slides up, Customize opens, Analytics goes on, Save preferences, and the banner leaves.
 */
export function CookieBanner() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const scene = useRef<HTMLDivElement>(null);
  const spots = useSpots(scene, Boolean(step.prefs));
  const pointer = spots && pointerAt(step.at, spots);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-at={step.at}
      data-up={step.up || undefined}
      data-prefs={step.prefs || undefined}
      data-analytics={step.analytics || undefined}
      data-saved={step.saved || undefined}
      data-dip={step.dip || undefined}
      data-press={step.press || undefined}
    >
      <div ref={scene} className={styles.scene}>
        <Site />

        <div className={styles.banner} data-inspect="cookie-banner">
          <span className={styles.title}>Cookies on Bramble</span>
          <div className={styles.fold} data-fold="copy">
            <span className={styles.copy}>
              We use cookies to keep this site working and, if you agree, to measure visits and personalize ads. See
              our <span className={styles.link}>cookie policy</span>.
            </span>
          </div>

          <span className={styles.customize} data-spot="customize" data-inspect="cookie-banner-customize">
            Customize
            <Icon d={ICONS.chevron} className={`${styles.icon} ${styles.chevron}`} />
          </span>

          {/* The categories and Save preferences, folded away until Customize opens them */}
          <div className={styles.fold} data-fold="prefs">
            <div className={styles.prefs}>
              <div className={styles.category} data-inspect="cookie-banner-necessary">
                <span className={styles.categoryText}>
                  <span className={styles.categoryName}>Necessary</span>
                  <span className={styles.categoryInfo}>Sign-in, your booking, security</span>
                </span>
                <span className={styles.alwaysOn}>Always on</span>
                <span className={styles.switch} data-locked />
              </div>
              <div className={styles.category}>
                <span className={styles.categoryText}>
                  <span className={styles.categoryName}>Analytics</span>
                  <span className={styles.categoryInfo}>Counts visits to see what works</span>
                </span>
                <span
                  className={styles.switch}
                  data-on={step.analytics || undefined}
                  data-spot="analytics"
                  data-inspect="cookie-banner-analytics"
                />
              </div>
              <div className={styles.category}>
                <span className={styles.categoryText}>
                  <span className={styles.categoryName}>Marketing</span>
                  <span className={styles.categoryInfo}>Shows our ads on other sites</span>
                </span>
                <span className={styles.switch} />
              </div>
              <span className={styles.save} data-spot="save" data-inspect="cookie-banner-save">
                Save preferences
              </span>
            </div>
          </div>

          <div className={styles.choices}>
            <span className={styles.choice} data-inspect="cookie-banner-reject">
              Reject all
            </span>
            <span className={styles.choice} data-inspect="cookie-banner-accept">
              Accept all
            </span>
          </div>
        </div>

        {/* Once the choice is saved: a small button in the corner to change it later */}
        <span className={styles.reopen}>
          <Icon d={ICONS.cookie} />
        </span>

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
