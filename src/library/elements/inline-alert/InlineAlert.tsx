import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './InlineAlert.module.css';

type Tone = 'info' | 'success' | 'warning' | 'error';

type Message = { tone: Tone; title: string; text: string; action?: string };

/** What the page has to say: about the card in the payment section, about the email under its field. */
const MESSAGES = {
  expiring: {
    tone: 'warning',
    title: 'Your card expires this month',
    text: 'Update it to keep your plan running.',
    action: 'Update card',
  },
  updated: { tone: 'success', title: 'Card updated', text: 'We’ll charge •••• 8210 from now on.' },
  failed: {
    tone: 'error',
    title: 'Couldn’t save the email',
    text: 'Check your connection and try again.',
    action: 'Try again',
  },
  confirm: {
    tone: 'info',
    title: 'Confirm the new address',
    text: 'We sent a link to ops@fernhill.co.',
    action: 'Resend link',
  },
} satisfies Record<string, Message>;

type Key = keyof typeof MESSAGES;

/** An alert's place in the page: the message it holds, and whether it's open (closed, it folds away). */
type Slot = { message: Key; open: boolean };

/** Where the pointer is: off to the side, on a link or button the story clicks. */
type Spot = 'rest' | 'update' | 'dismiss' | 'save' | 'retry';

/**
 * One beat of the loop: where the pointer is and whether it's pressing, the payment section's alert and the email's,
 * whether the new card is in, whether the email is being saved, and how long the beat lasts. `dip` fades the page out
 * to start over.
 */
type Step = {
  pointer: Spot;
  payment: Slot;
  email: Slot;
  newCard?: boolean;
  saving?: boolean;
  press?: boolean;
  dip?: boolean;
  ms: number;
};

const EXPIRING: Slot = { message: 'expiring', open: true };
const UPDATED: Slot = { message: 'updated', open: true };
const NO_ERROR: Slot = { message: 'failed', open: false };

/**
 * The card is about to expire: a warning in the payment section. The pointer clicks Update card; the card changes and
 * the warning turns into a success, which the pointer dismisses. Then it saves the billing email, the save fails and
 * an error opens under the field; Try again goes through, and the error turns into a note to confirm the address.
 */
const STEPS: Step[] = [
  { pointer: 'rest', payment: EXPIRING, email: NO_ERROR, ms: 1300 },
  { pointer: 'update', payment: EXPIRING, email: NO_ERROR, ms: 700 },
  { pointer: 'update', payment: EXPIRING, email: NO_ERROR, press: true, ms: 120 },
  { pointer: 'update', payment: UPDATED, email: NO_ERROR, newCard: true, ms: 1500 },
  { pointer: 'dismiss', payment: UPDATED, email: NO_ERROR, newCard: true, ms: 550 },
  { pointer: 'dismiss', payment: UPDATED, email: NO_ERROR, newCard: true, press: true, ms: 120 },
  { pointer: 'dismiss', payment: { message: 'updated', open: false }, email: NO_ERROR, newCard: true, ms: 550 },
  { pointer: 'save', payment: { message: 'updated', open: false }, email: NO_ERROR, newCard: true, ms: 650 },
  {
    pointer: 'save',
    payment: { message: 'updated', open: false },
    email: NO_ERROR,
    newCard: true,
    press: true,
    ms: 120,
  },
  {
    pointer: 'save',
    payment: { message: 'updated', open: false },
    email: NO_ERROR,
    newCard: true,
    saving: true,
    ms: 750,
  },
  {
    pointer: 'save',
    payment: { message: 'updated', open: false },
    email: { message: 'failed', open: true },
    newCard: true,
    ms: 1500,
  },
  {
    pointer: 'retry',
    payment: { message: 'updated', open: false },
    email: { message: 'failed', open: true },
    newCard: true,
    ms: 550,
  },
  {
    pointer: 'retry',
    payment: { message: 'updated', open: false },
    email: { message: 'failed', open: true },
    newCard: true,
    press: true,
    ms: 120,
  },
  {
    pointer: 'retry',
    payment: { message: 'updated', open: false },
    email: { message: 'failed', open: true },
    newCard: true,
    saving: true,
    ms: 650,
  },
  {
    pointer: 'rest',
    payment: { message: 'updated', open: false },
    email: { message: 'confirm', open: true },
    newCard: true,
    ms: 1900,
  },
  {
    pointer: 'rest',
    payment: { message: 'updated', open: false },
    email: { message: 'confirm', open: true },
    newCard: true,
    dip: true,
    ms: 320,
  },
];

/** Reduced motion: the warning by the card, the pointer on its Update card. */
const FINAL: Step = { pointer: 'update', payment: EXPIRING, email: NO_ERROR, ms: 0 };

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
 * Whether the pointer is over a link or a button, where the arrow turns into a pointing hand. A link goes once it's
 * clicked, when its message changes to one without it, or folds away with its alert.
 */
function overLink(step: Step) {
  const hasAction = (slot: Slot) => slot.open && 'action' in MESSAGES[slot.message];
  if (step.pointer === 'update') return hasAction(step.payment);
  if (step.pointer === 'retry') return hasAction(step.email);
  if (step.pointer === 'dismiss') return step.payment.open;
  return step.pointer === 'save';
}

/**
 * Puts the drawn pointer on what it's pointing at: the element marked with the spot in `data-spot`, measured against
 * the page, so it lands right however the text wraps; off to the side when it rests. Measured again when the tile
 * resizes. A link that goes once it's clicked (its message changed) leaves the pointer where it was. The transition
 * switches on once the first place is set, so the pointer doesn't fly in from the corner on load.
 */
function usePointer(page: RefObject<HTMLDivElement | null>, spot: Spot) {
  useLayoutEffect(() => {
    const node = page.current;
    if (!node) return;
    const place = () => {
      const box = node.getBoundingClientRect();
      // In case the tile is drawn scaled: positions are set in the page's own pixels
      const scale = box.width / node.offsetWidth || 1;
      if (spot === 'rest') {
        node.style.setProperty('--px', `${Math.round(node.offsetWidth * 0.78)}px`);
        node.style.setProperty('--py', `${Math.round(node.offsetHeight - 54)}px`);
        return;
      }
      const target = node.querySelector(`[data-spot="${spot}"]`);
      if (!target) return;
      const rect = target.getBoundingClientRect();
      // A little way into the target and low on it, so the hand below the fingertip leaves the label readable
      const x = (rect.left - box.left + Math.min(rect.width / 2, 24 * scale)) / scale;
      const y = (rect.top - box.top + rect.height * 0.7) / scale;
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

/** The tone's symbol, on a 16px grid: an i in a circle, a check, a warning triangle, an x in a circle. */
function ToneIcon({ tone }: { tone: Tone }) {
  return (
    <svg className={styles.icon} viewBox="0 0 16 16" aria-hidden="true" data-inspect="inline-alert-icon">
      {tone === 'info' && (
        <>
          <circle cx="8" cy="8" r="6.5" />
          <path d="M8 7.25v4M8 4.75v.01" />
        </>
      )}
      {tone === 'success' && (
        <>
          <circle cx="8" cy="8" r="6.5" />
          <path d="m5.25 8.25 1.9 1.9 3.6-3.9" />
        </>
      )}
      {tone === 'warning' && <path d="M8 1.9 14.6 13.4H1.4zM8 6.4v3.3M8 11.6v.01" />}
      {tone === 'error' && (
        <>
          <circle cx="8" cy="8" r="6.5" />
          <path d="m5.75 5.75 4.5 4.5m0-4.5-4.5 4.5" />
        </>
      )}
    </svg>
  );
}

/**
 * An alert in its place on the page. It folds open and shut (closed, it takes no room and can't be pointed at), and
 * changes tone in place when its message does. `spots` names the action link and the close button for the pointer.
 */
function Alert({ slot, spots }: { slot: Slot; spots: { action?: Spot; dismiss?: Spot } }) {
  const message: Message = MESSAGES[slot.message];
  return (
    <div className={styles.slot} data-open={slot.open || undefined}>
      <div className={styles.fold}>
        {/* No live region here: the loop would read the messages out again every few seconds */}
        <div className={styles.alert} data-tone={message.tone} data-inspect="inline-alert">
          <ToneIcon tone={message.tone} />
          <span className={styles.content}>
            <strong className={styles.title} data-inspect="inline-alert-title">
              {message.title}
            </strong>
            <span className={styles.text} data-inspect="inline-alert-text">
              {message.text}
            </span>
            {message.action && (
              <a className={styles.action} data-spot={spots.action} data-inspect="inline-alert-action">
                {message.action}
              </a>
            )}
          </span>
          <span className={styles.dismiss} data-spot={spots.dismiss} data-inspect="inline-alert-dismiss">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m4.5 4.5 7 7m0-7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}

const NAV = ['Profile', 'Account', 'Billing', 'Notifications', 'Security'];

/**
 * Inline alert: a billing settings page in the code host's idiom, with a message set right in the section it's about:
 * an icon, a title, a line of text, an action link and a close button, in four tones. The loop: a warning that the
 * card expires; Update card turns it into a success, dismissed; saving the billing email fails with an error under
 * the field, and Try again turns it into a note to confirm the new address.
 */
export function InlineAlert() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const page = useRef<HTMLDivElement>(null);
  usePointer(page, step.pointer);
  const link = overLink(step);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-pointer={step.pointer}
      data-press={step.press || undefined}
      data-dip={step.dip || undefined}
      data-paused={!playing || undefined}
    >
      <div ref={page} className={styles.page}>
        <nav className={styles.nav}>
          {NAV.map((item) => (
            <span key={item} className={styles.navItem} aria-current={item === 'Billing' ? 'page' : undefined}>
              {item}
            </span>
          ))}
        </nav>

        <div className={styles.settings}>
          <h2 className={styles.heading}>Billing</h2>

          <section className={styles.section}>
            <h3 className={styles.label}>Payment method</h3>
            <Alert slot={step.payment} spots={{ action: 'update', dismiss: 'dismiss' }} />
            <div className={styles.card} data-new={step.newCard || undefined}>
              <svg className={styles.cardIcon} viewBox="0 0 28 20" aria-hidden="true">
                <rect x="0.75" y="0.75" width="26.5" height="18.5" rx="3" />
                <path d="M0.75 6h26.5M4.5 14.5h6" />
              </svg>
              <span className={styles.cardText}>
                <span className={styles.number}>•••• {step.newCard ? '8210' : '4417'}</span>
                <span className={styles.expiry}>Expires {step.newCard ? '09/29' : '11/26'}</span>
              </span>
              <span className={styles.badge}>Default</span>
            </div>
          </section>

          <section className={styles.section}>
            <h3 className={styles.label}>Billing email</h3>
            <div className={styles.emailRow}>
              <span className={styles.field}>ops@fernhill.co</span>
              <span className={styles.button} data-spot="save" data-saving={step.saving || undefined}>
                {step.saving ? 'Saving…' : 'Save'}
              </span>
            </div>
            <Alert slot={step.email} spots={{ action: 'retry' }} />
          </section>

          <section className={`${styles.section} ${styles.plan}`}>
            <h3 className={styles.label}>Plan</h3>
            <div className={styles.card}>
              <span className={styles.cardText}>
                <span className={styles.number}>Team</span>
                <span className={styles.expiry}>4 members · $48 a month · next invoice Dec 1</span>
              </span>
            </div>
          </section>
        </div>

        <span className={styles.pointer} data-link={link || undefined}>
          <svg className={styles.arrow} viewBox="0 0 14 20">
            <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
          </svg>
          <svg className={styles.hand} viewBox="0 0 24 24">
            <path d="M8.5 3.5a1.5 1.5 0 0 1 3 0V10a1.5 1.5 0 0 1 3 0v.5a1.5 1.5 0 0 1 3 0v.8a1.25 1.25 0 0 1 2.5 0V16a6 6 0 0 1-6 6h-1.6a5 5 0 0 1-4.1-2.1l-3.7-4.5a1.6 1.6 0 0 1 2.4-2.1l1.5 1.3z" />
            <path d="M11.5 10v3.2M14.5 10.5v2.7M17.5 11.3v2.2" />
          </svg>
        </span>
      </div>
    </div>
  );
}
