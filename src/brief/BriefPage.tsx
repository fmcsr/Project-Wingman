import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { CSSProperties, Ref } from 'react';
import { flushSync } from 'react-dom';
import { ButtonLink } from '../landing/ButtonLink';
import { MOTION_TONE_ORDER, MOTION_TONES } from '../motion';
import type { MotionTone } from '../motion';
import { Link, useDocumentTitle } from '../router';
import { briefToMarkdown, hasMotion } from './briefMarkdown';
import {
  clearBrief,
  GOAL_MAX_LENGTH,
  moveInBrief,
  NOTE_MAX_LENGTH,
  removeFromBrief,
  removeMissingFromBrief,
  setBriefGoal,
  setBriefMotion,
  setBriefNote,
  useBrief,
  useBriefItems,
  useBriefSaved,
} from './briefStore';
import type { ResolvedItem } from './briefStore';
import styles from './BriefPage.module.css';

/**
 * The brief: what the user is building and the elements they picked in the library, turned into Markdown an AI
 * coding tool can follow. It's kept in this browser and the Markdown updates as you type.
 */
export function BriefPage() {
  useDocumentTitle('Brief · Project Wingman');
  const { goal, items: saved, motion } = useBrief();
  const items = useBriefItems();
  const isSaved = useBriefSaved();
  const markdown = useMemo(() => briefToMarkdown(goal, items, motion), [goal, items, motion]);
  const emptyTitle = useRef<HTMLHeadingElement>(null);
  const elementsTitle = useRef<HTMLHeadingElement>(null);
  // Saved items whose example or element is no longer in the library are left out of the list and the Markdown
  const missing = saved.length - items.length;

  return (
    <div className={`container ${styles.page}`}>
      <header className={styles.header}>
        <p className={styles.kicker}>[ Brief ]</p>
        <h1 className={styles.title} tabIndex={-1}>
          Your brief <span className={styles.muted}>for AI coding tools</span>
        </h1>
        <p className={styles.lead}>
          Pick elements in the library, say what you're building, and copy a brief that Claude Code, Cursor or any AI
          coding tool can follow.
        </p>
      </header>

      {missing > 0 && (
        <MissingNotice
          count={missing}
          onRemoved={() => (items.length > 0 ? elementsTitle.current : emptyTitle.current)?.focus()}
        />
      )}

      {items.length === 0 ? (
        <EmptyState titleRef={emptyTitle} />
      ) : (
        <div className={styles.layout}>
          <div className={styles.editor}>
            <GoalField goal={goal} />
            {hasMotion(items) && <MotionField motion={motion} />}
            <ItemList items={items} titleRef={elementsTitle} onEmptied={() => emptyTitle.current?.focus()} />
          </div>
          <Preview markdown={markdown} />
        </div>
      )}

      {!isSaved && (
        <p className={styles.unsaved} role="alert">
          <strong>Your brief couldn't be saved in this browser.</strong> Its storage may be full or turned off, so your
          latest changes will be lost when you close this tab.
          {items.length > 0 && ' Copy or download the brief to keep them.'}
        </p>
      )}
    </div>
  );
}

type MissingNoticeProps = {
  count: number;
  /** Called once they're removed and the notice is gone. */
  onRemoved: () => void;
};

/**
 * Says how many saved elements are left out because their example or element is no longer in the library (renamed
 * in a later version), and removes them from the saved brief.
 */
function MissingNotice({ count, onRemoved }: MissingNoticeProps) {
  const textId = useId();
  const one = count === 1;

  // The notice goes, the focused button with it, so focus moves on to the elements or the empty state
  const remove = () => {
    flushSync(() => removeMissingFromBrief());
    onRemoved();
  };

  return (
    <div className={styles.notice}>
      <p id={textId}>
        {one ? 'An element you added is' : `${count} elements you added are`} no longer in the library, so{' '}
        {one ? "it's" : "they're"} left out of the brief.
      </p>
      <button
        type="button"
        className={`${styles.textButton} ${styles.strong}`}
        onClick={remove}
        aria-describedby={textId}
      >
        Remove {one ? 'it' : 'them'}
      </button>
    </div>
  );
}

function EmptyState({ titleRef }: { titleRef: Ref<HTMLHeadingElement> }) {
  return (
    <div className={styles.empty}>
      {/* Focus lands here when the last element is removed or the brief is cleared: the button that had it is gone */}
      <h2 ref={titleRef} className={styles.emptyTitle} tabIndex={-1}>
        Your brief is empty
      </h2>
      <p className={styles.emptyText}>
        Open an example in the library and choose <strong>Add to brief</strong> on any element, in its pinned
        explanation or in the element list next to it.
      </p>
      <div className={styles.emptyActions}>
        <ButtonLink href="/app/mobile" variant="primary" size="sm">
          Browse apps
        </ButtonLink>
        <ButtonLink href="/app/web" size="sm">
          Browse websites
        </ButtonLink>
        <ButtonLink href="/app/watch" size="sm">
          Browse watch apps
        </ButtonLink>
        <ButtonLink href="/app/elements" size="sm">
          Browse elements
        </ButtonLink>
      </div>
    </div>
  );
}

function GoalField({ goal }: { goal: string }) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        What are you building?
      </label>
      <textarea
        id={id}
        className={styles.textarea}
        rows={3}
        value={goal}
        maxLength={GOAL_MAX_LENGTH}
        onChange={(event) => setBriefGoal(event.target.value)}
        placeholder="e.g. A pricing page for our SaaS: a sticky navbar, three plan cards and an FAQ."
        aria-describedby={`${id}hint`}
      />
      <p id={`${id}hint`} className={styles.hint}>
        Optional. A sentence or two of context helps the tool make the right calls.
      </p>
    </div>
  );
}

/**
 * The motion language for the brief's elements, shown once it has an element about motion: Calm, Snappy or Playful.
 * The thumb slides to the choice on Wingman's own spring.
 */
function MotionField({ motion }: { motion: MotionTone }) {
  const id = useId();
  return (
    <fieldset className={styles.motionField}>
      <legend className={styles.label}>How should it move?</legend>
      <div className={styles.segmented} style={{ '--index': MOTION_TONE_ORDER.indexOf(motion) } as CSSProperties}>
        {MOTION_TONE_ORDER.map((tone) => (
          <label key={tone} className={styles.segment}>
            <input
              type="radio"
              name={id}
              value={tone}
              checked={motion === tone}
              onChange={() => setBriefMotion(tone)}
              aria-describedby={`${id}hint`}
            />
            {MOTION_TONES[tone].name}
          </label>
        ))}
      </div>
      <p id={`${id}hint`} className={styles.hint}>
        {MOTION_TONES[motion].description} Every element that moves gets the same spring and timing.
      </p>
    </fieldset>
  );
}

type ItemListProps = {
  items: ResolvedItem[];
  /** The list's heading, which takes focus when the elements left out above it are removed. */
  titleRef: Ref<HTMLHeadingElement>;
  /** Called once the last element is gone, removed or cleared, and the empty state shows. */
  onEmptied: () => void;
};

function ItemList({ items, titleRef, onEmptied }: ItemListProps) {
  const [confirming, setConfirming] = useState(false);
  const clearRef = useRef<HTMLButtonElement>(null);
  const removeButtons = useRef(new Map<string, HTMLButtonElement>());

  // The question replaces the button, so focus moves to Cancel and comes back when it's answered with Cancel
  const cancel = () => {
    flushSync(() => setConfirming(false));
    clearRef.current?.focus();
  };

  // Clearing takes the list away, the focused Clear button with it, so focus moves to the empty state
  const clear = () => {
    flushSync(() => clearBrief());
    onEmptied();
  };

  // Removing takes the row away, its focused button with it. Apply the removal right away, then move focus to the
  // next element's Remove button, the previous one's after the last element, or the empty state after the only one
  const remove = (key: string) => {
    const index = items.findIndex((resolved) => resolved.key === key);
    const neighbour = items[index + 1] ?? items[index - 1];
    flushSync(() => removeFromBrief(key));
    if (neighbour) removeButtons.current.get(neighbour.key)?.focus();
    else onEmptied();
  };

  return (
    <section aria-labelledby="brief-elements">
      <div className={styles.listHead}>
        <h2 ref={titleRef} id="brief-elements" className={styles.sectionTitle} tabIndex={-1}>
          Elements <span className={styles.count}>{items.length}</span>
        </h2>
        {confirming ? (
          <div className={styles.confirm}>
            <span>Clear the whole brief?</span>
            <button type="button" className={`${styles.textButton} ${styles.danger}`} onClick={clear}>
              Clear
            </button>
            <button type="button" className={styles.textButton} onClick={cancel} autoFocus>
              Cancel
            </button>
          </div>
        ) : (
          <button ref={clearRef} type="button" className={styles.textButton} onClick={() => setConfirming(true)}>
            Clear brief
          </button>
        )}
      </div>
      <ol className={styles.list}>
        {items.map((resolved, index) => (
          <Item
            key={resolved.key}
            resolved={resolved}
            index={index}
            last={index === items.length - 1}
            onRemove={() => remove(resolved.key)}
            removeRef={(button) => {
              if (button) removeButtons.current.set(resolved.key, button);
              else removeButtons.current.delete(resolved.key);
            }}
          />
        ))}
      </ol>
    </section>
  );
}

type ItemProps = {
  resolved: ResolvedItem;
  index: number;
  last: boolean;
  onRemove: () => void;
  /** Receives the Remove button, so the list can move focus to it when a neighbour is removed. */
  removeRef: Ref<HTMLButtonElement>;
};

function Item({ resolved, index, last, onRemove, removeRef }: ItemProps) {
  const { key, item, example, spec } = resolved;
  const noteId = useId();
  const upRef = useRef<HTMLButtonElement>(null);
  const downRef = useRef<HTMLButtonElement>(null);

  const move = (offset: -1 | 1) => {
    // Reordering can move the row in the DOM or turn its arrow off, either of which drops focus. Apply the move
    // right away, then put focus back on the same arrow (or the other one once the row reaches the end).
    flushSync(() => moveInBrief(key, offset));
    const [same, other] = offset === -1 ? [upRef.current, downRef.current] : [downRef.current, upRef.current];
    (same && !same.disabled ? same : other)?.focus();
  };

  return (
    <li className={styles.item}>
      <div className={styles.itemHead}>
        <span className={styles.index} aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className={styles.itemTitle}>
          <h3 className={styles.itemName}>
            {spec.name}
            {spec.htmlTag && <code className={styles.tag}>{spec.htmlTag}</code>}
          </h3>
          <p className={styles.itemMeta}>
            {spec.variant && `${spec.variant} · `}from{' '}
            <Link href={`/app/${example.platform}/${example.id}`}>{example.name}</Link>
          </p>
        </div>
        <div className={styles.itemActions}>
          <button
            ref={upRef}
            type="button"
            className={styles.iconButton}
            disabled={index === 0}
            onClick={() => move(-1)}
            aria-label={`Move ${spec.name} up`}
          >
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="m4 10 4-4 4 4" />
            </svg>
          </button>
          <button
            ref={downRef}
            type="button"
            className={styles.iconButton}
            disabled={last}
            onClick={() => move(1)}
            aria-label={`Move ${spec.name} down`}
          >
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </button>
          <button
            ref={removeRef}
            type="button"
            className={styles.iconButton}
            onClick={onRemove}
            aria-label={`Remove ${spec.name}`}
          >
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
            </svg>
          </button>
        </div>
      </div>
      {/* Named after its element too, so tabbing from note to note tells them apart: "Note for Tab bar (optional)" */}
      <label htmlFor={noteId} className={styles.noteLabel}>
        Note<span className="sr-only"> for {spec.name}</span> <span className={styles.optional}>(optional)</span>
      </label>
      <textarea
        id={noteId}
        className={styles.textarea}
        rows={2}
        value={item.note}
        maxLength={NOTE_MAX_LENGTH}
        onChange={(event) => setBriefNote(key, event.target.value)}
        placeholder="Anything that should differ from the example? e.g. Use our brand color"
      />
    </li>
  );
}

type CopyState = 'idle' | 'copied' | 'failed';

function Preview({ markdown }: { markdown: string }) {
  const [copy, setCopy] = useState<CopyState>('idle');

  useEffect(() => {
    if (copy === 'idle') return;
    const timer = window.setTimeout(() => setCopy('idle'), copy === 'copied' ? 2000 : 6000);
    return () => window.clearTimeout(timer);
  }, [copy]);

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopy('copied');
    } catch {
      setCopy('failed');
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ui-brief.md';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className={styles.preview} aria-labelledby="brief-markdown">
      <div className={styles.previewHead}>
        <h2 id="brief-markdown" className={styles.sectionTitle}>
          Markdown
        </h2>
        <div className={styles.previewActions}>
          <button type="button" className={styles.secondary} onClick={download}>
            Download .md
          </button>
          <button type="button" className={styles.primary} onClick={copyBrief}>
            {copy === 'copied' ? (
              <>
                <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                  <path d="m3.5 8.5 3 3 6-7" pathLength={1} className={styles.draw} />
                </svg>
                Copied
              </>
            ) : (
              'Copy brief'
            )}
          </button>
        </div>
      </div>
      {/* Focusable so keyboard users can scroll it */}
      <pre className={styles.code} tabIndex={0} aria-label="The brief in Markdown">
        <code>{markdown}</code>
      </pre>
      <p className={styles.status} role="status">
        {copy === 'copied' && 'Copied. Paste it into your coding tool.'}
        {copy === 'failed' && "Couldn't copy. Select the text above and copy it instead."}
      </p>
    </section>
  );
}
