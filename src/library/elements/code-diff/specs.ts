import type { UiElementSpec } from '../../../catalog';

/** Parts of the Code diff element, in the order they appear. `value` fields are the actual values from CodeDiff. */
export const codeDiffSpecs: UiElementSpec[] = [
  {
    id: 'code-diff',
    name: 'Code diff',
    htmlTag: '<table>',
    variant: 'Unified · one column',
    summary:
      'What a change does to a file, line by line: removed lines in red, added lines in green, a few unchanged lines around them for context. It’s where code review happens.',
    aliases: [
      'diff',
      'diff view',
      'changes view',
      'files changed',
      'pull request diff',
      'red and green lines',
      'before and after code',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Unified view',
        value: 'one column · old and new numbers side by side',
        plain:
          'Removed and added lines share one column, the old above the new. A split view puts the old file on the left and the new one on the right instead, which suits wide screens.',
      },
      {
        kind: 'behavior',
        term: 'Context lines',
        value: '3 unchanged lines around each change',
        plain:
          'Each change comes with a few unchanged lines around it, so you can see where it sits; the rest of the file stays folded until you expand it.',
      },
      {
        kind: 'behavior',
        term: 'Single comment or review',
        value: 'Comment now · or hold for a review',
        plain:
          'A comment can go out at once, or be held back with others and sent as one review, with a verdict such as Approve or Request changes.',
      },
      {
        kind: 'appearance',
        term: 'Code font',
        value: '12px Roboto Mono · 20px lines',
        plain: 'A monospace face, every character the same width, so indentation and columns line up as they do in an editor.',
      },
    ],
    platforms: {
      ios: { name: 'Diff view', api: 'Custom view; no built-in component' },
      android: { name: 'Diff view', api: 'Custom view; no built-in component' },
      web: { name: 'Diff view', api: 'Custom view; no built-in component' },
    },
    useInstead: [
      {
        element: 'live-cursors',
        when: 'When people edit the same document together as they go, rather than reviewing a finished change.',
      },
      {
        element: 'nested-comments',
        when: 'For a discussion about the change as a whole rather than about particular lines.',
      },
    ],
  },
  {
    id: 'code-diff-file-header',
    name: 'File header',
    htmlTag: '<div>',
    variant: 'Path · lines added and removed · Viewed',
    summary:
      'The bar on top of each file: its path, how many lines it adds and removes, and controls to fold it or mark it as viewed.',
    aliases: ['file bar', 'file title', 'path bar'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Diffstat',
        value: { light: '+3 −2 · #1f8a47 and #cf2f3c squares', dark: '+3 −2 · #3fb36a and #f0565f squares' },
        plain: 'How many lines the file adds and removes, and five small squares showing the share of each in green and red.',
      },
      {
        kind: 'behavior',
        term: 'Sticky header',
        plain: 'While you scroll through a long file its header stays pinned to the top, so you always know which file you’re in.',
      },
    ],
  },
  {
    id: 'code-diff-viewed',
    name: 'Viewed checkbox',
    htmlTag: '<input type="checkbox">',
    variant: 'Unchecked · checked folds the file',
    summary:
      'Marks a file as reviewed. Checked, the file folds away, so a reviewer can work down a long list and see what’s left.',
    aliases: ['mark as viewed', 'reviewed checkbox', 'seen toggle'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Folds the file',
        value: 'checked → collapsed',
        plain:
          'A viewed file stays folded, like the second file here, and unchecks itself if new changes arrive in it, so nothing slips past.',
      },
      {
        kind: 'appearance',
        term: 'Checked box',
        value: { light: '14px · #2563eb', dark: '14px · #4f8ef7' },
        plain: 'Filled with the accent and a white check once ticked.',
      },
    ],
  },
  {
    id: 'code-diff-hunk',
    name: 'Hunk header',
    htmlTag: '<tr>',
    variant: '@@ -5,7 +5,8 @@',
    summary:
      'The blue row that starts a block of changes: which lines of the old and new file follow, then the nearest line above them for orientation.',
    aliases: ['chunk header', 'at-at line', 'hunk'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Line ranges',
        value: '-5,7 +5,8',
        plain: 'Seven lines from line 5 of the old file, eight from line 5 of the new one: the change adds a line overall.',
      },
      {
        kind: 'behavior',
        term: 'Expand',
        plain: 'The button in its number column unfolds more of the unchanged lines above, when the context shown isn’t enough.',
      },
      {
        kind: 'appearance',
        term: 'Hunk background',
        value: { light: '#e8f1fd', dark: 'rgb(70 140 250 / 0.1)' },
        plain: 'A pale blue, so the start of each block stands apart from the red and green lines.',
      },
    ],
  },
  {
    id: 'code-diff-line-number',
    name: 'Line numbers',
    htmlTag: '<td>',
    variant: 'Old · new',
    summary:
      'Two columns of numbers: where the line was in the old file and where it is in the new one. A removed line only has an old number, an added line only a new one.',
    aliases: ['gutter', 'numbers column', 'line no.'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Two number columns',
        value: '40px each · right-aligned · muted',
        plain: 'Unchanged lines show both numbers, which drift apart below an added line: here the closing brace is line 11, then 12.',
      },
      {
        kind: 'behavior',
        term: 'Link to a line',
        plain: 'Clicking a number selects that line and puts it in the page’s address, to send someone straight to it.',
      },
    ],
  },
  {
    id: 'code-diff-deletion',
    name: 'Removed line',
    htmlTag: '<tr>',
    variant: 'Red · −',
    summary: 'A line the change takes out: pale red, with a minus before the code.',
    aliases: ['red line', 'deleted line', 'minus line'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Removed colors',
        value: { light: '#fdeff0 · number #fadadd', dark: 'rgb(244 84 84 / 0.1) · number 0.2' },
        plain: 'The number column takes a stronger red than the code, so removed lines are easy to spot down the edge.',
      },
      {
        kind: 'appearance',
        term: 'Sign column',
        value: '− before the code',
        plain: 'The minus says it without color too, for anyone who can’t tell red from green.',
      },
    ],
  },
  {
    id: 'code-diff-word',
    name: 'Changed words',
    htmlTag: '<span>',
    variant: 'Inside a changed line',
    summary:
      'Within a removed and added pair, just the part that differs gets a stronger color, so a one-character fix doesn’t hide in a whole red and green line.',
    aliases: ['word diff', 'inline highlight', 'changed characters'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Word highlight',
        value: { light: 'removed #f5b5bd · added #a9e5bb', dark: 'rgb(244 84 84 / 0.4) · rgb(52 186 97 / 0.4)' },
        plain: 'A step stronger than the line’s own color: here “> 50” became “>= FREE_OVER”.',
      },
    ],
  },
  {
    id: 'code-diff-addition',
    name: 'Added line',
    htmlTag: '<tr>',
    variant: 'Green · +',
    summary: 'A line the change puts in: pale green, with a plus before the code.',
    aliases: ['green line', 'new line', 'plus line'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Added colors',
        value: { light: '#e9f9ee · number #cfeed8', dark: 'rgb(52 186 97 / 0.13) · number 0.25' },
        plain: 'The same pattern as removed lines in green: a stronger tint behind the number, a lighter one behind the code.',
      },
      {
        kind: 'appearance',
        term: 'Syntax colors',
        value: { light: 'keywords #c4314b · constants #0b5cad', dark: 'keywords #ff7d86 · constants #7cb7ff' },
        plain: 'The code keeps its editor colors on top of the red and green, so it still reads as code.',
      },
    ],
  },
  {
    id: 'code-diff-add-comment',
    name: 'Add comment button',
    htmlTag: '<button aria-label="Add a comment on line 10">',
    variant: '+ on hover · at the edge of the code',
    summary:
      'The small blue + that shows at the edge of whichever line the pointer is over. Clicking it opens a comment form right under that line.',
    aliases: ['plus button', 'comment on line', 'add a line comment'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Shows on hover',
        value: 'opacity 0 → 1 · scale 1.15 under the pointer',
        plain: 'It only appears on the line under the pointer, so the code stays clean until someone wants to comment.',
      },
      {
        kind: 'behavior',
        term: 'Comment on a range',
        plain: 'Dragging from the + down over more lines comments on all of them at once.',
      },
      {
        kind: 'appearance',
        term: 'Blue square',
        value: { light: '20px · radius 6px · #2563eb', dark: '20px · radius 6px · #4f8ef7' },
        plain: 'Half over the number column and half over the code, so it’s clearly tied to that line.',
      },
    ],
  },
  {
    id: 'code-diff-comment',
    name: 'Inline comment',
    htmlTag: '<form>',
    variant: 'Form under the line · then the posted comment',
    summary:
      'The form a + opens under the line, and the comment it becomes once posted: pinned to that line, with room for replies under it.',
    aliases: ['review comment', 'line comment', 'code comment', 'comment box'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Opens under the line',
        value: 'grid-template-rows: 0fr → 1fr · 260ms',
        plain: 'The lines below move down to make room, so you write with the code you’re talking about right above.',
      },
      {
        kind: 'appearance',
        term: 'Write and Preview',
        value: 'Markdown',
        plain: 'Two tabs switch between the text you type and how its formatting will look once posted.',
      },
      {
        kind: 'behavior',
        term: 'Resolve',
        plain: 'Once posted, others reply under it, and anyone can mark the conversation resolved when it’s been dealt with.',
      },
    ],
  },
];
