import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import styles from './PricingTable.module.css';

type Period = 'monthly' | 'yearly';

type Plan = {
  name: string;
  description: string;
  /** The price per seat and month, paid monthly and paid for a year at once: 20% less, so the badge holds true. */
  monthly: number;
  yearly: number;
  cta: string;
  /** The line over the features: each plan lists only what it adds to the one before. */
  includes: string;
  features: string[];
  featured?: boolean;
};

/** A task tracker's three plans, cheapest first; the middle one is the one most teams pick. */
const PLANS: Plan[] = [
  {
    name: 'Free',
    description: 'For individuals',
    monthly: 0,
    yearly: 0,
    cta: 'Get started',
    includes: 'Includes',
    features: ['Up to 3 members', 'Unlimited tasks', 'Board and list', 'Slack and GitHub'],
  },
  {
    name: 'Pro',
    description: 'For growing teams',
    monthly: 15,
    yearly: 12,
    cta: 'Start free trial',
    includes: 'Everything in Free, plus',
    features: ['Unlimited members', 'Timelines', 'Guest access', 'Priority support'],
    featured: true,
  },
  {
    name: 'Business',
    description: 'For larger companies',
    monthly: 30,
    yearly: 24,
    cta: 'Talk to sales',
    includes: 'Everything in Pro, plus',
    features: ['SSO and SCIM', 'Audit log', 'Permissions', 'Uptime SLA'],
  },
];

/** One digit's strip: 0 to 9, three times over, a digit a line. */
const STRIP = Array.from({ length: 30 }, (_, index) => index % 10).join('\n');

/**
 * Where each digit's strip stands for either price. The monthly price sits in the middle copy; the yearly one, lower,
 * is reached by rolling back (past 0 into 9 if it has to), so every digit that changes rolls down to it and back up.
 */
function strips({ monthly, yearly }: Plan) {
  const to = [...String(yearly)].map(Number);
  return [...String(monthly)].map(Number).map((digit, place) => ({
    monthly: 10 + digit,
    yearly: 10 + digit - ((digit - to[place] + 10) % 10),
  }));
}

/** Where the pointer is: resting off to the side, on one of the toggle's two options, or on the featured plan's button. */
type Spot = 'away' | 'monthly' | 'yearly' | 'cta';

/**
 * One beat of the loop: the billing period, where the pointer is (or is heading, while it moves), a click, and how
 * long the beat lasts. It's an arrow while it moves and a pointing hand once it's on something to click.
 */
type Step = { period: Period; pointer: Spot; move?: boolean; press?: boolean; ms: number };

/**
 * The pointer switches the toggle to Yearly: the thumb slides over and the prices roll down to the yearly ones. It
 * moves on to the highlighted plan and rests on its button, then goes back and switches to Monthly, and the prices
 * roll back up.
 */
const STEPS: Step[] = [
  { period: 'monthly', pointer: 'away', ms: 1200 },
  { period: 'monthly', pointer: 'yearly', move: true, ms: 600 },
  { period: 'monthly', pointer: 'yearly', ms: 250 },
  { period: 'monthly', pointer: 'yearly', press: true, ms: 140 },
  { period: 'yearly', pointer: 'yearly', ms: 1300 },
  { period: 'yearly', pointer: 'cta', move: true, ms: 600 },
  { period: 'yearly', pointer: 'cta', ms: 1900 },
  { period: 'yearly', pointer: 'monthly', move: true, ms: 650 },
  { period: 'yearly', pointer: 'monthly', ms: 250 },
  { period: 'yearly', pointer: 'monthly', press: true, ms: 140 },
  { period: 'monthly', pointer: 'monthly', ms: 1200 },
];

/** Reduced motion: the yearly prices, the pointer on the highlighted plan's button. */
const FINAL = STEPS[6];

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/** An element's top-left corner within `root`, from layout alone, so a card caught mid-press measures true. */
function offsetWithin(element: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = element;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

/**
 * Measures where the pointer's spots are (the toggle's options and the featured plan's button), into CSS variables on
 * the tile, whenever it changes size: the layout moves from stacked rows to columns as the tile widens. The pointer
 * only starts gliding once they're in.
 */
function useSpots(node: HTMLDivElement | null) {
  useLayoutEffect(() => {
    if (!node) return;
    const measure = () => {
      for (const spot of node.querySelectorAll<HTMLElement>('[data-spot]')) {
        const { x, y } = offsetWithin(spot, node);
        node.style.setProperty(`--${spot.dataset.spot}-x`, `${x + spot.offsetWidth * 0.55}px`);
        node.style.setProperty(`--${spot.dataset.spot}-y`, `${y + spot.offsetHeight * 0.55}px`);
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    for (const spot of node.querySelectorAll('[data-spot]')) observer.observe(spot);
    const frame = requestAnimationFrame(() => node.setAttribute('data-ready', ''));
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [node]);
}

function Check() {
  return (
    <svg className={styles.check} viewBox="0 0 16 16" aria-hidden="true">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

/**
 * Pricing table: a task tracker's pricing section with three plans side by side, a Monthly/Yearly toggle with a Save
 * 20% badge, and the middle plan highlighted as the most popular, in the accent with a filled button. Each plan has
 * its price per seat, a button and a list of what it includes. On a narrow tile the plans stack as rows, with only the
 * highlighted one open. The loop: the pointer switches to Yearly and the prices roll down to the yearly ones, it rests
 * on the highlighted plan's button, then switches back and the prices roll up again.
 */
export function PricingTable() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const [tile, setTile] = useState<HTMLDivElement | null>(null);
  const tileRef = useCallback(
    (node: HTMLDivElement | null) => {
      ref(node);
      setTile(node);
    },
    [ref],
  );
  useSpots(tile);
  const hovered = step.pointer !== 'away' && !step.move ? step.pointer : null;

  return (
    <div
      ref={tileRef}
      className={styles.tile}
      data-period={step.period}
      data-pointer={step.pointer}
      data-hover={hovered ?? undefined}
      data-press={step.press || undefined}
    >
      <section className={styles.pricing} data-inspect="pricing-table">
        <header className={styles.header}>
          <span className={styles.eyebrow}>Pricing</span>
          <h2 className={styles.title}>Plans that grow with your team</h2>
        </header>

        <div className={styles.billing}>
          <span
            className={styles.toggle}
            role="radiogroup"
            aria-label="Billing period"
            data-inspect="pricing-table-toggle"
          >
            <span className={styles.thumb} />
            {(['monthly', 'yearly'] as const).map((period) => (
              <span
                key={period}
                className={styles.option}
                role="radio"
                aria-checked={step.period === period}
                data-spot={period}
                data-hover={hovered === period || undefined}
              >
                {period === 'monthly' ? 'Monthly' : 'Yearly'}
              </span>
            ))}
          </span>
          <span className={styles.save} data-inspect="pricing-table-save">
            Save 20%
          </span>
        </div>

        <div className={styles.plans}>
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={styles.plan}
              data-featured={plan.featured || undefined}
              data-inspect={plan.featured ? 'pricing-table-featured' : 'pricing-table-plan'}
            >
              <span className={styles.top}>
                <span className={styles.name}>{plan.name}</span>
                {plan.featured && (
                  <span className={styles.badge} data-inspect="pricing-table-badge">
                    Most popular
                  </span>
                )}
              </span>
              <span className={styles.description}>{plan.description}</span>
              <span className={styles.price} data-inspect="pricing-table-price">
                <span className={styles.figure}>
                  <span className={styles.amount}>
                    $
                    {strips(plan).map((strip, place) => (
                      <span key={place} className={styles.column}>
                        <span className={styles.strip} style={{ '--strip': strip[step.period] } as CSSProperties}>
                          {STRIP}
                        </span>
                      </span>
                    ))}
                  </span>
                  <span className={styles.unit}>/mo</span>
                </span>
                {/* Both lines take the same spot, so the card keeps its height when they swap */}
                <span className={styles.billed}>
                  <span data-shown={step.period === 'monthly' || undefined}>
                    {plan.monthly ? 'per seat, billed monthly' : 'free forever'}
                  </span>
                  <span data-shown={step.period === 'yearly' || undefined}>
                    {plan.yearly ? 'per seat, billed yearly' : 'free forever'}
                  </span>
                </span>
              </span>
              <span
                className={styles.cta}
                data-spot={plan.featured ? 'cta' : undefined}
                data-hover={(plan.featured && hovered === 'cta') || undefined}
                data-inspect="pricing-table-cta"
              >
                {plan.cta}
              </span>
              <ul className={styles.features} data-inspect="pricing-table-features">
                <li className={styles.includes}>{plan.includes}</li>
                {plan.features.map((feature) => (
                  <li key={feature} className={styles.feature}>
                    <Check />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className={styles.note}>Prices in US dollars, before tax. Cancel anytime.</p>
      </section>

      <span className={styles.pointer}>
        <svg className={styles.arrow} viewBox="0 0 14 20" aria-hidden="true">
          <path d="M1.2 1.2v15.2l4-3.7 2.7 6 2.6-1.1-2.6-5.9h5.4z" />
        </svg>
        <svg className={styles.hand} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8.5 3.5a1.5 1.5 0 0 1 3 0V10a1.5 1.5 0 0 1 3 0v.5a1.5 1.5 0 0 1 3 0v.8a1.25 1.25 0 0 1 2.5 0V16a6 6 0 0 1-6 6h-1.6a5 5 0 0 1-4.1-2.1l-3.7-4.5a1.6 1.6 0 0 1 2.4-2.1l1.5 1.3z" />
          <path d="M11.5 10v3.2M14.5 10.5v2.7M17.5 11.3v2.2" />
        </svg>
      </span>
    </div>
  );
}
