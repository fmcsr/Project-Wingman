import type { UiElementSpec } from '../../../catalog';

/** Parts of the Share sheet element, in the order they appear. `value` fields are the actual values from ShareSheet. */
export const shareSheetSpecs: UiElementSpec[] = [
  {
    id: 'share-sheet',
    name: 'Share sheet',
    htmlTag: '<div role="dialog">',
    variant: 'Medium detent · people, apps, actions',
    summary:
      'The panel the share button opens: everywhere this page can go, in one place. People you talk to most, the apps that can take it, and actions like Copy.',
    aliases: [
      'share menu',
      'share popup',
      'the share screen',
      'send to menu',
      'share options',
      'the panel with all the apps',
      'activity sheet',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'System share sheet',
        value: 'one sheet for every app',
        plain:
          'The app only says what to share; the system fills in the people and apps from what’s installed and who you message, so it looks the same everywhere.',
      },
      {
        kind: 'appearance',
        term: 'Medium detent',
        value: 'height: min(384px, visible screen − 24px) · border-radius: 12px 12px 0 0',
        plain:
          'It opens about three quarters of the way up, so the page stays in view above it; dragged up, it would show all its actions.',
      },
      {
        kind: 'appearance',
        term: 'Grouped background',
        value: { light: 'background: #f2f2f7 · rows #ffffff', dark: 'background: #1c1c1e · rows #2c2c2e' },
        plain: 'A light gray sheet with white rows, so the choices read as groups.',
      },
      {
        kind: 'behavior',
        term: 'Slides up over a dim',
        value: 'translateY(100%) → 0 · 480ms cubic-bezier(0.32, 0.72, 0, 1)',
        plain: 'It rises from the bottom while the page behind dims, and drops away once something is chosen.',
      },
    ],
    platforms: {
      ios: { name: 'Share sheet', api: 'SwiftUI ShareLink, or UIKit UIActivityViewController' },
      android: { name: 'Sharesheet', api: 'Intent.createChooser with an ACTION_SEND intent' },
      web: { name: 'Web Share', api: 'navigator.share() (opens the system’s own share sheet)' },
    },
    useInstead: [
      { element: 'copy-button', when: 'When the only way to share is a link people paste themselves.' },
      { element: 'action-sheet', when: 'For a few actions on one thing, without people or apps to send to.' },
      { element: 'bottom-sheet', when: 'For your app’s own content in a panel that rests at set heights.' },
    ],
  },
  {
    id: 'share-sheet-header',
    name: 'Share preview',
    htmlTag: '<header>',
    variant: 'Image · title · address · Options',
    summary:
      'The top of the sheet shows what’s being shared, here the article’s image, title and address, so you know what will be sent.',
    aliases: ['link preview', 'what you are sharing', 'the top of the share menu'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Rich preview',
        value: '46px image · border-radius: 9px · 15px title, 1 line',
        plain: 'A small picture with the title cut to one line and the address in gray under it.',
      },
      {
        kind: 'behavior',
        term: 'Options',
        value: { light: 'color: #007aff', dark: 'color: #0a84ff' },
        plain: 'A link in blue that changes how it’s shared, for example as a link or as a PDF.',
      },
    ],
  },
  {
    id: 'share-sheet-close',
    name: 'Close button',
    htmlTag: '<button>',
    variant: 'Gray circle · ×',
    summary: 'Closes the sheet without sharing anything. Swiping the sheet down does the same.',
    aliases: ['x button', 'dismiss', 'the little x'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Filled circle',
        value: {
          light: '30px · background: rgb(118 118 128 / 0.12)',
          dark: '30px · background: rgb(118 118 128 / 0.24)',
        },
        plain: 'A small gray circle with a cross, quiet next to the content but easy to find.',
      },
    ],
  },
  {
    id: 'share-sheet-people',
    name: 'Suggested people',
    htmlTag: '<ul>',
    variant: 'Photos · app badge',
    summary:
      'The people you share with most, each with the app you last reached them in, so it takes one tap to send it straight to them.',
    aliases: ['contact suggestions', 'recent contacts', 'the row of faces'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Avatar with badge',
        value: '60px photo · 22px app icon at the bottom right',
        plain: 'A round photo with a small app icon in its corner, ringed in the sheet’s color so it stands off the photo.',
      },
      {
        kind: 'behavior',
        term: 'Suggestions',
        value: 'ranked by the system',
        plain: 'The system picks them from who you message most and recently; the app sharing doesn’t choose them.',
      },
    ],
  },
  {
    id: 'share-sheet-apps',
    name: 'App row',
    htmlTag: '<ul>',
    variant: 'Scrolls sideways · More at the end',
    summary:
      'The apps that can take what’s shared, as icons with their names. The row scrolls sideways, and More at its end lists the rest.',
    aliases: ['share targets', 'app icons', 'the row of apps'],
    concepts: [
      {
        kind: 'appearance',
        term: 'App icons',
        value: '60 × 60px · border-radius: 13.5px · 76px apart',
        plain: 'Each app’s own icon with its name under it, the same shape as on the home screen.',
      },
      {
        kind: 'behavior',
        term: 'Horizontal scroll',
        value: 'drag 110px · glides on to two apps along',
        plain: 'A swipe moves the row and it keeps going a little after you let go, slowing to a stop.',
      },
    ],
  },
  {
    id: 'share-sheet-actions',
    name: 'Action list',
    htmlTag: '<ul>',
    variant: 'Inset grouped · Copy first',
    summary:
      'Things to do with the page rather than send it somewhere: Copy, Add to Reading List, Add Bookmark and more.',
    aliases: ['share actions', 'copy link option', 'the list under the apps'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Inset grouped rows',
        value: 'height: 50px · border-radius: 10px · 16px from the edges',
        plain: 'White rows in rounded groups, the label on the left and a symbol on the right.',
      },
      {
        kind: 'behavior',
        term: 'Copy',
        value: { light: 'pressed: #d1d1d6', dark: 'pressed: #3a3a3c' },
        plain: 'The row turns gray under the finger; the link is copied, the sheet closes and the app confirms with Copied.',
      },
    ],
  },
];
