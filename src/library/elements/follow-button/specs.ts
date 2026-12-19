import type { UiElementSpec } from '../../../catalog';
import { IOS_SPRINGS } from '../../../motion';

const { smooth, snappy } = IOS_SPRINGS;
const SMOOTH = `spring, ${smooth.duration}s, bounce ${smooth.bounce} (SwiftUI .smooth)`;

/**
 * Parts of the Follow button element, in the order they appear. `value` fields are the actual values from
 * FollowButton, and its springs are the ones FollowButton moves with.
 */
export const followButtonSpecs: UiElementSpec[] = [
  {
    id: 'follow-button',
    name: 'Follow button',
    htmlTag: '<button aria-pressed="true">',
    variant: 'Follow → Following',
    summary:
      'A button that turns into what it did: tapped, the filled Follow grows into an outlined Following with a check. The change in shape is the feedback, so people see it worked without reading, and the quieter outline says there’s nothing left to do.',
    aliases: [
      'follow toggle button',
      'subscribe button',
      'following button',
      'add friend button',
      'connect button',
      'follow unfollow',
      'the button that says following after you tap it',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Width follows the label',
        value: `78 → 112px, right edge fixed · clip-path: inset() · ${SMOOTH}`,
        plain:
          'The pill grows to the left to fit Following and its check, and settles without overshooting, so it reads as the same button changing rather than a new one appearing. The clip moves, not the width, so nothing around it is laid out again.',
      },
      {
        kind: 'behavior',
        term: 'Filled to outlined',
        value: 'the fill fades out as the outline fades in · 150ms',
        plain:
          'Filled while there’s something to do, outlined once it’s done: after the tap the button steps back and the profile comes first again.',
      },
      {
        kind: 'behavior',
        term: 'Label slides with the middle',
        value: `the labels cross over in 150ms, moving 17px with the pill’s middle · ${SMOOTH}`,
        plain: 'Follow fades out and Following fades in, both sliding with the pill’s middle as it grows, so the words stay centered.',
      },
      {
        kind: 'behavior',
        term: 'Check',
        value: `draws, stroke-dashoffset 1 → 0 · ${SMOOTH}, 120ms in`,
        plain: 'A check draws itself just after the pill starts to grow: the clearest sign that the tap did something.',
      },
      {
        kind: 'behavior',
        term: 'Press',
        value: `scale: 0.96 while the finger is down · spring, ${snappy.duration}s, bounce ${snappy.bounce} (SwiftUI .snappy)`,
        plain: 'The button gives under the finger right away; the change itself waits for the finger to lift, as buttons do.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'no growing, sliding or rolling · the button and the count change in place, a 150ms crossfade',
        plain: 'When people turn motion down, the new button and the new count simply fade in where the old ones were.',
      },
      {
        kind: 'behavior',
        term: 'Pressed, not renamed',
        value: 'aria-pressed="true" · the accessible name stays Follow',
        plain:
          'For screen readers it’s one toggle, Follow, that is pressed or not; the visible word Following is for the eye. Changing both would announce a different button each time.',
      },
      {
        kind: 'appearance',
        term: 'Pill',
        value: {
          light: 'Follow: background #0f1419, color #ffffff · Following: 1px #cfd9de outline · 32px tall, 15px bold',
          dark: 'Follow: background #eff3f4, color #0f1419 · Following: 1px #536471 outline · 32px tall, 15px bold',
        },
        plain: 'A pill in the text color while you don’t follow, an outline in the page’s color once you do.',
      },
    ],
    platforms: {
      ios: {
        name: 'Follow button',
        api: 'Custom view; no built-in component (a SwiftUI Toggle with .toggleStyle(.button) for a plain one)',
      },
      android: { name: 'Toggle button', api: 'Jetpack Compose Material 3 ToggleButton' },
      web: { name: 'Toggle button', api: 'HTML <button aria-pressed>' },
    },
    useInstead: [
      {
        element: 'toggle-switch',
        when: 'For a setting that turns something on or off, like notifications, rather than following a person.',
      },
      {
        element: 'like-animation',
        when: 'For reacting to one post: a lighter act, undone with another tap and no question.',
      },
      {
        element: 'hover-card',
        when: 'To let people follow someone from a mention, without opening their profile.',
      },
    ],
  },
  {
    id: 'follow-button-count',
    name: 'Follower count',
    variant: '2,481 → 2,482',
    summary:
      'How many people follow the profile. It goes up by one with the tap, only the digit that changes rolling, so people see their own follow counted.',
    aliases: ['followers', 'follower number', 'count that goes up'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Digit roll',
        value: `the last digit moves up a line, 17px · ${SMOOTH}, 80ms in`,
        plain: 'The new digit comes up from below as the old one leaves, up for one more and down for one less.',
      },
      {
        kind: 'appearance',
        term: 'Figures',
        value: '13.5px · font-weight: 700 · tabular-nums',
        plain: 'Bold figures of equal width, so the count doesn’t shift sideways as a digit changes.',
      },
    ],
  },
  {
    id: 'follow-button-confirm',
    name: 'Unfollow confirmation',
    htmlTag: '<dialog>',
    variant: 'Action sheet · Unfollow or Cancel',
    summary:
      'The question the second tap asks before unfollowing. Following is easy to undo and costs nothing, but an unfollow by accident is awkward to notice and repair, so only that direction asks.',
    aliases: ['unfollow prompt', 'are you sure', 'confirmation dialog'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Slide up',
        value: `.confirmationDialog · translateY from below the screen to 0 · ${SMOOTH} · the page dims to 25% black`,
        plain: 'The sheet rises from the bottom edge, near the thumb, and goes back down the same way when either choice is tapped.',
      },
      {
        kind: 'appearance',
        term: 'Choices',
        value: {
          light: 'Unfollow #ff3b30 · Cancel #007aff, semibold · rows 44px · border-radius: 14px',
          dark: 'Unfollow #ff453a · Cancel #0a84ff, semibold · rows 44px · border-radius: 14px',
        },
        plain: 'Unfollow in red, as a destructive choice, and Cancel apart below it, the easy way out.',
      },
    ],
  },
];
