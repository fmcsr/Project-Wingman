import { useEffect, useState } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { StatusIcons } from '../StatusIcons';
import maya from '../photos/maya.webp';
import styles from './HoldToRecord.module.css';

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  back: 'M15 5l-7 7 7 7',
  video: 'M5 6.5h8a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 15V9A2.5 2.5 0 0 1 5 6.5zM15.5 10.5l5-3v9l-5-3z',
  phone:
    'M5.2 3.5h3.3l1.6 4.2-2.2 1.4a11.5 11.5 0 0 0 7 7l1.4-2.2 4.2 1.6v3.3a1.7 1.7 0 0 1-1.8 1.7A16.8 16.8 0 0 1 3.5 5.3a1.7 1.7 0 0 1 1.7-1.8z',
  plus: 'M12 5v14M5 12h14',
  sticker: 'M8 4.5h8A3.5 3.5 0 0 1 19.5 8v5.5l-6 6H8A3.5 3.5 0 0 1 4.5 16V8A3.5 3.5 0 0 1 8 4.5zM13.5 19.5V16a2.5 2.5 0 0 1 2.5-2.5h3.5',
  camera:
    'M5.5 7h2.2l1.4-2h5.8l1.4 2h2.2A1.5 1.5 0 0 1 20 8.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V8.5A1.5 1.5 0 0 1 5.5 7zM12 10a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6z',
  mic: 'M12 3.5a3 3 0 0 0-3 3V12a3 3 0 0 0 6 0V6.5a3 3 0 0 0-3-3zM6 11.5a6 6 0 0 0 12 0M12 17.5V21',
  lock: 'M8 11V8.5a4 4 0 0 1 8 0V11M7 11h10v8.5H7z',
  up: 'M7.5 14l4.5-4.5 4.5 4.5',
};

/** The mic as a solid glyph, for the round button under the finger and the one thrown in the trash. */
const MIC_GLYPH =
  'M12 2.8a3.6 3.6 0 0 0-3.6 3.6v5.4a3.6 3.6 0 0 0 7.2 0V6.4A3.6 3.6 0 0 0 12 2.8zM5.6 10.6a1 1 0 0 1 1 1 5.4 5.4 0 0 0 10.8 0 1 1 0 1 1 2 0 7.4 7.4 0 0 1-6.4 7.3V21a1 1 0 1 1-2 0v-2.1a7.4 7.4 0 0 1-6.4-7.3 1 1 0 0 1 1-1z';

function Icon({ d, className = styles.icon }: { d: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Bar heights of the sent voice message in px: loud and quiet stretches, like a real recording. */
const WAVEFORM = [5, 9, 14, 10, 17, 21, 13, 8, 12, 18, 22, 15, 9, 6, 10, 15, 19, 12, 8, 13, 17, 11, 7, 9, 6, 4];

/** The live waveform: a level every 4px, read off the voice as it comes in (here, a fixed take). */
const LIVE = Array.from({ length: 72 }, (_, index) => Math.round(4 + 12 * Math.abs(Math.sin(index * 0.9) * Math.cos(index * 0.31))));

/** Time in the bubble's corner, plus the receipt on your own messages: blue when read, gray when delivered. */
function Meta({ time, read }: { time: string; read?: boolean }) {
  return (
    <span className={styles.meta}>
      {time}
      {read !== undefined && (
        <svg className={styles.receipt} viewBox="0 0 16 11" data-read={read || undefined} aria-hidden="true">
          <path d="M1.2 5.9l2.8 2.8 5.7-6.4" />
          <path d="M6.9 8.1l.6.6 5.7-6.4" />
        </svg>
      )}
    </span>
  );
}

/**
 * The phase of the composer: idle (the message field), recording while the mic is held, sliding left to cancel, the
 * trash taking the take, and a short dip at the end of the loop while the chat goes back to how it started.
 */
type Phase = 'idle' | 'rec' | 'slide' | 'trash' | 'dip';

/**
 * One beat of the loop: the take being recorded (each starts its waveform afresh), the phase, the timer, whether the
 * first take has been sent, where the finger is and whether it's down (it shows only then), and how long it lasts.
 */
type Step = { take: number; phase: Phase; time?: string; sent?: boolean; finger: 'mic' | 'left'; down?: boolean; ms: number };

/**
 * A finger holds the mic for three seconds and lets go: the voice message is sent. It holds it again, slides left
 * past Slide to cancel, and the take is thrown in the trash.
 */
const STEPS: Step[] = [
  { take: 0, phase: 'idle', finger: 'mic', ms: 1000 },
  { take: 1, phase: 'rec', time: '0:00', finger: 'mic', down: true, ms: 1000 },
  { take: 1, phase: 'rec', time: '0:01', finger: 'mic', down: true, ms: 1000 },
  { take: 1, phase: 'rec', time: '0:02', finger: 'mic', down: true, ms: 1000 },
  { take: 1, phase: 'rec', time: '0:03', finger: 'mic', down: true, ms: 450 },
  { take: 0, phase: 'idle', sent: true, finger: 'mic', ms: 1700 },
  { take: 2, phase: 'rec', time: '0:00', sent: true, finger: 'mic', down: true, ms: 1000 },
  { take: 2, phase: 'rec', time: '0:01', sent: true, finger: 'mic', down: true, ms: 350 },
  { take: 2, phase: 'slide', time: '0:01', sent: true, finger: 'left', down: true, ms: 520 },
  { take: 2, phase: 'trash', time: '0:01', sent: true, finger: 'left', ms: 1100 },
  { take: 0, phase: 'idle', sent: true, finger: 'mic', ms: 800 },
  { take: 0, phase: 'dip', sent: true, finger: 'mic', ms: 300 },
];

/** The still picture: the first take sent, the second one a second in, with every part of the recorder in view. */
const FINAL: Step = { take: 2, phase: 'rec', time: '0:01', sent: true, finger: 'mic', ms: 0 };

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
 * Hold to record: a chat in Chatter, the library's messaging app, on an iPhone screen (on a squarer picture, the
 * lower part of a phone). Holding the mic turns the composer into a recorder, with a red dot, a timer, a live
 * waveform and Slide to cancel, and puts a lock above the finger; letting go sends the voice message, sliding left
 * throws it away.
 */
export function HoldToRecord() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const step = useSteps(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-phase={step.phase}
      data-sent={step.sent || undefined}
      data-finger={step.finger}
      data-down={step.down || undefined}
      data-held={(!playing && !final) || undefined}
      data-final={final || undefined}
    >
      <div className={styles.screen}>
        <div className={styles.thread}>
          <span className={styles.day}>Today</span>
          <span className={`${styles.received} ${styles.first}`}>
            Are you still at the market?
            <Meta time="9:36 AM" />
          </span>
          <span className={`${styles.sent} ${styles.first}`}>
            Yes, just got here
            <Meta time="9:37 AM" read />
          </span>
          <span className={`${styles.received} ${styles.first}`}>
            Can you grab lemons and a bag of ice?
            <Meta time="9:38 AM" />
          </span>
          <span className={styles.received}>
            And bread, if the bakery still has some
            <Meta time="9:39 AM" />
          </span>
          {/* The voice message, once the first take is sent: its row opens and pushes the chat up */}
          <span className={styles.arrival}>
            <span className={styles.arrivalInner}>
              <span className={`${styles.sent} ${styles.first} ${styles.voice}`} data-inspect="hold-to-record-message">
                <span className={styles.play}>
                  <svg className={styles.playIcon} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 4.5v15l12.5-7.5z" />
                  </svg>
                </span>
                <span className={styles.track}>
                  <span className={styles.wave}>
                    {WAVEFORM.map((height, index) => (
                      <span key={index} className={styles.bar} style={{ height }} />
                    ))}
                  </span>
                  <span className={styles.voiceMeta}>
                    <span>0:03</span>
                    <Meta time="9:41 AM" read={false} />
                  </span>
                </span>
              </span>
            </span>
          </span>
        </div>

        <div className={styles.top}>
          <div className={styles.statusBar}>
            <span className={styles.clock}>9:41</span>
            <span className={styles.island} />
            <StatusIcons className={styles.indicators} />
          </div>
          <div className={styles.header}>
            <span className={styles.back}>
              <Icon d={ICONS.back} className={`${styles.icon} ${styles.chevron}`} />
              <span className={styles.unread}>3</span>
            </span>
            <img className={styles.avatar} src={maya} alt="" />
            <span className={styles.contact}>
              <span className={styles.name}>Maya Brooks</span>
              <span className={styles.status}>online</span>
            </span>
            <Icon d={ICONS.video} />
            <Icon d={ICONS.phone} />
          </div>
        </div>

        <div className={styles.composer}>
          <span className={styles.row} data-row="message">
            <Icon d={ICONS.plus} />
            <span className={styles.field}>
              <span className={styles.placeholder}>Message</span>
              <Icon d={ICONS.sticker} className={`${styles.icon} ${styles.sticker}`} />
            </span>
            <Icon d={ICONS.camera} />
            <span className={styles.mic} data-inspect="hold-to-record">
              <Icon d={ICONS.mic} />
            </span>
          </span>
          <span className={styles.row} data-row="recording">
            <span className={styles.timer} data-inspect="hold-to-record-timer">
              <span className={styles.dot} />
              {step.time ?? '0:00'}
            </span>
            <span className={styles.recording}>
              <span className={styles.live} data-inspect="hold-to-record-waveform">
                <span key={step.take} className={styles.liveTrack}>
                  {LIVE.map((height, index) => (
                    <span key={index} style={{ height }} />
                  ))}
                </span>
              </span>
              <span className={styles.hint} data-inspect="hold-to-record-cancel">
                <span className={styles.hintArrow}>‹</span> Slide to cancel
              </span>
            </span>
          </span>
          {/* The trash: it rises where the red dot was, the mic drops in, and it sinks away */}
          <span className={styles.trash}>
            <svg className={styles.fling} viewBox="0 0 24 24" aria-hidden="true">
              <path d={MIC_GLYPH} />
            </svg>
            <svg className={styles.bin} viewBox="0 0 22 22" aria-hidden="true">
              <path className={styles.lid} d="M3 5.5h16M9 5.5V3.8h4v1.7" />
              <path className={styles.can} d="M5.2 7.5h11.6l-1 12.3a1.8 1.8 0 0 1-1.8 1.7H8a1.8 1.8 0 0 1-1.8-1.7z" />
            </svg>
          </span>
        </div>

        {/* Above the finger, the lock: slide up to it and the recording carries on hands-free */}
        <span className={styles.lock} data-inspect="hold-to-record-lock">
          <Icon d={ICONS.lock} />
          <Icon d={ICONS.up} />
        </span>
        {/* Under the finger, the mic grows into a big round button */}
        <span className={styles.big} data-inspect="hold-to-record">
          <svg className={styles.bigMic} viewBox="0 0 24 24" aria-hidden="true">
            <path d={MIC_GLYPH} />
          </svg>
        </span>

        <span className={styles.homeIndicator} />
        {/* The finger: a touch drawn on the screen, as a screen recording shows it */}
        <span className={styles.finger} />
      </div>
    </div>
  );
}
