import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import form from '../photos/form.webp';
import kestrel from '../photos/kestrel-k50.webp';
import marlow from '../photos/marlow.webp';
import sonara from '../photos/sonara-q45.webp';
import styles from './SearchBar.module.css';

/** Line icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  menu: 'M4 6.5h16M4 12h16M4 17.5h16',
  search: 'M10.75 17.25a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5l4.25 4.25',
  clock: 'M12 20.25a8.25 8.25 0 1 0 0-16.5 8.25 8.25 0 0 0 0 16.5zM12 7.5V12l3 2',
  cart: 'M2.75 4.25h2.4l2.15 10.4a1.5 1.5 0 0 0 1.47 1.2h8.36a1.5 1.5 0 0 0 1.46-1.14L20.25 8H5.9M9.25 20.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5zM17 20.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5z',
  pin: 'M12 20.75s-6.25-5.4-6.25-10.6a6.25 6.25 0 0 1 12.5 0c0 5.2-6.25 10.6-6.25 10.6zM12 12.1a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2z',
  tag: 'M3.75 12.6V4.75a1 1 0 0 1 1-1h7.85l7.65 7.65a1 1 0 0 1 0 1.4l-7.45 7.45a1 1 0 0 1-1.4 0zM8.25 9.25a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  audio: 'M4.5 16.5V12a7.5 7.5 0 0 1 15 0v4.5M4.5 14.5h3v5.25h-1.5a1.5 1.5 0 0 1-1.5-1.5zM19.5 14.5h-3v5.25h1.5a1.5 1.5 0 0 0 1.5-1.5z',
  home: 'M4.25 10.6 12 4.25l7.75 6.35v8.15a1 1 0 0 1-1 1H14.5v-5.5h-5v5.5H5.25a1 1 0 0 1-1-1z',
  outdoors: 'M3 19.5h18M5.5 19.5 12 6.5l6.5 13M12 6.5V3.75M9.5 19.5l2.5-4.5 2.5 4.5',
  chevron: 'm9.5 6 6 6-6 6',
};

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg className={className ?? styles.icon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Caret() {
  return (
    <svg className={styles.caretDown} viewBox="0 0 8 5" aria-hidden="true">
      <path d="M0 0h8L4 5z" />
    </svg>
  );
}

/** A suggestion: a recent search, a completion of what's typed, or a completion within one department. */
type Suggestion = { text: string; kind: 'recent' | 'completion' | 'category'; scope?: string };

/** What the list shows for each query: matching recent searches first, then the store's completions. */
const LISTS: Record<string, Suggestion[]> = {
  '': [
    { text: 'headlamp', kind: 'recent' },
    { text: 'trail running shoes', kind: 'recent' },
    { text: 'desk lamp', kind: 'recent' },
  ],
  h: [
    { text: 'headlamp', kind: 'recent' },
    { text: 'headphones', kind: 'completion' },
    { text: 'hoodie', kind: 'completion' },
    { text: 'humidifier', kind: 'completion' },
    { text: 'hdmi cable', kind: 'completion' },
  ],
  he: [
    { text: 'headlamp', kind: 'recent' },
    { text: 'headphones', kind: 'completion' },
    { text: 'heated blanket', kind: 'completion' },
    { text: 'hex key set', kind: 'completion' },
    { text: 'heart rate monitor', kind: 'completion' },
  ],
  hea: [
    { text: 'headlamp', kind: 'recent' },
    { text: 'headphones', kind: 'completion' },
    { text: 'headphones', kind: 'category', scope: 'Audio' },
    { text: 'headphones wireless', kind: 'completion' },
    { text: 'heated blanket', kind: 'completion' },
  ],
};

/** The row picked with Enter: headphones, in Audio. */
const PICKED = LISTS.hea[2];

/** Where the pointer is: resting on the page, or on the search field. */
type Spot = 'rest' | 'field';

/**
 * One beat of the loop: where the pointer is (hidden while typing, as the system hides it), whether the field has
 * focus and its list is open, what's typed, the highlighted row and how long the beat lasts. `key` draws the key
 * being pressed; `done` is the search sent, with the results under the bar; `dip` fades the page out to start over.
 */
type Step = {
  pointer: Spot;
  hidden?: boolean;
  press?: boolean;
  focus?: boolean;
  open?: boolean;
  query: string;
  active?: number;
  key?: 'down' | 'enter';
  done?: boolean;
  dip?: boolean;
  ms: number;
};

/**
 * The pointer clicks the empty field: it takes focus and recent searches drop down. "hea" types out and the list
 * turns into suggestions. ↓ goes down the list, each row filling the field in turn, to "headphones in Audio";
 * Enter searches there: the list closes, the department shows beside the field and the results come in.
 */
const STEPS: Step[] = [
  { pointer: 'rest', query: '', ms: 900 },
  { pointer: 'field', query: '', ms: 650 },
  { pointer: 'field', press: true, query: '', ms: 120 },
  { pointer: 'field', focus: true, open: true, query: '', ms: 1100 },
  { pointer: 'field', hidden: true, focus: true, open: true, query: 'h', ms: 110 },
  { pointer: 'field', hidden: true, focus: true, open: true, query: 'he', ms: 110 },
  { pointer: 'field', hidden: true, focus: true, open: true, query: 'hea', ms: 1000 },
  { pointer: 'field', hidden: true, focus: true, open: true, query: 'hea', active: 0, key: 'down', ms: 160 },
  { pointer: 'field', hidden: true, focus: true, open: true, query: 'hea', active: 0, ms: 420 },
  { pointer: 'field', hidden: true, focus: true, open: true, query: 'hea', active: 1, key: 'down', ms: 160 },
  { pointer: 'field', hidden: true, focus: true, open: true, query: 'hea', active: 1, ms: 420 },
  { pointer: 'field', hidden: true, focus: true, open: true, query: 'hea', active: 2, key: 'down', ms: 160 },
  { pointer: 'field', hidden: true, focus: true, open: true, query: 'hea', active: 2, ms: 800 },
  { pointer: 'field', hidden: true, focus: true, open: true, query: 'hea', active: 2, key: 'enter', ms: 220 },
  { pointer: 'field', hidden: true, query: '', done: true, ms: 2600 },
  { pointer: 'rest', query: '', done: true, ms: 500 },
  { pointer: 'rest', query: '', done: true, dip: true, ms: 320 },
];

/** Reduced motion: "hea" typed, the list open, the highlight on "headphones" with the field showing it. */
const FINAL: Step = { pointer: 'field', hidden: true, focus: true, open: true, query: 'hea', active: 1, ms: 0 };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/**
 * Puts the drawn pointer on the field, measured against the page so it lands right at any tile size; on the page
 * below when it rests. Measured again when the tile resizes. The transition switches on once the first place is set,
 * so the pointer doesn't fly in from the corner on load.
 */
function usePointer(page: RefObject<HTMLDivElement | null>, spot: Spot) {
  useLayoutEffect(() => {
    const node = page.current;
    if (!node) return;
    const place = () => {
      const box = node.getBoundingClientRect();
      // In case the tile is drawn scaled: positions are set in the page's own pixels
      const scale = box.width / node.offsetWidth || 1;
      let x = node.offsetWidth * 0.74;
      let y = node.offsetHeight - 64;
      const target = spot === 'rest' ? null : node.querySelector('[data-spot="field"]');
      if (target) {
        const rect = target.getBoundingClientRect();
        x = (rect.left - box.left + Math.min(rect.width * 0.4, 70)) / scale;
        y = (rect.top - box.top + rect.height * 0.62) / scale;
      }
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

/** A suggestion's words: what was typed in plain type, the rest of it in bold, and a department after it. */
function Words({ suggestion, query }: { suggestion: Suggestion; query: string }) {
  const typed = query && suggestion.text.startsWith(query) ? query : '';
  return (
    <span className={styles.words}>
      {typed}
      <b className={typed ? styles.rest : styles.plain}>{suggestion.text.slice(typed.length)}</b>
      {suggestion.scope && <span className={styles.scopeHint}> in {suggestion.scope}</span>}
    </span>
  );
}

const SHORTCUTS = [
  { label: 'Deals', icon: ICONS.tag },
  { label: 'Audio', icon: ICONS.audio },
  { label: 'Home', icon: ICONS.home },
  { label: 'Outdoors', icon: ICONS.outdoors },
];

/** The results for headphones, as the store lists them. */
const RESULTS = [
  { title: 'Fjell Form 2 Wireless Over-Ear Headphones, Sand', photo: form, rating: 4.4, reviews: '1,288', price: ['299', '00'] },
  { title: 'Sonara Q45 Noise Cancelling Headphones, Black', photo: sonara, rating: 4.6, reviews: '18,204', price: ['248', '00'] },
  { title: 'Kestrel K50 Wired Studio Headphones, Closed-Back', photo: kestrel, rating: 4.6, reviews: '9,540', price: ['49', '99'] },
  { title: 'Marlow Street On-Ear Wired Headphones, Red', photo: marlow, rating: 4.1, reviews: '2,264', price: ['34', '99'] },
];

const STAR = 'M12 2.75l2.78 5.86 6.42.8-4.72 4.45 1.2 6.38L12 17.12l-5.68 3.12 1.2-6.38L2.8 9.41l6.42-.8z';

/** Five stars, filled as far as the rating goes: 4.6 of 5 fills 92% of the row. */
function Stars({ rating }: { rating: number }) {
  const row = (className: string) => (
    <svg className={className} viewBox="0 0 120 24" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((index) => (
        <path key={index} d={STAR} transform={`translate(${index * 24} 0)`} />
      ))}
    </svg>
  );
  return (
    <span className={styles.stars}>
      {row(styles.starsOutline)}
      <span className={styles.starsFill} style={{ width: `${rating * 20}%` }}>
        {row(styles.starsSolid)}
      </span>
    </span>
  );
}

/**
 * Search bar: the top of an online store on a narrow screen, in the store's own plum and mint (Shelf, the library's
 * store): the logo and the cart, then the search bar with its department menu, field and search button. Focused, the
 * page dims and suggestions drop down: recent searches with a clock, completions with the typed letters plain and
 * the rest in bold, and one completion within a department. The loop types "hea", moves down the list with ↓ (the
 * field shows each row in turn) and searches headphones in Audio with Enter.
 */
export function SearchBar() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const page = useRef<HTMLDivElement>(null);
  usePointer(page, step.pointer);
  const list = LISTS[step.query];
  const active = step.active === undefined ? undefined : list[step.active];
  // Moving down the list fills the field with the highlighted row; the list itself still matches what was typed
  const shown = active ? active.text : step.done ? PICKED.text : step.query;

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-pointer={step.pointer}
      data-hidden={step.hidden || undefined}
      data-press={step.press || undefined}
      data-focus={step.focus || undefined}
      data-open={step.open || undefined}
      data-keys={step.active !== undefined || undefined}
      data-key={step.key}
      data-done={step.done || undefined}
      data-dip={step.dip || undefined}
    >
      <div ref={page} className={styles.page}>
        <header className={styles.header}>
          <div className={styles.belt}>
            <Icon d={ICONS.menu} className={styles.menu} />
            <span className={styles.logo}>
              <svg className={styles.logoMark} viewBox="0 0 28 24" aria-hidden="true">
                <rect className={styles.logoBox} x="3.5" y="5" width="9" height="11" rx="1.75" />
                <rect className={styles.logoBoxBack} x="14.5" y="8.5" width="10" height="7.5" rx="1.75" />
                <path className={styles.logoShelf} d="M2 20.25h24" />
              </svg>
              <span className={styles.wordmark}>shelf</span>
            </span>
            <span className={styles.cart}>
              <Icon d={ICONS.cart} />
              <span className={styles.cartCount}>2</span>
            </span>
          </div>

          <div className={styles.search} role="search" data-inspect="search-bar">
            <span className={styles.scope} data-inspect="search-bar-scope">
              {/* Keyed on the department, so a new one fades in */}
              <span key={String(step.done)} className={styles.scopeName}>
                {step.done ? PICKED.scope : 'All'}
              </span>
              <Caret />
            </span>
            <span className={styles.field} data-spot="field">
              {shown ? <span className={styles.query}>{shown}</span> : null}
              {step.focus && <span className={styles.caret} />}
              {!shown && <span className={styles.placeholder}>Search Shelf</span>}
            </span>
            <span className={styles.button} data-inspect="search-bar-button">
              <Icon d={ICONS.search} />
            </span>
          </div>
        </header>

        <div className={styles.strip}>
          <Icon d={ICONS.pin} />
          <span className={styles.stripText}>Deliver to Sam - Seattle 98103</span>
        </div>

        <div className={styles.content}>
          {/* The home page, before the search */}
          <section className={styles.home}>
            <div className={styles.shortcuts}>
              {SHORTCUTS.map((shortcut) => (
                <span key={shortcut.label} className={styles.shortcut}>
                  <span className={styles.bubble}>
                    <Icon d={shortcut.icon} />
                  </span>
                  {shortcut.label}
                </span>
              ))}
            </div>
            <div className={styles.promo}>
              <span className={styles.promoTitle}>Black Friday Week</span>
              <span className={styles.promoText}>Starts Nov 20. Early deals are live now.</span>
              <span className={styles.promoLink}>
                See early deals
                <Icon d={ICONS.chevron} />
              </span>
            </div>
            <div className={styles.plus}>
              <span className={styles.plusTitle}>Shelf Plus</span>
              <span className={styles.promoText}>Free delivery on millions of items. Try it free for 30 days.</span>
            </div>
          </section>

          {/* The results, once the search is sent */}
          <section className={styles.results}>
            <p className={styles.count}>
              1-16 of over 2,000 results for <span className={styles.resultQuery}>“headphones”</span> in Audio
            </p>
            <div className={styles.grid}>
              {RESULTS.map((result) => (
                <div key={result.title} className={styles.card}>
                  <span className={styles.photo}>
                    <img src={result.photo} alt="" />
                  </span>
                  <span className={styles.details}>
                    <span className={styles.title}>{result.title}</span>
                    <span className={styles.rating}>
                      <Stars rating={result.rating} />
                      {result.reviews}
                    </span>
                    <span className={styles.price}>
                      <span className={styles.priceSmall}>$</span>
                      {result.price[0]}
                      <span className={styles.priceSmall}>{result.price[1]}</span>
                    </span>
                    <span className={styles.delivery}>Free delivery tomorrow</span>
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <span className={styles.scrim} data-inspect="search-bar-scrim" />

        <div className={styles.suggestions} role="listbox" data-inspect="search-bar-suggestions">
          {step.query === '' && <span className={styles.listHead}>Recent searches</span>}
          {list.map((suggestion, index) => {
            const highlighted = index === step.active;
            return (
              <span
                key={`${suggestion.kind}-${suggestion.text}`}
                className={styles.row}
                role="option"
                aria-selected={highlighted}
                data-active={highlighted || undefined}
                data-kind={suggestion.kind}
                data-inspect={highlighted ? 'search-bar-highlight' : `search-bar-${suggestion.kind}`}
              >
                <Icon d={suggestion.kind === 'recent' ? ICONS.clock : ICONS.search} className={styles.rowIcon} />
                <Words suggestion={suggestion} query={step.query} />
              </span>
            );
          })}
        </div>

        {/* The key being pressed, drawn the way a screen recording shows keystrokes */}
        <kbd className={styles.key} aria-hidden="true">
          {step.key === 'enter' ? '↵ Enter' : '↓'}
        </kbd>

        <svg className={styles.pointer} viewBox="0 0 14 20" aria-hidden="true">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
      </div>
    </div>
  );
}
