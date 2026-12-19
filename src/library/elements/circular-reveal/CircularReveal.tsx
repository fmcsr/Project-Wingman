import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import { MATERIAL_DURATION, MATERIAL_EASING } from '../../../motion';
import imani from '../photos/imani.webp';
import kofi from '../photos/kofi.webp';
import rosa from '../photos/rosa.webp';
import styles from './CircularReveal.module.css';

/**
 * Material's easing and durations: the new theme grows out on the emphasized curve over 500ms, and goes back into the
 * button on the accelerating one, a little quicker.
 */
const EASES = {
  '--grow': MATERIAL_EASING.emphasized,
  '--grow-ms': `${MATERIAL_DURATION.long2}ms`,
  '--shrink': MATERIAL_EASING.emphasizedAccelerate,
  '--shrink-ms': `${MATERIAL_DURATION.medium4}ms`,
} as CSSProperties;

/**
 * One moment of the loop: whether the other theme covers the screen, whether a finger is on the theme button, and how
 * long the moment lasts. The button acts as the finger lifts, so the circle starts in the moment after the touch.
 * Moments that `wait` hold while the tile is inspected or out of view.
 */
type Frame = { other: boolean; touch?: boolean; ms: number; wait?: boolean };

/**
 * A tap on the theme button spreads the other theme out of it in a growing circle until it covers the screen; a rest,
 * and a second tap draws it back into the button.
 */
const SCRIPT: Frame[] = [
  { other: false, ms: 2700, wait: true },
  { other: false, touch: true, ms: 160 },
  { other: true, ms: 3100, wait: true },
  { other: true, touch: true, ms: 160 },
];

/** The still picture: the circle on its way, a little past halfway, both themes showing. */
const FINAL: Frame = { other: false, ms: 0 };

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

const CHATS = [
  { photo: imani, name: 'Imani Okafor', text: 'Running five minutes late', time: '9:41', unread: 2 },
  { photo: kofi, name: 'Kofi Mensah', text: 'Photos from Saturday are up', time: '9:12' },
  { photo: rosa, name: 'Rosa Delgado', text: 'Thanks! That works for me.', time: 'Tue' },
];

const ICONS = {
  menu: 'M4 7h16M4 12h16M4 17h16',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.3 15.3 20 20',
  moon: 'M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.8v1.8M12 19.4v1.8M2.8 12h1.8M19.4 12h1.8M5.5 5.5l1.3 1.3M17.2 17.2l1.3 1.3M5.5 18.5l1.3-1.3M17.2 6.8l1.3-1.3',
};

/** The chat list in one theme: the app bar, with the theme button showing the theme it switches to, and three chats. */
function Screen() {
  return (
    <>
      <div className={styles.bar}>
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d={ICONS.menu} />
        </svg>
        <span className={styles.title}>Chats</span>
        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
          <path d={ICONS.search} />
        </svg>
        <span className={styles.toggle}>
          <svg className={`${styles.icon} ${styles.moon}`} viewBox="0 0 24 24" aria-hidden="true">
            <path d={ICONS.moon} />
          </svg>
          <svg className={`${styles.icon} ${styles.sun}`} viewBox="0 0 24 24" aria-hidden="true">
            <path d={ICONS.sun} />
          </svg>
        </span>
      </div>
      <ul className={styles.chats}>
        {CHATS.map((chat) => (
          <li key={chat.name} className={styles.chat}>
            <img className={styles.avatar} src={chat.photo} alt="" />
            <span className={styles.name}>{chat.name}</span>
            <span className={styles.time}>{chat.time}</span>
            <span className={styles.text}>{chat.text}</span>
            {chat.unread && <span className={styles.unread}>{chat.unread}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Circular reveal: a messaging app's chat list on an Android phone, with a button in the app bar that switches between
 * a light and a dark theme. A finger taps it, and the other theme spreads out of the button in a growing circle until
 * it covers the screen; a second tap draws it back into the button. The screen under follows the site's theme and the
 * one revealed is the other, so both themes show in light and in dark mode. The still picture is the circle on its
 * way, a little past halfway.
 */
export function CircularReveal() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const frame = useScript(playing, final);

  return (
    <div
      ref={ref}
      className={styles.tile}
      style={EASES}
      data-other={frame.other || undefined}
      data-touch={frame.touch || undefined}
      data-final={final || undefined}
    >
      <div className={`${styles.screen} ${styles.under}`}>
        <Screen />
      </div>
      <div className={`${styles.screen} ${styles.over}`} data-inspect="circular-reveal">
        <Screen />
      </div>
      <span className={styles.origin} data-inspect="circular-reveal-origin" />
      <span className={styles.finger} />
    </div>
  );
}
