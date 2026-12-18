import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import styles from './WalletCardStack.module.css';

/** Marks on a 24px grid, drawn in the card's ink; strokes or fills come from the stylesheet. */
const MARKS = {
  // Two swells, for a bank by the sea
  harbor: <path className={styles.markStroke} d="M3 9.5c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0M3 14.5c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0" />,
  // A leaf with its vein cut out
  linden: (
    <>
      <path d="M4.5 19.5C4.5 10.6 9.6 4.5 19.5 4.5c0 9.9-6.1 15-15 15z" />
      <path className={styles.markCut} d="M4.5 19.5 13 11" />
    </>
  ),
  // The Vault mark: a V with flat-cut tops, as the library's banking app draws it
  vault: <path d="M3.5 4h4.6L12 15.2 15.9 4h4.6L14.3 20.5h-4.6z" />,
  // A tram seen from the front: its window and lamps cut out, its two feet on the rail
  cityline: (
    <>
      <rect x="5" y="3" width="14" height="14.5" rx="3" />
      <rect className={styles.markHole} x="7.6" y="6" width="8.8" height="4.4" rx="1" />
      <circle className={styles.markHole} cx="8.9" cy="14" r="1.2" />
      <circle className={styles.markHole} cx="15.1" cy="14" r="1.2" />
      <path className={styles.markStroke} d="M8.5 18.5l-1.6 2.2M15.5 18.5l1.6 2.2" />
    </>
  ),
  // A coffee bean
  ember: (
    <>
      <ellipse cx="12" cy="12" rx="6.2" ry="8.4" />
      <path className={styles.markCut} d="M12.6 3.8c-2.4 2.7-2.4 5.5 0 8.2s2.4 5.5 0 8.2" />
    </>
  ),
};

type Card = {
  id: string;
  name: string;
  /** What the card's top edge shows on the right: the kind of card, or a balance for transit and store cards. */
  label: string;
  mark: ReactNode;
  tone: string;
  /** The last four digits, on cards whose whole face can show. */
  number?: string;
};

/** The wallet, top to bottom: payment cards, then a transit card and a store card, and a second Vault card in front. */
const CARDS: Card[] = [
  { id: 'harbor', name: 'Harbor', label: 'Credit', mark: MARKS.harbor, tone: 'harbor' },
  { id: 'linden', name: 'Linden', label: 'Debit', mark: MARKS.linden, tone: 'linden' },
  { id: 'everyday', name: 'Vault', label: 'Everyday', mark: MARKS.vault, tone: 'vault', number: '4821' },
  { id: 'cityline', name: 'Cityline', label: '$18.40', mark: MARKS.cityline, tone: 'cityline' },
  { id: 'ember', name: 'Ember Coffee', label: '320 pts', mark: MARKS.ember, tone: 'ember' },
  { id: 'online', name: 'Vault', label: 'Online', mark: MARKS.vault, tone: 'sand', number: '2270' },
];

/** The card the finger taps: the Everyday card, third from the top. */
const PICKED = 2;

/** Where each card goes in the pile: the front card is the last one, and each card before it sits one step further back. */
const PILE_DEPTH = CARDS.map((_, index) => {
  if (index === PICKED) return 0;
  const after = CARDS.slice(index + 1).filter((__, offset) => index + 1 + offset !== PICKED).length;
  return after;
});

/** Category glyphs on a 24px grid, white on the transaction's color, as Wallet shows merchants without a logo. */
const CATEGORY = {
  food: 'M8 3.5v6.8a2 2 0 0 1-2 2M8 3.5v17M5 3.5v5.6a3 3 0 0 0 3 3M11 3.5v5.6a3 3 0 0 1-3 3M16.5 20.5V3.5c2 1 3 3.6 3 6.4s-1.2 4-3 4',
  ride: 'M5 16.5v-4.2l1.8-4.6a2 2 0 0 1 1.9-1.2h6.6a2 2 0 0 1 1.9 1.2l1.8 4.6v4.2M4.5 12.5h15M5 16.5h14M7 16.5v2M17 16.5v2M7.6 14.4h.1M16.3 14.4h.1',
  music: 'M9.5 17.5V6l9-2v11.5M9.5 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM18.5 15.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
};

/** The Everyday card's latest payments: the library's own apps, newest first. */
const TRANSACTIONS = [
  { merchant: 'Munch', detail: 'Pending · Just now', amount: '$18.40', glyph: CATEGORY.food, tone: 'food' },
  { merchant: 'Hail', detail: 'Today, 9:12 AM', amount: '$12.75', glyph: CATEGORY.ride, tone: 'ride' },
  { merchant: 'Tempo', detail: 'Yesterday', amount: '$10.99', glyph: CATEGORY.music, tone: 'music' },
];

/** Where the finger touches: the Everyday card's top edge in the stack, or the pile at the bottom. */
type Touch = 'card' | 'pile';

/**
 * One beat of the loop: whether a card is open (picked out of the stack, the rest in the pile), where the finger is
 * and whether it's down (it shows only then, and moves only while it's lifted), and how long the beat lasts.
 */
type Step = { open?: boolean; finger: Touch; down?: boolean; ms: number };

/**
 * The stack rests; a finger taps the Everyday card's top edge, and the card slides up to the top while the others
 * drop into a pile at the bottom and the card's balance and latest transactions fade in. After a while the finger
 * taps the pile, and every card goes back to its place in the stack.
 */
const STEPS: Step[] = [
  { finger: 'card', ms: 1500 },
  { finger: 'card', down: true, ms: 240 },
  { finger: 'card', open: true, ms: 3000 },
  { finger: 'pile', open: true, down: true, ms: 240 },
  { finger: 'pile', ms: 1700 },
];

/** The still picture: the Everyday card open, its details under it and the other cards in the pile. */
const FINAL: Step = { finger: 'pile', open: true, ms: 0 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing]);

  return final ? FINAL : STEPS[index];
}

/**
 * Wallet card stack: the cards in an iOS Wallet-style app on an iPhone screen (on a squarer picture, the top of a
 * phone). The cards overlap so only their top edges show, each with its name and kind, and the front one shows whole.
 * A tap on a card's edge slides that card up to the top while the others collapse into a short pile at the bottom,
 * and the card's balance and latest transactions appear between them; a tap on the pile puts every card back.
 */
export function WalletCardStack() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-open={step.open || undefined}
      data-finger={step.finger}
      data-down={step.down || undefined}
    >
      <div className={styles.screen}>
        <div className={styles.statusBar}>
          <span className={styles.clock}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>

        <div className={styles.header}>
          <span className={styles.title}>Wallet</span>
          <span className={styles.round} data-hides="">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5.5v13M5.5 12h13" />
            </svg>
          </span>
          <span className={styles.round}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle className={styles.dot} cx="6.5" cy="12" r="1.6" />
              <circle className={styles.dot} cx="12" cy="12" r="1.6" />
              <circle className={styles.dot} cx="17.5" cy="12" r="1.6" />
            </svg>
          </span>
        </div>

        <div className={styles.wallet} data-inspect="wallet-card-stack">
          {/* The open card's details, under the pile so they run beneath it */}
          <div className={styles.details}>
            <span className={styles.balance} data-inspect="wallet-card-stack-balance">
              <span>Balance</span>
              <span className={styles.amount}>$2,184.20</span>
            </span>
            <div className={styles.transactions} data-inspect="wallet-card-stack-transactions">
              <span className={styles.heading}>Latest Transactions</span>
              <ul className={styles.rows}>
                {TRANSACTIONS.map((row) => (
                  <li key={row.merchant} className={styles.row}>
                    <svg className={styles.category} data-tone={row.tone} viewBox="0 0 24 24" aria-hidden="true">
                      <path d={row.glyph} />
                    </svg>
                    <span className={styles.merchant}>
                      <span className={styles.merchantName}>{row.merchant}</span>
                      <span className={styles.merchantDetail}>{row.detail}</span>
                    </span>
                    <span className={styles.price}>{row.amount}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {CARDS.map((card, index) => (
            <span
              key={card.id}
              className={styles.card}
              data-tone={card.tone}
              data-picked={index === PICKED || undefined}
              style={{ '--i': index, '--depth': PILE_DEPTH[index] } as CSSProperties}
              data-inspect="wallet-card-stack-card"
            >
              <span className={styles.edge}>
                <svg className={styles.mark} viewBox="0 0 24 24" aria-hidden="true">
                  {card.mark}
                </svg>
                <span className={styles.name}>{card.name}</span>
                <span className={styles.label}>{card.label}</span>
              </span>
              {card.number && <span className={styles.number}>•••• {card.number}</span>}
            </span>
          ))}

          {/* The pile: the other cards, collapsed at the bottom; a tap on it puts the stack back */}
          <span className={styles.pile} data-inspect="wallet-card-stack-pile" />
        </div>

        <span className={styles.homeIndicator} />

        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span className={styles.finger} />
      </div>
    </div>
  );
}
