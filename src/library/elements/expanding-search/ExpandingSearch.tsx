import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';
import smoke from '../photos/rally-pair-smoke.webp';
import styles from './ExpandingSearch.module.css';

/**
 * A web page's short eases: the field opens out of the icon on a decelerating curve and closes back into it on an
 * accelerating one; the header's items leave and come back, and suggestions drop in, with standard eases.
 */
const EASES = {
  '--open': MATERIAL_EASING.emphasizedDecelerate,
  '--open-ms': `${MATERIAL_DURATION.medium1}ms`,
  '--close': MATERIAL_EASING.emphasizedAccelerate,
  '--close-ms': `${MATERIAL_DURATION.short4}ms`,
  '--in': MATERIAL_EASING.standardDecelerate,
  '--out': MATERIAL_EASING.standardAccelerate,
  '--fade-ms': `${MATERIAL_DURATION.short3}ms`,
} as CSSProperties;

/** Typing speed: one key every 95ms. */
const KEY_MS = 95;
/** How long typing pauses before suggestions come: a short debounce, so they don't flicker between keys. */
const DEBOUNCE_MS = 150;

/** Where the pointer is: over the page, on the search icon, or on Cancel. */
type Spot = 'away' | 'search' | 'cancel';

/**
 * One moment of the loop: whether search is open, what's typed, whether the suggestions are showing, where the
 * pointer is and whether it's pressing, and how long the moment lasts. Moments that `wait` hold while the tile is
 * inspected or out of view.
 */
type Frame = { open: boolean; query: string; suggest?: boolean; at: Spot; press?: boolean; ms: number; wait?: boolean };

/**
 * A click on the search icon grows it into the header's whole width as the other items leave; a caret, three letters,
 * and suggestions drop in one by one. Cancel shrinks it back into the icon, and the header's items come back.
 */
const SCRIPT: Frame[] = [
  { open: false, query: '', at: 'away', ms: 1500, wait: true },
  { open: false, query: '', at: 'search', ms: 450 },
  { open: false, query: '', at: 'search', press: true, ms: 120 },
  { open: true, query: '', at: 'search', ms: 650 },
  { open: true, query: 'r', at: 'search', ms: KEY_MS },
  { open: true, query: 'ra', at: 'search', ms: KEY_MS },
  { open: true, query: 'ral', at: 'search', ms: DEBOUNCE_MS },
  { open: true, query: 'ral', suggest: true, at: 'search', ms: 1900, wait: true },
  { open: true, query: 'ral', suggest: true, at: 'cancel', ms: 450 },
  { open: true, query: 'ral', suggest: true, at: 'cancel', press: true, ms: 120 },
  { open: false, query: 'ral', at: 'cancel', ms: 700 },
];

/** The still picture: search open, "ral" typed and the suggestions in. */
const FINAL: Frame = { open: true, query: 'ral', suggest: true, at: 'away', ms: 0 };

/** Steps through the script; each frame lasts its own time, and a waiting frame held while not playing starts over. */
function useScript(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);
  const held = final || (SCRIPT[index].wait === true && !playing);

  useEffect(() => {
    if (held) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % SCRIPT.length), SCRIPT[index].ms);
    return () => window.clearTimeout(id);
  }, [index, held]);

  return final ? FINAL : SCRIPT[index];
}

/** The header's links, in order; they leave nearest the icon first and come back in the same order. */
const LINKS = ['Shoes', 'Apparel', 'Gear', 'Sale'];

/** What "ral" brings up: what's typed stays plain, the rest of each suggestion is bold. */
const SUGGESTIONS = ['Rally Mid Court Sneaker', 'Rally Low', 'Rally Runner 2', 'Rally care kit'];

const ICONS = {
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.3 15.3 20 20',
  account: 'M12 12a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6zM4.8 20c.9-3.4 3.7-5.4 7.2-5.4s6.3 2 7.2 5.4',
  bag: 'M6.2 8h11.6l-.9 11.2a1.6 1.6 0 0 1-1.6 1.5H8.7a1.6 1.6 0 0 1-1.6-1.5zM9 8V6.8a3 3 0 0 1 6 0V8',
};

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg className={`${styles.icon} ${className ?? ''}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/**
 * Expanding search: a shop's header on the web, the store's name, four links, and icons for search, the account and
 * the bag. A click on the search icon grows it into a field across the header as the other items slide away and
 * Cancel takes the bag's place; a caret appears, "ral" is typed, and suggestions drop in under the header one by one
 * as the page dims. Cancel shrinks the field back into the icon and the header comes back. The still picture is
 * search open, with the suggestions.
 */
export function ExpandingSearch() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useScript(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={EASES}
      data-open={frame.open || undefined}
      data-suggest={frame.suggest || undefined}
      data-at={frame.at}
      data-press={frame.press || undefined}
      data-final={final || undefined}
    >
      <div className={styles.header}>
        <b className={`${styles.wordmark} ${styles.leaves}`} style={{ '--order': LINKS.length } as CSSProperties}>
          Tessel
        </b>
        <span className={styles.links}>
          {LINKS.map((link, index) => (
            <a key={link} className={styles.leaves} style={{ '--order': LINKS.length - 1 - index } as CSSProperties}>
              {link}
            </a>
          ))}
        </span>
        <span className={styles.slot} />
        <span className={`${styles.iconButton} ${styles.gives}`}>
          <Icon d={ICONS.account} />
        </span>
        <span className={`${styles.iconButton} ${styles.gives}`}>
          <Icon d={ICONS.bag} />
        </span>

        {/* The field, from the header's left edge to the search icon's right edge; closed, only the icon shows */}
        <span className={styles.field} data-inspect="expanding-search">
          <span className={styles.fieldFill} />
          <Icon d={ICONS.search} className={styles.glass} />
          <span className={styles.entry}>
            <span className={styles.caret} />
            {frame.query ? (
              <span className={styles.query}>{frame.query}</span>
            ) : (
              <span className={styles.placeholder}>Search Tessel</span>
            )}
          </span>
        </span>
        <span className={styles.cancel} data-inspect="expanding-search-cancel">
          Cancel
        </span>
      </div>

      <div className={styles.page}>
        <div className={styles.hero}>
          <span className={styles.kicker}>New</span>
          <span className={styles.title}>Rally Mid Court Sneaker</span>
          <span className={styles.lede}>Made for the long way home.</span>
          <a className={styles.shop}>Shop now ›</a>
        </div>
        <img className={styles.photo} src={smoke} alt="" />
      </div>

      <span className={styles.scrim} />
      <div className={styles.suggestions} data-inspect="expanding-search-suggestions">
        <span className={styles.label}>Suggestions</span>
        {SUGGESTIONS.map((suggestion, index) => (
          <span key={suggestion} className={styles.suggestion} style={{ '--order': index } as CSSProperties}>
            <Icon d={ICONS.search} />
            <span className={styles.words}>
              {suggestion.slice(0, 3)}
              <b>{suggestion.slice(3)}</b>
            </span>
          </span>
        ))}
      </div>

      <span className={styles.pointer}>
        <svg className={styles.arrow} viewBox="0 0 14 20">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
        <svg className={styles.hand} viewBox="0 0 24 24">
          <path d="M8.5 3.5a1.5 1.5 0 0 1 3 0V10a1.5 1.5 0 0 1 3 0v.5a1.5 1.5 0 0 1 3 0v.8a1.25 1.25 0 0 1 2.5 0V16a6 6 0 0 1-6 6h-1.6a5 5 0 0 1-4.1-2.1l-3.7-4.5a1.6 1.6 0 0 1 2.4-2.1l1.5 1.3z" />
          <path d="M11.5 10v3.2M14.5 10.5v2.7M17.5 11.3v2.2" />
        </svg>
      </span>
    </div>
  );
}
