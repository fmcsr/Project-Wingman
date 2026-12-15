import { useEffect, useLayoutEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import aFrame from '../photos/a-frame.webp';
import beach from '../photos/beach.webp';
import detours from '../photos/detours.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import squallLine from '../photos/squall-line.webp';
import { StatusIcons } from '../StatusIcons';
import styles from './Paywall.module.css';

type Plan = 'yearly' | 'monthly';

/** What each plan costs. Twelve months at $9.99 come to $119.88, and $71.99 is 40% less, so the badge holds. */
const PRICES: Record<Plan, { amount: string; per: string }> = {
  yearly: { amount: '$71.99', per: 'year' },
  monthly: { amount: '$9.99', per: 'month' },
};

/** A sleep app's stories for tonight; all but the first need Plus until the trial starts. */
const STORIES = [
  { title: 'The Lake Lodge', kind: 'Sleep story · 28 min', photo: lakeLodge, plus: false },
  { title: 'Rain at Sea', kind: 'Soundscape · 45 min', photo: squallLine, plus: true },
  { title: 'Cabin in the Pines', kind: 'Sleep story · 32 min', photo: aFrame, plus: true },
  { title: 'Last Light', kind: 'Wind-down · 12 min', photo: beach, plus: true },
  { title: 'The Long Road Home', kind: 'Sleep story · 41 min', photo: detours, plus: true },
];

/** Where the finger touches: a locked story, the yearly plan, the button. */
type Spot = 'story' | 'yearly' | 'cta';

/**
 * One beat of the loop: whether the paywall is up, the chosen plan, the button's state, whether Plus is unlocked, and
 * the finger (where it is, and whether it's touching). The finger stays where it lifted until it touches somewhere
 * else.
 */
type Step = {
  sheet: 'down' | 'up';
  plan: Plan;
  button: 'idle' | 'busy' | 'done';
  unlocked: boolean;
  at: Spot;
  down: boolean;
  ms: number;
};

const START: Step = {
  sheet: 'down',
  plan: 'monthly',
  button: 'idle',
  unlocked: false,
  at: 'story',
  down: false,
  ms: 0,
};

/**
 * A tap on a locked story, and the paywall slides up. The finger picks the yearly plan and taps Start free trial; the
 * button shows its progress, then that it's done, and the paywall slides away to the stories, unlocked.
 */
const STEPS: Step[] = [
  { ...START, ms: 1000 },
  { ...START, down: true, ms: 220 },
  { ...START, sheet: 'up', ms: 1700 },
  { ...START, sheet: 'up', at: 'yearly', down: true, ms: 220 },
  { ...START, sheet: 'up', plan: 'yearly', at: 'yearly', ms: 1500 },
  { ...START, sheet: 'up', plan: 'yearly', at: 'cta', down: true, ms: 220 },
  { ...START, sheet: 'up', plan: 'yearly', at: 'cta', button: 'busy', ms: 1600 },
  { ...START, sheet: 'up', plan: 'yearly', at: 'cta', button: 'done', ms: 1200 },
  { ...START, plan: 'yearly', at: 'cta', button: 'done', unlocked: true, ms: 1900 },
];

/** Reduced motion: the paywall up with the yearly plan chosen, the finger on the button. */
const FINAL: Step = { ...START, sheet: 'up', plan: 'yearly', at: 'cta', down: true };

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

/** An element's top-left corner within `root`, from layout alone, so the paywall measures true while it's down. */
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
 * Measures where the finger touches (toward each spot's right end, clear of its words) into CSS variables on the screen, whenever
 * the screen or a spot changes size.
 */
function useSpots(screen: HTMLDivElement | null) {
  useLayoutEffect(() => {
    if (!screen) return;
    const measure = () => {
      for (const spot of screen.querySelectorAll<HTMLElement>('[data-spot]')) {
        const { x, y } = offsetWithin(spot, screen);
        screen.style.setProperty(`--${spot.dataset.spot}-x`, `${x + spot.offsetWidth * 0.8}px`);
        screen.style.setProperty(`--${spot.dataset.spot}-y`, `${y + spot.offsetHeight * 0.55}px`);
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(screen);
    for (const spot of screen.querySelectorAll('[data-spot]')) observer.observe(spot);
    return () => observer.disconnect();
  }, [screen]);
}

function Check({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

/**
 * Paywall: a sleep app's subscription screen, slid up over its stories when a locked one is tapped. A close button, a
 * headline, what Plus includes, two plans side by side (yearly with a Save 40% badge, monthly), how the free trial
 * works from today to the day it's billed, the Start free trial button with the price after the trial under it, and
 * Restore purchases with the terms. The loop: a tap on a locked story brings the paywall up; the finger picks the
 * yearly plan and taps the button, which shows its progress and then that it's done; the paywall slides away and the
 * stories are unlocked.
 */
export function Paywall() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useLoop(playing, final);
  const [screen, setScreen] = useState<HTMLDivElement | null>(null);
  useSpots(screen);
  const price = PRICES[step.plan];

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-sheet={step.sheet}
      data-plan={step.plan}
      data-button={step.button}
      data-unlocked={step.unlocked || undefined}
      data-finger={step.down ? step.at : undefined}
      data-paused={!playing || undefined}
    >
      <div ref={setScreen} className={styles.screen}>
        {/* The app: tonight's sleep stories, the ones that need Plus with a lock */}
        <div className={styles.app}>
          <h3 className={styles.largeTitle}>Sleep</h3>
          <p className={styles.subtitle}>Tonight’s stories</p>
          <ul className={styles.stories}>
            {STORIES.map((story, index) => (
              <li
                key={story.title}
                className={styles.story}
                data-spot={index === 1 ? 'story' : undefined}
                data-pressed={(index === 1 && step.down && step.at === 'story') || undefined}
              >
                <img className={styles.thumb} src={story.photo} alt="" />
                <span className={styles.storyText}>
                  <span className={styles.storyTitle}>{story.title}</span>
                  <span className={styles.storyKind}>{story.kind}</span>
                </span>
                {story.plus && (
                  <svg className={styles.lock} viewBox="0 0 16 16" aria-hidden="true">
                    <rect x="3" y="7" width="10" height="7.5" rx="1.8" />
                    <path d="M5.3 7V5.2a2.7 2.7 0 0 1 5.4 0V7" />
                  </svg>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* The paywall: a full-screen cover that slides up from the bottom */}
        <section className={styles.paywall} data-inspect="paywall">
          <div className={styles.header}>
            <h2 className={styles.headline}>Try Plus free</h2>
            <span className={styles.close} data-inspect="paywall-close">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m4.5 4.5 7 7m0-7-7 7" />
              </svg>
            </span>
          </div>
          <ul className={styles.benefits} data-inspect="paywall-benefits">
            {['Every story and soundscape', 'Listen offline, anywhere', 'New stories every week'].map((benefit) => (
              <li key={benefit} className={styles.benefit}>
                <Check className={styles.benefitCheck} />
                {benefit}
              </li>
            ))}
          </ul>

          <div className={styles.plans}>
            {(['yearly', 'monthly'] as const).map((plan) => (
              <span
                key={plan}
                className={styles.plan}
                role="radio"
                aria-checked={step.plan === plan}
                data-spot={plan === 'yearly' ? 'yearly' : undefined}
                data-pressed={(plan === 'yearly' && step.down && step.at === 'yearly') || undefined}
                data-inspect={step.plan === plan ? 'paywall-selected' : 'paywall-plan'}
              >
                {plan === 'yearly' && (
                  <span className={styles.badge} data-inspect="paywall-badge">
                    Save 40%
                  </span>
                )}
                <span className={styles.planName}>
                  <span className={styles.radio}>
                    <Check className={styles.radioCheck} />
                  </span>
                  {plan === 'yearly' ? 'Yearly' : 'Monthly'}
                </span>
                <span className={styles.planPrice}>
                  {PRICES[plan].amount}
                  <span className={styles.planPer}>/{PRICES[plan].per}</span>
                </span>
                <span className={styles.planNote}>{plan === 'yearly' ? '$6.00 a month' : 'Billed monthly'}</span>
              </span>
            ))}
          </div>

          <ol className={styles.timeline} data-inspect="paywall-timeline">
            <li className={styles.event}>
              <span className={styles.icon}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <rect x="3" y="7" width="10" height="7.5" rx="1.8" />
                  <path d="M5.3 7V5.2a2.7 2.7 0 0 1 5.2-1" />
                </svg>
              </span>
              <span>
                <b>Today</b> · Full access
              </span>
            </li>
            <li className={styles.event}>
              <span className={styles.icon}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M4 11.5V7.5a4 4 0 0 1 8 0v4l1 1.2H3zM6.6 14.2a1.6 1.6 0 0 0 2.8 0" />
                </svg>
              </span>
              <span>
                <b>Day 5</b> · We’ll remind you
              </span>
            </li>
            <li className={styles.event}>
              <span className={styles.icon}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <rect x="2" y="4" width="12" height="9" rx="1.8" />
                  <path d="M2 7h12" />
                </svg>
              </span>
              <span>
                <b>Day 7</b> · Billed {price.amount}
              </span>
            </li>
          </ol>

          <div className={styles.bottom}>
            <span
              className={styles.cta}
              data-spot="cta"
              data-pressed={(step.down && step.at === 'cta') || undefined}
              data-inspect="paywall-cta"
            >
              <span className={styles.label} data-shown={step.button === 'idle' || undefined}>
                Start free trial
              </span>
              <span className={styles.spinner} data-shown={step.button === 'busy' || undefined} />
              <span className={styles.label} data-shown={step.button === 'done' || undefined}>
                <Check className={styles.doneCheck} />
                You’re all set
              </span>
            </span>
            <p className={styles.disclosure} data-inspect="paywall-disclosure">
              7 days free, then {price.amount}/{price.per}. <span className={styles.cancel}>Cancel anytime.</span>
            </p>
            <p className={styles.links}>
              <span data-inspect="paywall-restore">Restore purchases</span>
              <span data-inspect="paywall-terms">Terms · Privacy</span>
            </p>
          </div>
        </section>

        <div className={styles.statusBar}>
          <span className={styles.time}>9:41</span>
          <span className={styles.island} />
          <StatusIcons className={styles.indicators} />
        </div>
        <span className={styles.homeIndicator} />

        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span className={styles.finger} data-at={step.at} />
      </div>
    </div>
  );
}
