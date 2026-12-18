import { AddToBrief } from '../brief/AddToBrief';
import { platformNamesOf } from '../catalog';
import { platformLabel } from '../library';
import { Link } from '../router';
import { alternativesOf, partHref } from '../search';
import type { PartHit } from '../search';
import styles from './SearchAnswer.module.css';

const PLATFORM_LABELS: Record<string, string> = { ios: 'iOS', android: 'Android', web: 'the web' };

/**
 * When the search used another word for the thing, says so: "popup" is the modal, "Sheet" is what iOS calls a
 * bottom sheet. Searching for the name itself needs no note.
 */
function renamedNote({ reason }: PartHit, query: string, name: string) {
  const [kind, platform] = reason.kind.split(':');
  if (kind === 'alias') {
    return (
      <>
        You searched for “{query.trim()}”: its name is <strong>{name}</strong>.
      </>
    );
  }
  if (kind === 'platform') {
    return (
      <>
        “{reason.text}” is what {PLATFORM_LABELS[platform] ?? platform} calls it.
      </>
    );
  }
  if (kind === 'api') {
    return (
      <>
        <code>{reason.text}</code> is how {PLATFORM_LABELS[platform] ?? platform} builds it.
      </>
    );
  }
  return null;
}

/**
 * The best match for a search, above the results: what the thing is called (in a sentence, when the search used
 * another word for it), what it is, what each platform calls it, which elements suit some situations better, and
 * where else in the library it shows up. People who search for the wrong thing see what they need here.
 */
export function SearchAnswer({ answer, seenIn, query }: { answer: PartHit; seenIn: PartHit[]; query: string }) {
  const { example, spec, main } = answer.item;
  const platforms = platformNamesOf(spec);
  const alternatives = alternativesOf(spec);
  const note = renamedNote(answer, query, spec.name);
  const matched = answer.reason.kind.split(':')[1];

  return (
    <section className={styles.answer} aria-labelledby="search-answer-title">
      <p className={styles.kicker}>[ Best match ]</p>
      <div className={styles.head}>
        <h2 id="search-answer-title" className={styles.name}>
          <Link href={partHref(answer.item)}>{spec.name}</Link>
        </h2>
        <span className={styles.where}>
          {main
            ? `Element · ${example.category}`
            : `In ${example.name} · ${platformLabel(example.platform)}`}
        </span>
      </div>
      {note && <p className={styles.note}>{note}</p>}
      <p className={styles.summary}>{spec.summary}</p>

      {platforms.length > 0 && (
        <dl className={styles.platforms}>
          {platforms.map(({ platform, label, name, api }) => (
            <div key={platform} className={styles.platform} data-matched={platform === matched || undefined}>
              <dt>{label}</dt>
              <dd>
                {name}
                <code className={styles.api}>{api}</code>
              </dd>
            </div>
          ))}
        </dl>
      )}

      {alternatives.length > 0 && (
        <div className={styles.more}>
          <h3 className={styles.moreTitle}>Not quite it?</h3>
          <ul className={styles.alternatives}>
            {alternatives.map(({ other, when }) => (
              <li key={other.id}>
                <Link href={`/app/elements/${other.id}`}>{other.name}</Link>
                <span className={styles.when}>{when}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={styles.footer}>
        {seenIn.length > 0 && (
          <p className={styles.seen}>
            Seen in{' '}
            {seenIn.map((hit, index) => (
              <span key={`${hit.item.example.platform}/${hit.item.example.id}`}>
                {index > 0 && ', '}
                <Link href={partHref(hit.item)}>{hit.item.example.name}</Link>
              </span>
            ))}
          </p>
        )}
        <div className={styles.actions}>
          <Link href={partHref(answer.item)} className={styles.open}>
            {main ? 'Open element' : `Open in ${example.name}`}
          </Link>
          <AddToBrief example={example} specId={spec.id} describedBy="search-answer-title" />
        </div>
      </div>
    </section>
  );
}
