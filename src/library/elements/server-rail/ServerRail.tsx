import { useEffect, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useDemoMotion } from '../../../demos/motion';
import amani from '../photos/amani.webp';
import dumplings from '../photos/dumplings.webp';
import kofi from '../photos/kofi.webp';
import liv from '../photos/liv.webp';
import nico from '../photos/nico.webp';
import rosa from '../photos/rosa.webp';
import lanterns from '../photos/thousand-lights.webp';
import trail from '../photos/trail.webp';
import styles from './ServerRail.module.css';

type CommunityId = 'pixel' | 'night' | 'trail' | 'dumpling' | 'synth' | 'lantern';

/** The two communities the loop opens: their channel lists and the conversation in the open channel. */
type Opened = 'pixel' | 'trail';

type Community = {
  id: CommunityId;
  name: string;
  /** Its icon: a photo, a mark of its own, or its initials on a plain circle. */
  icon: { photo: string } | { mark: ReactNode } | { initials: string };
  /** New messages are waiting: the small pill. Trailheads' depends on its mention (see Step). */
  unread?: boolean;
  /** Left out on a short tile, so Add a community stays in view under the rest. */
  extra?: boolean;
};

/** A sprout in pixels, eight squares to a side, on dark soil green: Pixel Garden's own mark. */
const PIXEL_SPROUT = (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" fill="#23402f" />
    <g fill="#f49cbb">
      <rect x="20" y="8" width="8" height="4" />
      <rect x="16" y="12" width="4" height="8" />
      <rect x="28" y="12" width="4" height="8" />
      <rect x="20" y="20" width="8" height="4" />
    </g>
    <rect x="20" y="12" width="8" height="8" fill="#ffd166" />
    <g fill="#7bd389">
      <rect x="22" y="24" width="4" height="16" />
      <rect x="14" y="28" width="8" height="4" />
      <rect x="26" y="32" width="8" height="4" />
    </g>
  </svg>
);

/** A sine wave across a dark navy disc: Synth Lab's mark. */
const SYNTH_WAVE = (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" fill="#1c2636" />
    <path
      d="M9 24c3-9 6-9 7.5 0s4.5 9 7.5 0 6-9 7.5 0 4.5 9 7.5 0"
      fill="none"
      stroke="#ffcf5c"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

/** The communities in the rail, top to bottom. Pixel Garden is open when the loop starts. */
const COMMUNITIES: Community[] = [
  { id: 'pixel', name: 'Pixel Garden', icon: { mark: PIXEL_SPROUT } },
  { id: 'night', name: 'Night Shift', icon: { initials: 'NS' }, unread: true },
  { id: 'trail', name: 'Trailheads', icon: { photo: trail } },
  { id: 'dumpling', name: 'Dumpling Club', icon: { photo: dumplings }, extra: true },
  { id: 'synth', name: 'Synth Lab', icon: { mark: SYNTH_WAVE }, unread: true },
  { id: 'lantern', name: 'Lantern Walks', icon: { photo: lanterns }, extra: true },
];

type Channel = { name: string; unread?: boolean };
type Message = { photo: string; author: string; time: string; text: ReactNode; mention?: boolean };

type Place = { text: Channel[]; voice: string; current: string; topic: string; messages: Message[] };

/** What each opened community shows beside the rail: its channels, the open one, and the latest messages there. */
const PLACES: Record<Opened, Place> = {
  pixel: {
    text: [
      { name: 'welcome' },
      { name: 'general' },
      { name: 'show-and-tell', unread: true },
      { name: 'palettes' },
      { name: 'critiques' },
    ],
    voice: 'Studio',
    current: 'general',
    topic: 'Small sprites, big feelings',
    messages: [
      {
        photo: rosa,
        author: 'Rosa',
        time: '9:12 AM',
        text: 'Finished the little greenhouse sprite: 16 × 16, four colors.',
      },
      { photo: nico, author: 'Nico', time: '9:14 AM', text: 'The light through the glass is so good.' },
    ],
  },
  trail: {
    text: [
      { name: 'announcements' },
      { name: 'trail-reports' },
      { name: 'meetups' },
      { name: 'gear-swap', unread: true },
      { name: 'photos' },
    ],
    voice: 'Campfire',
    current: 'meetups',
    topic: 'Plan the next walk',
    messages: [
      {
        photo: kofi,
        author: 'Kofi',
        time: '8:47 AM',
        text: (
          <>
            <span className={styles.mention}>@Liv</span> still up for the ridge loop on Saturday? North lot at 8.
          </>
        ),
        mention: true,
      },
      { photo: amani, author: 'Amani', time: '8:52 AM', text: 'I’ll bring spare poles for anyone who needs them.' },
    ],
  },
};

/** Where the pointer is: resting on the channel list, or on one of the rail's icons. */
type Spot = 'rest' | CommunityId;

/**
 * One beat of the loop: where the pointer is, the icon under it (it squares off, its pill grows to 20px and its name
 * shows), whether it's pressing, the open community, whether Trailheads has a mention waiting for Liv (its red count
 * and its unread pill), and how long the beat lasts.
 */
type Step = { at: Spot; hover?: CommunityId; press?: boolean; selected: Opened; mention: boolean; ms: number };

/**
 * The pointer comes to the rail and rests on Night Shift, which names itself; it moves down to Trailheads, which has a
 * mention, and clicks: its pill grows to full height, the red count clears and the channel list beside the rail
 * switches to Trailheads. It goes back to Pixel Garden and opens it again, then leaves; a new mention arrives in
 * Trailheads and the red count pops back.
 */
const STEPS: Step[] = [
  { at: 'rest', selected: 'pixel', mention: true, ms: 1100 },
  { at: 'night', selected: 'pixel', mention: true, ms: 480 },
  { at: 'night', hover: 'night', selected: 'pixel', mention: true, ms: 1300 },
  { at: 'trail', selected: 'pixel', mention: true, ms: 260 },
  { at: 'trail', hover: 'trail', selected: 'pixel', mention: true, ms: 1000 },
  { at: 'trail', hover: 'trail', press: true, selected: 'pixel', mention: true, ms: 130 },
  { at: 'trail', hover: 'trail', selected: 'trail', mention: false, ms: 2100 },
  { at: 'pixel', selected: 'trail', mention: false, ms: 420 },
  { at: 'pixel', hover: 'pixel', selected: 'trail', mention: false, ms: 800 },
  { at: 'pixel', hover: 'pixel', press: true, selected: 'trail', mention: false, ms: 130 },
  { at: 'pixel', hover: 'pixel', selected: 'pixel', mention: false, ms: 900 },
  { at: 'rest', selected: 'pixel', mention: false, ms: 900 },
  { at: 'rest', selected: 'pixel', mention: true, ms: 1300 },
];

/** Reduced motion: the pointer on Night Shift with its name showing, Pixel Garden open, Trailheads' mention waiting. */
const FINAL = 2;

/** The icon whose name the tooltip shows: the one under the pointer, or the last one, while the tooltip fades. */
function tooltipFor(index: number): CommunityId {
  for (let back = 0; back < STEPS.length; back++) {
    const hover = STEPS[(index - back + STEPS.length) % STEPS.length].hover;
    if (hover) return hover;
  }
  return 'night';
}

function useLoop(playing: boolean, final: boolean) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (final || !playing) return;
    const id = window.setTimeout(() => setIndex((current) => (current + 1) % STEPS.length), STEPS[index].ms);
    return () => window.clearTimeout(id);
  }, [index, playing, final]);

  return final ? FINAL : index;
}

/** Stroke icons on a 24px grid; color and width come from the stylesheet. */
const ICONS = {
  hash: 'M10 4 8 20M16 4l-2 16M4.5 9h15.5M4 15h15.5',
  speaker: 'M4 9.5v5h3.5l4.5 4v-13l-4.5 4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
  chevron: 'M7 10l5 5 5-5',
  mic: 'M12 3.5a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-5 0V6A2.5 2.5 0 0 1 12 3.5zM6.5 10.5a5.5 5.5 0 0 0 11 0M12 16v4.5',
  headphones: 'M4.5 16v-3.5a7.5 7.5 0 0 1 15 0V16M4.5 14H7v5H5.5a1 1 0 0 1-1-1zM19.5 14H17v5h1.5a1 1 0 0 0 1-1z',
  cog: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13.5a7.6 7.6 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5A7.6 7.6 0 0 0 7 6.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.4 1 2-3.4z',
  plus: 'M12 5v14M5 12h14',
};

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg className={`${styles.glyph} ${className ?? ''}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function CommunityIcon({ community }: { community: Community }) {
  const { icon } = community;
  if ('photo' in icon) {
    return (
      <span className={styles.icon} data-inspect="server-rail-icon">
        <img className={styles.photo} src={icon.photo} alt="" width={48} height={48} />
      </span>
    );
  }
  if ('mark' in icon) {
    return (
      <span className={styles.icon} data-inspect="server-rail-icon">
        {icon.mark}
      </span>
    );
  }
  return (
    <span className={styles.icon} data-kind="initials" data-inspect="server-rail-icon">
      {icon.initials}
    </span>
  );
}

/**
 * Server rail: a chat app for communities in Discord's idiom, the rail of round community icons down its left edge
 * beside the open community's channel list (and, on wider tiles, its conversation). The direct messages button sits
 * apart at the top, Add a community at the bottom. A white pill on the rail's edge marks unread communities (short),
 * the one under the pointer (taller) and the open one (full height); the icon under the pointer squares off and its
 * name shows in a tooltip; a red count marks a mention. The loop opens Trailheads, where Liv was mentioned, then goes
 * back to Pixel Garden, and a new mention arrives.
 */
export function ServerRail() {
  const { ref, playing, final } = useDemoMotion<HTMLDivElement>();
  const index = useLoop(playing, final);
  const step = STEPS[index];
  const tooltip = tooltipFor(index);
  const place = PLACES[step.selected];
  const open = COMMUNITIES.find((community) => community.id === step.selected);

  return (
    <div
      ref={ref}
      className={styles.tile}
      data-at={step.at}
      data-press={step.press || undefined}
      data-tip={step.hover ? '' : undefined}
      style={{ '--tip-slot': COMMUNITIES.findIndex((community) => community.id === tooltip) } as CSSProperties}
    >
      <div className={styles.app}>
        <nav className={styles.rail} aria-label="Communities" data-inspect="server-rail">
          <span className={styles.item}>
            <span className={styles.home} data-inspect="server-rail-home">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5.5 5h13A2.5 2.5 0 0 1 21 7.5v7.5a2.5 2.5 0 0 1-2.5 2.5h-7l-4.5 3.5v-3.5h-1.5A2.5 2.5 0 0 1 3 15V7.5A2.5 2.5 0 0 1 5.5 5z" />
              </svg>
            </span>
          </span>
          <span className={styles.separator} />
          {COMMUNITIES.map((community) => {
            const selected = step.selected === community.id;
            const unread = community.id === 'trail' ? step.mention : community.unread;
            return (
              <span
                key={community.id}
                className={styles.item}
                data-selected={selected || undefined}
                data-hover={step.hover === community.id || undefined}
                data-unread={(unread && !selected) || undefined}
                data-press={(step.press && step.hover === community.id) || undefined}
                data-extra={community.extra || undefined}
              >
                <span className={styles.pill} data-inspect="server-rail-pill" />
                <CommunityIcon community={community} />
                {community.id === 'trail' && (
                  <span
                    className={styles.badge}
                    data-shown={step.mention || undefined}
                    data-inspect="server-rail-badge"
                  >
                    1
                  </span>
                )}
              </span>
            );
          })}
          <span className={styles.item}>
            <span className={styles.add} data-inspect="server-rail-add">
              <Icon d={ICONS.plus} />
            </span>
          </span>
        </nav>

        <div className={styles.sidebar}>
          <div className={styles.header}>
            <span className={styles.name}>{open?.name}</span>
            <Icon d={ICONS.chevron} className={styles.chevron} />
          </div>
          <div className={styles.channels}>
            <span className={styles.category}>
              <Icon d={ICONS.chevron} />
              Text channels
            </span>
            {place.text.map((channel) => (
              <span
                key={channel.name}
                className={styles.channel}
                data-current={channel.name === place.current || undefined}
                data-unread={channel.unread || undefined}
              >
                <Icon d={ICONS.hash} />
                <span className={styles.channelName}>{channel.name}</span>
              </span>
            ))}
            <span className={styles.category}>
              <Icon d={ICONS.chevron} />
              Voice channels
            </span>
            <span className={styles.channel}>
              <Icon d={ICONS.speaker} />
              <span className={styles.channelName}>{place.voice}</span>
            </span>
          </div>
          <div className={styles.panel}>
            <span className={styles.me}>
              <img className={styles.avatar} src={liv} alt="" width={32} height={32} />
              <span className={styles.status} />
            </span>
            <span className={styles.who}>
              <span className={styles.myName}>Liv</span>
              <span className={styles.online}>Online</span>
            </span>
            <span className={styles.controls}>
              <Icon d={ICONS.mic} />
              <Icon d={ICONS.headphones} className={styles.optional} />
              <Icon d={ICONS.cog} />
            </span>
          </div>
        </div>

        <div className={styles.chat}>
          <div className={styles.chatHeader}>
            <Icon d={ICONS.hash} />
            <span className={styles.chatName}>{place.current}</span>
            <span className={styles.topic}>{place.topic}</span>
          </div>
          <div className={styles.messages}>
            {place.messages.map((message) => (
              <div key={message.author} className={styles.message} data-mention={message.mention || undefined}>
                <img className={styles.face} src={message.photo} alt="" width={40} height={40} />
                <span className={styles.byline}>
                  <span className={styles.author}>{message.author}</span>
                  <span className={styles.time}>Today at {message.time}</span>
                </span>
                <span className={styles.text}>{message.text}</span>
              </div>
            ))}
          </div>
          <div className={styles.composer}>Message #{place.current}</div>
        </div>
      </div>

      <span className={styles.tooltip} role="tooltip" data-inspect="server-rail-tooltip">
        {COMMUNITIES.find((community) => community.id === tooltip)?.name}
      </span>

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
