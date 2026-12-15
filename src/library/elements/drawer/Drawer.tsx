import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import amani from '../photos/amani.webp';
import jonas from '../photos/jonas.webp';
import leila from '../photos/leila.webp';
import liv from '../photos/liv.webp';
import marcus from '../photos/marcus.webp';
import nico from '../photos/nico.webp';
import sofia from '../photos/sofia.webp';
import styles from './Drawer.module.css';

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  home: 'M4 10.5L12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z',
  balances: 'M4 7.5h16v11H4zM4 11h16M8 15h3',
  transactions: 'M5 8h13l-3-3M19 16H6l3 3',
  customers: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 19.5a6 6 0 0 1 12 0M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3 5',
  catalog: 'M12 3.5l8 4.5v8l-8 4.5L4 16V8zM4 8l8 4.5L20 8M12 12.5V20.5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0',
  close: 'M6 6l12 12M18 6L6 18',
  card: 'M3.5 6.5h17v11h-17zM3.5 10h17M7 14.5h3',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  refund: 'M9 7L5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2',
  failed: 'M7 7l10 10M17 7L7 17',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
  receipt: 'M6 3.5h12v17l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
};

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

type Status = 'succeeded' | 'refunded' | 'failed';

const STATUS: Record<Status, { label: string; icon: string }> = {
  succeeded: { label: 'Succeeded', icon: ICONS.check },
  refunded: { label: 'Refunded', icon: ICONS.refund },
  failed: { label: 'Failed', icon: ICONS.failed },
};

type Payment = {
  amount: string;
  status: Status;
  card: string;
  expires: string;
  description: string;
  name: string;
  email: string;
  photo: string;
  date: string;
  time: string;
  started: string;
};

/** The day's payments, newest first. "Today" in this picture is Wednesday, November 18. */
const PAYMENTS: Payment[] = [
  {
    amount: '$1,240.00',
    status: 'succeeded',
    card: '4417',
    expires: '03/28',
    description: 'Annual plan',
    name: 'Amani Okafor',
    email: 'amani@kestrel.io',
    photo: amani,
    date: 'Nov 18',
    time: '3:02 PM',
    started: '3:01 PM',
  },
  {
    amount: '$248.00',
    status: 'succeeded',
    card: '6037',
    expires: '08/27',
    description: 'Order #1182',
    name: 'Leila Haddad',
    email: 'leila@northwind.studio',
    photo: leila,
    date: 'Nov 18',
    time: '2:14 PM',
    started: '2:13 PM',
  },
  {
    amount: '$89.50',
    status: 'refunded',
    card: '9921',
    expires: '11/26',
    description: 'Order #1181',
    name: 'Jonas Weber',
    email: 'jonas@fernway.co',
    photo: jonas,
    date: 'Nov 18',
    time: '11:40 AM',
    started: '11:39 AM',
  },
  {
    amount: '$512.00',
    status: 'succeeded',
    card: '3388',
    expires: '05/29',
    description: 'Team plan · 8 seats',
    name: 'Marcus Reid',
    email: 'marcus@halyard.app',
    photo: marcus,
    date: 'Nov 17',
    time: '6:25 PM',
    started: '6:24 PM',
  },
  {
    amount: '$35.00',
    status: 'failed',
    card: '0072',
    expires: '01/26',
    description: 'Order #1179',
    name: 'Sofia Marin',
    email: 'sofia@fernhill.co',
    photo: sofia,
    date: 'Nov 17',
    time: '4:51 PM',
    started: '4:50 PM',
  },
  {
    amount: '$760.00',
    status: 'succeeded',
    card: '5214',
    expires: '09/28',
    description: 'Annual plan',
    name: 'Liv Andersen',
    email: 'liv@northpeak.co',
    photo: liv,
    date: 'Nov 17',
    time: '9:18 AM',
    started: '9:17 AM',
  },
  {
    amount: '$120.00',
    status: 'succeeded',
    card: '7756',
    expires: '12/27',
    description: 'Order #1177',
    name: 'Nico Ferraro',
    email: 'nico@kestrel.io',
    photo: nico,
    date: 'Nov 16',
    time: '7:03 PM',
    started: '7:02 PM',
  },
];

/** The rows the loop opens, a round each. */
const TARGETS = [1, 3];

/** Where the pointer is: resting on the table, on the row it opens, or on the drawer's close button. */
type Spot = 'rest' | 'row' | 'close';

/**
 * One beat of the loop: where the pointer is, whether the drawer is open, whether the pointer is pressing, and how
 * long the beat lasts.
 */
type Step = { at: Spot; open: boolean; press?: boolean; ms: number };

/**
 * The pointer clicks a payment, and the drawer slides in from the right with that payment's details while a scrim
 * dims the table. The pointer goes to the close button and clicks, and the drawer slides back out. The next round
 * opens another payment.
 */
const STEPS: Step[] = [
  { at: 'rest', open: false, ms: 900 },
  { at: 'row', open: false, ms: 750 },
  { at: 'row', open: false, press: true, ms: 140 },
  { at: 'row', open: true, ms: 1300 },
  { at: 'close', open: true, ms: 1600 },
  { at: 'close', open: true, press: true, ms: 140 },
  { at: 'close', open: false, ms: 900 },
  { at: 'rest', open: false, ms: 900 },
];

/** Reduced motion: the drawer open on the first round's payment, the pointer on its close button. */
const FINAL = STEPS.findIndex((step) => step.at === 'close' && step.open && !step.press);

function useLoop(playing: boolean, final: boolean) {
  const [position, setPosition] = useState({ index: 0, round: 0 });

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(
      () =>
        setPosition(({ index, round }) =>
          index + 1 < STEPS.length ? { index: index + 1, round } : { index: 0, round: round + 1 },
        ),
      STEPS[position.index].ms,
    );
    return () => window.clearTimeout(id);
  }, [position, playing, final]);

  return final ? { step: STEPS[FINAL], round: 0 } : { step: STEPS[position.index], round: position.round };
}

type Box = { x: number; y: number; width: number; height: number };

/**
 * Where the pointer's stops are: the box of each element marked `data-spot`, measured again whenever the tile changes
 * size, and the tile's own size for the resting spot. Offsets leave transforms out, so the drawer, off to the right
 * while it's closed, measures where it will be once it's open.
 */
function useSpots(scene: RefObject<HTMLDivElement | null>) {
  const [spots, setSpots] = useState<{ width: number; height: number; boxes: Record<string, Box> }>();

  useLayoutEffect(() => {
    const node = scene.current;
    if (!node) return;
    const measure = () => {
      const boxes: Record<string, Box> = {};
      for (const element of node.querySelectorAll<HTMLElement>('[data-spot]')) {
        let x = 0;
        let y = 0;
        for (let part: HTMLElement | null = element; part && part !== node; part = part.offsetParent as HTMLElement) {
          x += part.offsetLeft;
          y += part.offsetTop;
        }
        boxes[element.dataset.spot ?? ''] = { x, y, width: element.offsetWidth, height: element.offsetHeight };
      }
      setSpots({ width: node.clientWidth, height: node.clientHeight, boxes });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [scene]);

  return spots;
}

/** Where the pointer's tip goes: on the row, over its amount; on the close button, its lower right; at rest, the table. */
function pointerAt(spot: Spot, target: number, spots: NonNullable<ReturnType<typeof useSpots>>) {
  const box = spot === 'rest' ? undefined : spots.boxes[spot === 'row' ? `row-${target}` : spot];
  if (!box) return { x: spots.width * 0.6, y: spots.height * 0.86 };
  if (spot === 'row') return { x: box.x + Math.min(box.width * 0.3, 150), y: box.y + box.height / 2 + 2 };
  return { x: box.x + box.width - 10, y: box.y + box.height - 8 };
}

function StatusPill({ status }: { status: Status }) {
  return (
    <span className={styles.pill} data-status={status}>
      {STATUS[status].label}
      <Icon d={STATUS[status].icon} className={styles.pillIcon} />
    </span>
  );
}

/** The dashboard behind the drawer: the account's sidebar where there's room, a search bar and the payments. */
function Dashboard({ target, open, hover }: { target: number; open: boolean; hover: boolean }) {
  return (
    <div className={styles.app}>
      <aside className={styles.sidebar}>
        <span className={styles.account}>
          <span className={styles.logo}>T</span>
          Tally
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.home} />
          Home
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.balances} />
          Balances
        </span>
        <span className={styles.navItem} aria-current="page">
          <Icon d={ICONS.transactions} />
          Transactions
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.customers} />
          Customers
        </span>
        <span className={styles.navItem}>
          <Icon d={ICONS.catalog} />
          Product catalog
        </span>
      </aside>

      <div className={styles.main}>
        <div className={styles.topBar}>
          <span className={styles.search}>
            <Icon d={ICONS.search} />
            Search
          </span>
          <span className={styles.topTools}>
            <Icon d={ICONS.bell} />
          </span>
        </div>

        <div className={styles.content}>
          <span className={styles.pageTitle}>Payments</span>
          <div className={styles.chips}>
            <span className={styles.chipActive}>
              All <b>128</b>
            </span>
            <span className={styles.chip}>
              Succeeded <b>117</b>
            </span>
            <span className={styles.chip}>
              Refunded <b>6</b>
            </span>
            <span className={`${styles.chip} ${styles.extraChip}`}>
              Failed <b>5</b>
            </span>
          </div>

          <div className={styles.table}>
            <div className={`${styles.row} ${styles.head}`}>
              <span>Amount</span>
              <span />
              <span className={styles.method}>Payment method</span>
              <span className={styles.description}>Description</span>
              <span className={styles.customer}>Customer</span>
              <span className={styles.date}>Date</span>
            </div>
            {PAYMENTS.map((payment, index) => {
              const selected = index === target;
              return (
                <div
                  key={payment.card}
                  className={styles.row}
                  data-spot={TARGETS.includes(index) ? `row-${index}` : undefined}
                  data-inspect={selected ? 'drawer-row' : undefined}
                  data-hover={(selected && hover) || undefined}
                  data-selected={(selected && open) || undefined}
                >
                  <span className={styles.amount}>
                    {payment.amount}
                    <span className={styles.currency}>USD</span>
                  </span>
                  <StatusPill status={payment.status} />
                  <span className={styles.method}>
                    <Icon d={ICONS.card} className={styles.cardIcon} />
                    •••• {payment.card}
                  </span>
                  <span className={styles.description}>{payment.description}</span>
                  <span className={styles.customer}>{payment.email}</span>
                  <span className={styles.date}>
                    {payment.date}, {payment.time}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Drawer: a payments dashboard with a payment's details in a side panel, after the side panels of Stripe's dashboard
 * and Linear's issue peek. A click on a row slides the drawer in from the right over a scrim: the amount and status
 * with a close button at the top, the customer and the payment's details in the body, and Refund and Send receipt in
 * a footer that stays put. The loop: the pointer opens a payment and closes the drawer again, a different payment
 * each round.
 */
export function Drawer() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const { step, round } = useLoop(playing, final);
  const scene = useRef<HTMLDivElement>(null);
  const spots = useSpots(scene);
  const target = TARGETS[round % TARGETS.length];
  const payment = PAYMENTS[target];
  const pointer = spots && pointerAt(step.at, target, spots);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-at={step.at}
      data-open={step.open || undefined}
      data-press={step.press || undefined}
    >
      <div ref={scene} className={styles.scene}>
        <Dashboard target={target} open={step.open} hover={step.at === 'row'} />

        <div className={styles.scrim} data-inspect="drawer-scrim" />

        <aside className={styles.drawer} role="dialog" aria-label="Payment details" data-inspect="drawer">
          <div className={styles.drawerHeader} data-inspect="drawer-header">
            <span className={styles.kicker}>
              <Icon d={ICONS.card} className={`${styles.icon} ${styles.small}`} />
              Payment
            </span>
            <span className={styles.headerTools}>
              <span className={styles.iconButton}>
                <Icon d={ICONS.more} />
              </span>
              <span className={styles.iconButton} data-spot="close" data-inspect="drawer-close">
                <Icon d={ICONS.close} />
              </span>
            </span>
            <span className={styles.total}>
              {payment.amount}
              <span className={styles.totalCurrency}>USD</span>
              <StatusPill status={payment.status} />
            </span>
          </div>

          <div className={styles.drawerBody} data-inspect="drawer-body">
            <span className={styles.sectionTitle}>Customer</span>
            <span className={styles.person}>
              <img className={styles.avatar} src={payment.photo} alt="" width={30} height={30} />
              <span className={styles.personText}>
                <span className={styles.personName}>{payment.name}</span>
                <span className={styles.personEmail}>{payment.email}</span>
              </span>
            </span>

            <span className={styles.sectionTitle}>Details</span>
            <dl className={styles.details}>
              <dt>Date</dt>
              <dd>
                {payment.date}, {payment.time}
              </dd>
              <dt>Payment method</dt>
              <dd>
                <Icon d={ICONS.card} className={styles.cardIcon} />
                •••• {payment.card}
                <span className={styles.expires}>{payment.expires}</span>
              </dd>
              <dt>Description</dt>
              <dd>{payment.description}</dd>
            </dl>

            <div className={styles.activity}>
              <span className={styles.sectionTitle}>Activity</span>
              <ol className={styles.timeline}>
                <li data-event="succeeded">
                  <span className={styles.eventDot}>
                    <Icon d={ICONS.check} className={styles.eventIcon} />
                  </span>
                  Payment succeeded
                  <span className={styles.eventTime}>{payment.time}</span>
                </li>
                <li>
                  <span className={styles.eventDot} />
                  Payment started
                  <span className={styles.eventTime}>{payment.started}</span>
                </li>
              </ol>
            </div>
          </div>

          <div className={styles.drawerFooter} data-inspect="drawer-footer">
            <span className={styles.button}>
              <Icon d={ICONS.refund} className={`${styles.icon} ${styles.small}`} />
              Refund
            </span>
            <span className={`${styles.button} ${styles.primary}`}>
              <Icon d={ICONS.receipt} className={`${styles.icon} ${styles.small}`} />
              Send receipt
            </span>
          </div>
        </aside>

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
