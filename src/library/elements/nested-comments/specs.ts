import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Nested comments element, in the order they appear. `value` fields are the actual values from
 * NestedComments.
 */
export const nestedCommentsSpecs: UiElementSpec[] = [
  {
    id: 'nested-comments',
    name: 'Nested comments',
    htmlTag: '<section aria-label="Comments">',
    variant: 'Threaded · replies indented under their parent',
    summary:
      'A discussion laid out as a tree: every reply sits indented under the comment it answers, so side conversations stay together and any branch can be folded away.',
    aliases: [
      'comment thread',
      'threaded comments',
      'reply tree',
      'discussion thread',
      'comment section',
      'replies under replies',
      'the indented comments',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Indentation',
        value: '26px per level',
        plain:
          'Each level of reply moves a step to the right, so how far in a comment sits says who it’s answering. Deep threads stop indenting after a few levels and link on instead.',
      },
      {
        kind: 'behavior',
        term: 'Sort order',
        value: 'Best · top-level comments only',
        plain:
          'The first comments are sorted by votes, or by newest; replies stay under their parent whatever the order, so a conversation never gets split.',
      },
      {
        kind: 'behavior',
        term: 'Built from nested lists',
        value: '<ul> in <li> · <details> to fold',
        plain:
          'Each comment holds a list of its replies, and each reply can hold its own. On the web HTML’s <details> and <summary> can do the folding; in SwiftUI a DisclosureGroup can.',
      },
      {
        kind: 'behavior',
        term: 'Folded state is remembered',
        plain:
          'A branch someone folds stays folded while they read on, and the page can open with long branches folded already, showing just how many replies they hold.',
      },
    ],
    platforms: {
      ios: { name: 'Threaded comments', api: 'Custom view; no built-in component' },
      android: { name: 'Threaded comments', api: 'Custom view; no built-in component' },
      web: { name: 'Nested comments', api: 'Custom view; no built-in component' },
    },
    useInstead: [
      {
        element: 'drawer',
        when: 'For a side conversation about one message in a chat, opened in a panel beside it rather than indented under it.',
      },
      {
        element: 'infinite-scroll',
        when: 'For a long flat feed of posts where replies don’t need to sit under each other.',
      },
      { element: 'accordion', when: 'For a fixed set of questions and answers rather than a conversation.' },
    ],
  },
  {
    id: 'nested-comments-comment',
    name: 'Comment',
    htmlTag: '<article>',
    variant: 'Avatar · name · age · text · actions',
    summary:
      'One message in the thread: who wrote it and how long ago on a single small line, the text under it, and what you can do with it underneath.',
    aliases: ['post', 'message', 'comment card', 'a single reply'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Byline',
        value: '24px avatar · 12px name 600 · age in gray',
        plain: 'A compact line, so the text is what stands out; the age is relative (“5h”) because recency matters more than the date.',
      },
      {
        kind: 'appearance',
        term: 'Body text',
        value: { light: '14px / 20px · #2a3c42', dark: '14px / 20px · #d2dadd' },
        plain: 'Lined up under the name rather than the avatar, so every comment at a level starts at the same edge.',
      },
    ],
  },
  {
    id: 'nested-comments-thread-line',
    name: 'Thread line',
    htmlTag: '<div>',
    variant: '1px · curves into each reply',
    summary:
      'The thin line running down from a comment’s avatar to its replies, curving into each one. It shows what answers what, and clicking anywhere on it folds that branch.',
    aliases: ['reply line', 'connector line', 'indent guide', 'the line on the left'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Elbow',
        value: { light: '1px #d9e0e3 · border-bottom-left-radius: 12px', dark: '1px #2f393e · border-bottom-left-radius: 12px' },
        plain:
          'The line drops down from the parent’s avatar and turns into each reply’s avatar with a rounded corner; it stops at the last reply.',
      },
      {
        kind: 'behavior',
        term: 'Click to fold',
        value: { light: 'hover: #6f8189', dark: 'hover: #8a9ea6' },
        plain:
          'The whole line is a target, far easier to hit than a small button: it darkens under the pointer, and a click folds the branch it belongs to.',
      },
    ],
  },
  {
    id: 'nested-comments-toggle',
    name: 'Fold button',
    htmlTag: '<button aria-expanded="true">',
    variant: '⊖ on the line, beside the actions',
    summary:
      'A small circled minus sitting on the thread line next to a comment’s actions: the visible version of what clicking the line does.',
    aliases: ['collapse button', 'minus button', 'hide replies'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Circled minus',
        value: '16px · 1px border',
        plain: 'Drawn over the line with the page’s color behind it, so the line seems to pass through it.',
      },
      {
        kind: 'behavior',
        term: 'aria-expanded',
        value: 'true → false',
        plain:
          'Screen readers hear whether the branch is open or folded, and keyboard users reach the fold with Tab, since a line can’t be tabbed to.',
      },
    ],
  },
  {
    id: 'nested-comments-vote',
    name: 'Vote buttons',
    htmlTag: '<button aria-pressed="false">',
    variant: 'Up · score · down',
    summary:
      'An arrow up, the comment’s score and an arrow down. Votes decide which comments rise to the top when the thread is sorted by Best.',
    aliases: ['upvote', 'downvote', 'karma', 'score', 'the arrows'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Voted state',
        value: { light: 'fill: #2f6ce5', dark: 'fill: #6d9eff' },
        plain: 'An upvote fills the arrow and colors the score, so you can see at a glance what you’ve voted on.',
      },
      {
        kind: 'behavior',
        term: 'Toggle',
        value: '87 → 88 · click again to take it back',
        plain:
          'The score changes the moment you click, before the server answers; a second click takes the vote back, and clicking the other arrow switches it.',
      },
      {
        kind: 'behavior',
        term: 'Rolling digits',
        value: 'translate 70% → 0 · 240ms',
        plain: 'The new score slides in from below on a vote, and from above when a vote is taken back.',
      },
    ],
  },
  {
    id: 'nested-comments-reply',
    name: 'Reply',
    htmlTag: '<button>',
    variant: 'Speech bubble · opens a box under the comment',
    summary:
      'Answers this comment rather than the post: the box to write in opens right under it, and the answer lands one level further in.',
    aliases: ['answer', 'respond', 'reply link'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Inline reply box',
        plain: 'The box opens in place under the comment, so you can see what you’re answering while you write.',
      },
      {
        kind: 'appearance',
        term: 'Quiet actions',
        value: '12px 600 · gray · round hover fill',
        plain: 'Reply, Share and the rest stay gray and small, so they don’t compete with what people wrote.',
      },
    ],
  },
  {
    id: 'nested-comments-more',
    name: 'Folded branch',
    htmlTag: '<button aria-expanded="false">',
    variant: '⊕ 3 more replies',
    summary:
      'What a folded branch leaves behind: a single row with a circled plus and how many replies it holds. A click opens them again.',
    aliases: ['more replies', 'collapsed thread', 'show replies', 'load more replies'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Collapse transition',
        value: 'grid-template-rows: 1fr → 0fr · 280ms',
        plain: 'The replies shrink away and the comments below move up smoothly, so you don’t lose your place.',
      },
      {
        kind: 'appearance',
        term: 'Reply count',
        value: '3 more replies · counts every level',
        plain: 'It counts the replies to the replies too, so you know how much is folded before you open it.',
      },
    ],
  },
  {
    id: 'nested-comments-op',
    name: 'OP tag',
    htmlTag: '<span>',
    variant: 'Beside the name · accent blue',
    summary:
      'Marks the person who started the discussion wherever they reply, so you can tell their answers from everyone else’s.',
    aliases: ['original poster', 'author badge', 'poster tag'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Author badge',
        value: { light: '11px 700 · #2f6ce5', dark: '11px 700 · #6d9eff' },
        plain: 'Two small bold letters in the accent, right after the name, easy to spot while skimming.',
      },
    ],
  },
];
