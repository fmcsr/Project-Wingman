import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { IOS_SPRINGS, springEasing } from '../../../motion';
import nico from '../photos/nico.webp';
import styles from './FollowButton.module.css';

/**
 * SwiftUI's springs as CSS easings: the button's width, its label and the count move on the smooth spring, with no
 * overshoot; the press answers on the snappy one; the confirmation slides up and away on the smooth one.
 */
const SMOOTH = springEasing(IOS_SPRINGS.smooth);
const SNAPPY = springEasing(IOS_SPRINGS.snappy);

const SPRINGS = {
  '--smooth': SMOOTH.easing,
  '--smooth-ms': `${SMOOTH.duration}ms`,
  '--snappy': SNAPPY.easing,
  '--snappy-ms': `${SNAPPY.duration}ms`,
} as CSSProperties;

/** Where a finger touches: Follow, the wider Following, or Unfollow in the confirmation. */
type Touch = 'follow' | 'following' | 'unfollow';

/**
 * One moment of the loop: whether Nico is followed, whether the confirmation is up, where a finger is down, and how
 * long the moment lasts. A button acts when the finger lifts, so each touch is a moment of its own before the change.
 * Moments that `wait` hold while the tile is inspected or out of view.
 */
type Frame = { following: boolean; confirm?: boolean; touch?: Touch; ms: number; wait?: boolean };

/**
 * A tap on Follow: the filled button grows into an outlined Following with a check, and the count goes up by one. A
 * second tap asks to confirm; Unfollow, and the button and the count go back.
 */
const SCRIPT: Frame[] = [
  { following: false, ms: 1600, wait: true },
  { following: false, touch: 'follow', ms: 170 },
  { following: true, ms: 2000, wait: true },
  { following: true, touch: 'following', ms: 170 },
  { following: true, confirm: true, ms: 1200 },
  { following: true, confirm: true, touch: 'unfollow', ms: 170 },
  { following: false, ms: 1100 },
];

/** The still picture: Nico followed, the check and the new count in place. */
const FINAL: Frame = { following: true, ms: 0 };

/** Steps through the script; each frame lasts its own time, and a waiting frame held while not playing starts over. */
function useScript(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);
  const held = final || (SCRIPT[index].wait === true && !playing);

  useEffect(() => {
    if (held) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % SCRIPT.length), SCRIPT[index].ms);
    return () => window.clearTimeout(id);
  }, [index, held]);

  return final ? FINAL : SCRIPT[index];
}

/**
 * Follow button: the top of a profile in a social app on an iPhone. A finger taps Follow; the filled pill grows
 * leftward into an outlined Following with a check that draws itself, and the follower count rolls up by one. Tapped
 * again, it asks first, in a confirmation that slides up from the bottom; Unfollow, and it all goes back. The still
 * picture is the profile followed.
 */
export function FollowButton() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useScript(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={SPRINGS}
      data-following={frame.following || undefined}
      data-confirm={frame.confirm || undefined}
      data-touch={frame.touch}
    >
      <div className={styles.banner} />
      <img className={styles.avatar} src={nico} alt="" />

      <span className={styles.button} data-inspect="follow-button">
        <span className={styles.fill} />
        <span className={styles.outline}>
          <span className={styles.edge} />
          <span className={styles.face} />
        </span>
        <span className={styles.follow}>Follow</span>
        <span className={styles.following}>
          <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5.5 12.5l4.2 4.2L18.5 7.8" pathLength="1" />
          </svg>
          Following
        </span>
      </span>

      <div className={styles.about}>
        <span className={styles.name}>Nico Ferraro</span>
        <span className={styles.handle}>@nicoferraro</span>
        <p className={styles.bio}>Street photographer in Milan. Film, mostly.</p>
        <p className={styles.counts}>
          <span>
            <b>318</b> Following
          </span>
          <span data-inspect="follow-button-count">
            <b>
              2,48
              <span className={styles.digit}>
                <span className={styles.roll}>
                  <span>1</span>
                  <span>2</span>
                </span>
              </span>
            </b>{' '}
            Followers
          </span>
        </p>
      </div>

      <span className={styles.scrim} />
      <div className={styles.sheet} role="dialog" aria-label="Unfollow @nicoferraro?" data-inspect="follow-button-confirm">
        <div className={styles.group}>
          <span className={styles.title}>Unfollow @nicoferraro?</span>
          <span className={styles.unfollow}>Unfollow</span>
        </div>
        <span className={styles.cancel}>Cancel</span>
      </div>

      {(['follow', 'following', 'unfollow'] as const).map((spot) => (
        <span key={spot} className={styles.finger} data-for={spot} />
      ))}
    </div>
  );
}
