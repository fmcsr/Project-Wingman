import { useEffect, useId, useState } from 'react';
import { AddToBrief } from '../brief/AddToBrief';
import { platformNamesOf, valueFor } from '../catalog';
import type { UiElementSpec } from '../catalog';
import { findExample } from '../library';
import type { LibraryExample } from '../library';
import { Link } from '../router';
import { useTheme } from '../theme';
import styles from './ElementGlossary.module.css';

/**
 * Every element of an example written out, in the order it appears: what it is, what people call it, and the
 * terms and values to brief a coding tool with; an element's main part also says what each platform calls it and
 * which elements suit some situations better. Each one can go into the brief. Color values follow the theme in
 * use, like the balloons. An element from the Elements tab lists its parts.
 */
export function ElementGlossary({ example }: { example: LibraryExample }) {
  const id = useId();
  const theme = useTheme();
  const { name, specs } = example;
  const parts = example.platform === 'elements';
  const target = useLinkedPart();

  return (
    <section className={styles.section} aria-labelledby="glossary-title">
      <p className={styles.kicker}>{parts ? '[ Parts ]' : '[ Elements ]'}</p>
      <h2 id="glossary-title" className={styles.title}>
        {parts ? `${specs.length} parts of ${name}` : `${specs.length} elements in ${name}`}
      </h2>
      <ol className={styles.list}>
        {specs.map((spec) => (
          <li
            key={spec.id}
            id={`part-${spec.id}`}
            className={styles.entry}
            data-linked={target === spec.id || undefined}
          >
            <div className={styles.head}>
              <div>
                <h3 id={`${id}${spec.id}`} className={styles.name}>
                  {spec.name}
                  {spec.htmlTag && <code className={styles.tag}>{spec.htmlTag}</code>}
                </h3>
                {spec.variant && <p className={styles.variant}>{spec.variant}</p>}
              </div>
              <AddToBrief example={example} specId={spec.id} describedBy={`${id}${spec.id}`} />
            </div>
            <p className={styles.summary}>{spec.summary}</p>
            {spec.aliases.length > 0 && (
              <p className={styles.aliases}>
                <span>Also called</span>
                {spec.aliases.map((alias) => (
                  <span key={alias} className={styles.alias}>
                    “{alias}”
                  </span>
                ))}
              </p>
            )}
            <dl className={styles.concepts}>
              {spec.concepts.map((concept) => (
                <div key={concept.term} className={styles.concept}>
                  <dt>
                    <span className={styles.kind}>{concept.kind === 'appearance' ? 'Look' : 'Behavior'}</span>
                    <code className={styles.term}>{concept.term}</code>
                    {concept.value && <code className={styles.value}>{valueFor(concept.value, theme)}</code>}
                  </dt>
                  <dd>{concept.plain}</dd>
                </div>
              ))}
            </dl>
            <PlatformNames spec={spec} />
            <Alternatives spec={spec} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * The part a link points at (`#part-<id>`, as search results link to parts inside an example): brought into view and
 * marked for a moment once the list is there, which for a site is after its window has loaded.
 */
function useLinkedPart() {
  const [target, setTarget] = useState(() =>
    window.location.hash.startsWith('#part-') ? window.location.hash.slice('#part-'.length) : null,
  );
  useEffect(() => {
    if (!target) return;
    document.getElementById(`part-${target}`)?.scrollIntoView({ block: 'start' });
    const timer = window.setTimeout(() => setTarget(null), 2400);
    return () => window.clearTimeout(timer);
  }, [target]);
  return target;
}

/** What iOS, Android and the web call the element, each with what a developer builds it with there. */
function PlatformNames({ spec }: { spec: UiElementSpec }) {
  const platforms = platformNamesOf(spec);
  if (platforms.length === 0) return null;
  return (
    <div className={styles.more}>
      <h4 className={styles.moreTitle}>By platform</h4>
      <dl className={styles.platforms}>
        {platforms.map(({ platform, label, name, api }) => (
          <div key={platform} className={styles.platform}>
            <dt>{label}</dt>
            <dd>
              {name}
              <code className={styles.api}>{api}</code>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Elements that suit some situations better, each with when and a link to its page. */
function Alternatives({ spec }: { spec: UiElementSpec }) {
  // One that left the library is left out, rather than linking to a page that isn't there
  const alternatives = (spec.useInstead ?? []).flatMap(({ element, when }) => {
    const other = findExample('elements', element);
    return other ? [{ other, when }] : [];
  });
  if (alternatives.length === 0) return null;
  return (
    <div className={styles.more}>
      <h4 className={styles.moreTitle}>Use instead</h4>
      <ul className={styles.alternatives}>
        {alternatives.map(({ other, when }) => (
          <li key={other.id}>
            <Link href={`/app/elements/${other.id}`}>{other.name}</Link>
            <span className={styles.when}>{when}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
