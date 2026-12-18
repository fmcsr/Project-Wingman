import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';
import clara from '../photos/clara.webp';
import fogbound from '../photos/fogbound.webp';
import kofi from '../photos/kofi.webp';
import lakeLodge from '../photos/lake-lodge.webp';
import leila from '../photos/leila.webp';
import styles from './ContainerTransform.module.css';

/**
 * Material's values for the move, the same ones the specs quote: the card opens over a long duration and closes a
 * little quicker, both on the emphasized easing (MaterialContainerTransform's defaults).
 */
const MOTION = {
  '--open': `${MATERIAL_DURATION.long2}ms`,
  '--close': `${MATERIAL_DURATION.medium4}ms`,
  '--emphasized': MATERIAL_EASING.emphasized,
} as CSSProperties;

/** Where the finger touches: the second email's card, then the back arrow. */
type Touch = 'card' | 'back';

type Step = { open: boolean; touch?: Touch; ms: number };

/**
 * The loop: the finger taps Clara's email, and its card grows into the email's own screen while the list dims behind
 * it. A rest on the email, then the finger taps the back arrow and the screen shrinks back into the card.
 */
const STEPS: Step[] = [
  { open: false, ms: 1400 },
  { open: false, touch: 'card', ms: 180 },
  { open: true, ms: 2700 },
  { open: true, touch: 'back', ms: 180 },
  { open: false, ms: 1700 },
];

/** The still picture: the email open, as the card became it. */
const FINAL: Step = { open: true, ms: 0 };

/** Steps through the loop while `playing`; each step lasts its own time, and a held step starts over. */
function useSteps(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : STEPS[index];
}

function Icon({ children, className = styles.icon }: { children: ReactNode; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      {children}
    </svg>
  );
}

type Email = { sender: string; photo: string; time: string; subject: string; preview: string; unread?: boolean };

/** The inbox, newest first. The second one is the email the finger opens. */
const KOFI: Email = {
  sender: 'Kofi Mensah',
  photo: kofi,
  time: '9:12 AM',
  subject: 'Lisbon: the final plan',
  preview: 'I booked the tram tour for Thursday morning, so we have the afternoon for the coast.',
  unread: true,
};
const CLARA: Email = {
  sender: 'Clara Weiss',
  photo: clara,
  time: '8:47 AM',
  subject: 'Photos from the cabin weekend',
  preview: 'Here are my favorites. The fog on Saturday morning was unreal, and the lake was warmer than we thought.',
  unread: true,
};
const LEILA: Email = {
  sender: 'Leila Haddad',
  photo: leila,
  time: 'Yesterday',
  subject: 'Draft for Tuesday’s review',
  preview: 'I moved the timeline to the end and cut the second chart. Tell me if the summary reads well.',
};

/** An email as a card in the list: the sender and the time, the subject, and the start of the message. */
function CardContent({ email }: { email: Email }) {
  return (
    <>
      <span className={styles.cardTop}>
        <img className={styles.avatar} src={email.photo} alt="" />
        <span className={styles.sender} data-unread={email.unread || undefined}>
          {email.sender}
        </span>
        <span className={styles.time}>{email.time}</span>
      </span>
      <span className={styles.subject} data-unread={email.unread || undefined}>
        {email.subject}
      </span>
      <span className={styles.preview}>{email.preview}</span>
    </>
  );
}

const ARROW_BACK = 'M20 12H5M11 5.5 4.5 12l6.5 6.5';

/**
 * Container transform: a mail app's inbox on an Android phone in Material 3, the emails as tinted cards. A tap on
 * Clara's card grows the card itself into the email's screen: its edges reach the screen's, its corners straighten
 * and its tint becomes the screen's color, while the email fades in over the card's text early on and grows with it.
 * The list dims behind. The back arrow plays the move backwards, a little quicker, and the card lands in its place.
 */
export function ContainerTransform() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={MOTION}
      data-open={step.open || undefined}
      data-touch={step.touch}
    >
      <div className={styles.screen}>
        <div className={styles.app}>
          {/* The inbox: the search bar, then the cards. The second card's place is kept for the container. */}
          <div className={styles.list}>
            <div className={styles.search}>
              <Icon>
                <path d="M4 7h16M4 12h16M4 17h16" />
              </Icon>
              <span className={styles.placeholder}>Search mail</span>
              <img className={styles.account} src={leila} alt="" />
            </div>
            <div className={styles.card}>
              <CardContent email={KOFI} />
            </div>
            <div className={styles.slot} />
            <div className={styles.card}>
              <CardContent email={LEILA} />
            </div>
            <span className={styles.fab}>
              <Icon>
                <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />
              </Icon>
              Compose
            </span>
          </div>

          <span className={styles.scrim} />

          {/*
           * The container: the whole screen, clipped to the card's shape in the list and opening up to the screen's
           * edges. It holds the card's own content and, over it, the email's screen.
           */}
          <div className={styles.container} data-inspect="container-transform">
            <div className={styles.cardContent}>
              <CardContent email={CLARA} />
              <span className={styles.ripple} />
            </div>

            <div className={styles.detail} data-inspect="container-transform-content">
              <div className={styles.appBar}>
                <span className={styles.back} data-inspect="container-transform-back">
                  <Icon>
                    <path d={ARROW_BACK} />
                  </Icon>
                </span>
                <span className={styles.actions}>
                  <Icon>
                    <path d="M4 7.5h16V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM3 4h18v3.5H3zM9.5 11.5h5" />
                  </Icon>
                  <Icon>
                    <path d="M4 6h16v12H4zM4 6l8 6.5L20 6" />
                  </Icon>
                  <Icon>
                    <path className={styles.filled} d="M12 6.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm0 7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm0 7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
                  </Icon>
                </span>
              </div>

              <div className={styles.headline}>
                {CLARA.subject}
                <span className={styles.label}>Inbox</span>
              </div>

              <div className={styles.from}>
                <img className={styles.fromAvatar} src={clara} alt="" />
                <span className={styles.fromText}>
                  <span className={styles.fromName}>{CLARA.sender}</span>
                  <span className={styles.fromTo}>to me · {CLARA.time}</span>
                </span>
                <Icon>
                  <path d="M9.5 7 4.5 12l5 5M4.5 12H14a5.5 5.5 0 0 1 5.5 5.5V19" />
                </Icon>
              </div>

              <div className={styles.body}>
                <p>Hi! Here are my favorites from the weekend.</p>
                <span className={styles.photos}>
                  <img src={fogbound} alt="" />
                  <img src={lakeLodge} alt="" />
                </span>
                <p>
                  The fog on Saturday morning was unreal, and the lake was warmer than we thought. Same cabin next
                  year? I already asked about dates in May.
                </p>
              </div>
            </div>
          </div>

          <div className={styles.statusBar}>
            <span>9:41</span>
            <span className={styles.camera} />
            <span className={styles.indicators}>
              <Icon>
                <path className={styles.filled} d="M12 20.5 1.5 8.2a15.6 15.6 0 0 1 21 0z" />
              </Icon>
              <Icon>
                <path className={styles.filled} d="M2.5 20.5h18v-18z" />
              </Icon>
              <Icon>
                <path
                  className={styles.filled}
                  d="M9.5 2.5h5v2h2a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1h2z"
                />
              </Icon>
            </span>
          </div>

          {/* The finger: a touch drawn on the screen, as a screen recording shows it, on the card and then on back */}
          <span className={styles.finger} data-for="card" />
          <span className={styles.finger} data-for="back" />
        </div>
      </div>
    </div>
  );
}
