import { useEffect, useMemo, useRef, useState } from 'react';
import { AddToBrief } from '../brief/AddToBrief';
import { InspectSurface } from '../inspector/InspectSurface';
import { InspectorLayerHost } from '../inspector/InspectorLayer';
import { ExampleDemo, examplesFor, PLATFORMS, platformLabel } from '../library';
import type { Category, LibraryExample, Platform } from '../library';
import { Link, useDocumentTitle } from '../router';
import { countsByPlatform, fold, searchLibrary } from '../search';
import { FitPhone } from '../showcase/FitPhone';
import { InteractionGuide } from '../showcase/InteractionGuide';
import tiles from '../showcase/TileGrid.module.css';
import { FitWatch } from '../showcase/WatchFrame';
import { SearchAnswer } from './SearchAnswer';
import { SitePreview } from './SitePreview';
import styles from './Library.module.css';

/** The search in the page's address (`?q=`): a search can be shared, and is still there after opening a result. */
function queryInAddress() {
  return new URLSearchParams(window.location.search).get('q') ?? '';
}

/** A tab's address, with the search kept. */
function tabHref(platform: Platform, query: string) {
  const trimmed = query.trim();
  return `/app/${platform}${trimmed ? `?${new URLSearchParams({ q: trimmed })}` : ''}`;
}

/**
 * The library: mobile apps, websites, watch apps and single elements in four tabs, like a pattern gallery. Phones,
 * watches and elements can be inspected right in the grid; sites open on their own page, where there's room to
 * scroll through them.
 *
 * Its search covers all four tabs at once and forgives typos. Above the results it shows the best match, with its
 * name when the search used another word and what to use instead, and each tab counts what matches there.
 */
export function Library({ platform }: { platform: Platform }) {
  const label = platformLabel(platform);
  useDocumentTitle(`${label} · Library · Project Wingman`);
  const [query, setQuery] = useState(queryInAddress);
  const [category, setCategory] = useState<Category | null>(null);
  // Categories belong to a tab, so switching tabs starts again from "All"
  const [categoryTab, setCategoryTab] = useState(platform);
  if (categoryTab !== platform) {
    setCategoryTab(platform);
    setCategory(null);
  }

  // The address follows the search as it's typed, without a history entry for every letter
  useEffect(() => {
    const url = new URL(window.location.href);
    const trimmed = query.trim();
    if (trimmed) url.searchParams.set('q', trimmed);
    else url.searchParams.delete('q');
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
  }, [query, platform]);

  const searching = fold(query) !== '';
  const result = useMemo(() => searchLibrary(query), [query]);
  const counts = countsByPlatform(result);
  const examples = examplesFor(platform);
  // Alphabetical regardless of case, so iOS sits among the other families
  const categories = [...new Set(examples.map((example) => example.category))].sort((a, b) => a.localeCompare(b));
  // A search lists its matches best first; without one, the tab keeps its order
  const matching = searching
    ? result.examples.filter(({ example }) => example.platform === platform).map(({ example }) => example)
    : examples;
  const shown = matching.filter((example) => !category || example.category === category);
  const elsewhere = PLATFORMS.filter((tab) => tab.platform !== platform && (counts.get(tab.platform) ?? 0) > 0);
  const elementCount = shown.reduce((sum, example) => sum + example.specs.length, 0);
  const searchRef = useRef<HTMLInputElement>(null);
  const allRef = useRef<HTMLButtonElement>(null);

  // The no-results message goes with either of its buttons, and the focus on it: focus moves to what changed
  const searchAllCategories = () => {
    setCategory(null);
    allRef.current?.focus();
  };
  const clearSearch = () => {
    setQuery('');
    setCategory(null);
    searchRef.current?.focus();
  };

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.header}>
        <p className={styles.kicker}>[ Library ]</p>
        <h1 className={styles.title} tabIndex={-1}>
          Every element, <span className={styles.muted}>explained.</span>
        </h1>
        <p className={styles.lead}>
          Patterns from the apps and sites you use every day. Hover anything to learn its name; click or tap it
          for the full explanation.
        </p>
        <div className={styles.guide}>
          <InteractionGuide />
        </div>
      </header>

      <div className={styles.controls}>
        <nav className={styles.tabs} aria-label="Platform">
          {PLATFORMS.map((tab) => (
            <Link
              key={tab.platform}
              href={tabHref(tab.platform, query)}
              className={styles.tab}
              aria-current={tab.platform === platform ? 'page' : undefined}
            >
              {tab.label}
              {/* While searching, each tab counts its matches: where else to look */}
              <span className={styles.tabCount}>
                {searching ? (counts.get(tab.platform) ?? 0) : examplesFor(tab.platform).length}
                {searching && <span className="sr-only"> matching</span>}
              </span>
            </Link>
          ))}
        </nav>
        <label className={styles.search}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
          <span className="sr-only">Search the library</span>
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search apps or elements, e.g. bottom sheet"
          />
        </label>
      </div>

      {searching && result.correction && (
        <p className={styles.correction}>
          Showing results for <strong>{result.correction}</strong>
        </p>
      )}
      {searching && result.answer && <SearchAnswer answer={result.answer} seenIn={result.seenIn} query={query} />}

      <div className={styles.chips} role="group" aria-label="Category">
        <button
          ref={allRef}
          type="button"
          className={styles.chip}
          aria-pressed={category === null}
          onClick={() => setCategory(null)}
        >
          All
        </button>
        {categories.map((name) => (
          <button
            key={name}
            type="button"
            className={styles.chip}
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <p className={styles.summary} aria-live="polite">
        {platform === 'elements'
          ? `${shown.length} ${shown.length === 1 ? 'element' : 'elements'} · ${elementCount} parts`
          : `${shown.length} ${shown.length === 1 ? 'example' : 'examples'} · ${elementCount} elements`}
      </p>

      {shown.length === 0 ? (
        <div className={styles.empty}>
          <p>
            No {platform === 'elements' ? 'elements' : `${label.toLowerCase()} examples`}
            {category && ` in ${category}`} match “{query}”.
          </p>
          {elsewhere.length > 0 && (
            <p className={styles.elsewhere}>
              Found on{' '}
              {elsewhere.map((tab, index) => (
                <span key={tab.platform}>
                  {index > 0 && ', '}
                  <Link href={tabHref(tab.platform, query)}>
                    {tab.label} ({counts.get(tab.platform)})
                  </Link>
                </span>
              ))}
            </p>
          )}
          {result.closest.length > 0 && (
            <div className={styles.closest}>
              <p>Closest matches</p>
              <div className={styles.emptyActions}>
                {result.closest.map((hit) => (
                  <button
                    key={`${hit.item.example.platform}/${hit.item.example.id}/${hit.item.spec.id}`}
                    type="button"
                    className={styles.chip}
                    onClick={() => {
                      setQuery(hit.item.spec.name);
                      setCategory(null);
                    }}
                  >
                    {hit.item.spec.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className={styles.emptyActions}>
            {category && (
              <button type="button" className={styles.chip} onClick={searchAllCategories}>
                Search all categories
              </button>
            )}
            <button type="button" className={styles.chip} onClick={clearSearch}>
              Clear search
            </button>
          </div>
        </div>
      ) : platform === 'web' ? (
        <ul className={styles.webGrid}>
          {shown.map((example) => (
            <WebCard key={example.id} example={example} />
          ))}
        </ul>
      ) : platform === 'elements' ? (
        <div className={styles.stage}>
          <InspectorLayerHost className={styles.layer}>
            <ul className={tiles.grid}>
              {shown.map((example) => (
                <ElementCard key={example.id} example={example} />
              ))}
            </ul>
          </InspectorLayerHost>
        </div>
      ) : (
        <div className={styles.stage}>
          <InspectorLayerHost className={styles.layer}>
            <ul className={styles.mobileGrid}>
              {shown.map((example) => (
                <DeviceCard key={example.id} example={example} />
              ))}
            </ul>
          </InspectorLayerHost>
        </div>
      )}

      <p className={styles.footnote}>
        Every example is a fictional product built from common patterns. The products named under “Inspired by” belong
        to their owners, who aren't affiliated with Project Wingman.
      </p>
    </div>
  );
}

/** A card's picture, which grows into the example's page when the card's link opens it. */
const pictureOf = (link: HTMLAnchorElement) => link.closest('li')?.querySelector('[data-picture]');

/** A phone or a watch, inspectable in place. */
function DeviceCard({ example }: { example: LibraryExample }) {
  const Frame = example.platform === 'watch' ? FitWatch : FitPhone;
  return (
    <li className={styles.card}>
      <div className={styles.meta}>
        <Link href={`/app/${example.platform}/${example.id}`} className={styles.name} picture={pictureOf}>
          {example.name}
        </Link>
        <span className={styles.kind}>{example.kind}</span>
        <span className={styles.count}>{example.specs.length} elements</span>
      </div>
      <Frame>
        <InspectSurface
          label={`${example.name} ${example.kind.toLowerCase()}`}
          specs={example.specs}
          fill
          renderAction={(spec) => <AddToBrief example={example} specId={spec.id} tone="balloon" />}
        >
          <ExampleDemo example={example} />
        </InspectSurface>
      </Frame>
      <p className={styles.inspired}>Inspired by {example.inspiredBy.join(', ')}</p>
    </li>
  );
}

/** An element's tile in the bento grid, inspectable in place; its name opens the element's page. */
function ElementCard({ example }: { example: LibraryExample }) {
  return (
    <li className={tiles.tile} data-size={example.size}>
      <div className={tiles.picture} data-picture>
        <InspectSurface
          label={example.name}
          specs={example.specs}
          fill
          renderAction={(spec) => <AddToBrief example={example} specId={spec.id} tone="balloon" />}
        >
          <ExampleDemo example={example} />
        </InspectSurface>
      </div>
      <div className={tiles.caption}>
        <Link href={`/app/elements/${example.id}`} className={styles.tileName} picture={pictureOf}>
          {example.name}
        </Link>
        <span className={styles.tileCount}>{example.specs.length} parts</span>
      </div>
    </li>
  );
}

/** The whole card opens the example: the title's link stretches over it (the preview has links of its own). */
function WebCard({ example }: { example: LibraryExample }) {
  return (
    <li className={styles.webCard}>
      <div className={styles.thumb}>
        <SitePreview example={example} />
      </div>
      <div className={styles.meta}>
        <Link href={`/app/web/${example.id}`} className={`${styles.name} ${styles.cardLink}`}>
          {example.name}
        </Link>
        <span className={styles.kind}>{example.kind}</span>
        <span className={styles.count}>{example.specs.length} elements</span>
      </div>
      <p className={styles.description}>{example.description}</p>
      <p className={styles.inspired}>Inspired by {example.inspiredBy.join(', ')}</p>
    </li>
  );
}
