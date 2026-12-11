import { Suspense } from 'react';
import { AddToBrief } from '../brief/AddToBrief';
import { InspectSurface } from '../inspector/InspectSurface';
import { InspectorLayerHost } from '../inspector/InspectorLayer';
import { ExampleDemo, examplesFor, platformLabel } from '../library';
import type { LibraryExample } from '../library';
import { Link, useDocumentTitle } from '../router';
import { BrowserFrame } from '../showcase/BrowserFrame';
import { FitPhone } from '../showcase/FitPhone';
import { FitWatch } from '../showcase/WatchFrame';
import { ElementGlossary } from './ElementGlossary';
import styles from './ExamplePage.module.css';

/**
 * One example at full size, with every element written out next to it (phones, watches and elements) or below it
 * (sites). Sites use the scroll scene: the window pins and page scrolling scrolls the site. An element shows in a
 * tile of its size class, at the size the gallery gives it on a desktop.
 *
 * The demo loads when the page opens. A phone, a watch or a tile keeps its size meanwhile (`ExampleDemo`); a site's
 * height sets how far its scroll scene runs, and so where the glossary under it starts, so a site's page shows its
 * window, glossary and pager once the site is in.
 */
export function ExamplePage({ example }: { example: LibraryExample }) {
  useDocumentTitle(`${example.name} · Library · Project Wingman`);
  const { Component } = example;
  const label = platformLabel(example.platform);
  const siblings = examplesFor(example.platform);
  const index = siblings.indexOf(example);
  const previous = siblings[(index - 1 + siblings.length) % siblings.length];
  const next = siblings[(index + 1) % siblings.length];

  const surface = (
    <InspectSurface
      label={`${example.name} ${example.kind.toLowerCase()}`}
      specs={example.specs}
      fill={example.platform !== 'web'}
      renderAction={(spec) => <AddToBrief example={example} specId={spec.id} tone="balloon" />}
    >
      {example.platform === 'web' ? <Component /> : <ExampleDemo example={example} />}
    </InspectSurface>
  );

  return (
    <div className={`container ${styles.page}`}>
      <Link href={`/app/${example.platform}`} className={styles.back}>
        ← {label}
      </Link>
      <header className={styles.header}>
        <p className={styles.kicker}>
          [ {label} · {example.category} ]
        </p>
        <h1 className={styles.title} tabIndex={-1}>
          {example.name} <span className={styles.muted}>{example.kind}</span>
        </h1>
        <p className={styles.lead}>{example.description}</p>
        <p className={styles.inspired}>
          Inspired by {example.inspiredBy.join(', ')}. A fictional example, not affiliated with them.
        </p>
      </header>

      <Suspense fallback={null}>
        <div className={styles.stage}>
          <InspectorLayerHost className={styles.layer}>
            {example.platform === 'web' ? (
              <div className={styles.webLayout}>
                <BrowserFrame url={example.url ?? `${example.id}.app`}>{surface}</BrowserFrame>
                <ElementGlossary example={example} />
              </div>
            ) : example.platform === 'elements' ? (
              <div className={styles.elementLayout}>
                <div className={styles.elementColumn}>
                  <div className={styles.elementTile} data-size={example.size}>
                    {surface}
                  </div>
                </div>
                <ElementGlossary example={example} />
              </div>
            ) : (
              <div className={styles.mobileLayout}>
                <div className={styles.phoneColumn}>
                  {example.platform === 'watch' ? <FitWatch>{surface}</FitWatch> : <FitPhone>{surface}</FitPhone>}
                </div>
                <ElementGlossary example={example} />
              </div>
            )}
          </InspectorLayerHost>
        </div>

        {/* A tab with a single example has nowhere else to go */}
        {siblings.length > 1 && (
          <nav className={styles.pager} aria-label="More examples">
            <Link href={`/app/${example.platform}/${previous.id}`}>
              <span className={styles.pagerLabel}>Previous</span>← {previous.name}
            </Link>
            <Link href={`/app/${example.platform}/${next.id}`} className={styles.next}>
              <span className={styles.pagerLabel}>Next</span>
              {next.name} →
            </Link>
          </nav>
        )}
      </Suspense>
    </div>
  );
}
