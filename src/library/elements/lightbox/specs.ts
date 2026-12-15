import type { UiElementSpec } from '../../../catalog';

/** Parts of the Lightbox element, in the order they appear. `value` fields are the actual values from Lightbox. */
export const lightboxSpecs: UiElementSpec[] = [
  {
    id: 'lightbox',
    name: 'Lightbox',
    htmlTag: '<dialog>',
    variant: 'Full window · dark backdrop · strip',
    summary:
      'A viewer that opens over the page when you click a photo: the photo as large as the window allows on a dark backdrop, with a way to move between photos and a way out.',
    aliases: [
      'photo viewer',
      'image popup',
      'full screen gallery',
      'photo tour',
      'image zoom overlay',
      'picture slideshow',
      'gallery modal',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Zoom from the thumbnail',
        value: 'the photo grows from its cell to the window · 470ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        plain:
          'The photo you clicked grows out of its place in the grid, and closing shrinks it back there, so you never lose track of where you were.',
      },
      {
        kind: 'appearance',
        term: 'Dark backdrop',
        value: 'background: rgb(12 12 12 / 0.98), the same in light and dark',
        plain: 'The page goes almost black behind the photo, so nothing competes with it.',
      },
      {
        kind: 'behavior',
        term: 'Modal',
        value: 'Esc or Close returns to the page',
        plain:
          'While it’s open, the page behind can’t be used; arrow keys move between photos and Esc closes it, as on any photo site.',
      },
      {
        kind: 'appearance',
        term: 'Fits the window',
        value: '3:2 · as big as the room between the bar and the strip allows',
        plain: 'The photo is shown as large as fits, with room left for the controls around it.',
      },
    ],
    platforms: {
      ios: { name: 'Photo viewer', api: 'Quick Look: QLPreviewController, or a custom full-screen view' },
      android: { name: 'Photo viewer', api: 'Custom view; no built-in component' },
      web: { name: 'Lightbox', api: 'Custom; no built-in component (a <dialog> opened with showModal() holds it)' },
    },
    useInstead: [
      { element: 'modal', when: 'For a form or a message over the page rather than photos.' },
      { element: 'masonry-grid', when: 'To browse many photos at once on the page itself.' },
    ],
  },
  {
    id: 'lightbox-close',
    name: 'Close button',
    htmlTag: '<button>',
    variant: '× Close · top left',
    summary: 'Closes the viewer and goes back to the page, the photo shrinking back into its place. Esc does the same.',
    aliases: ['exit gallery', 'x button', 'back to the page'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Labeled close',
        value: 'height: 32px · border-radius: 16px · background: rgb(255 255 255 / 0.1)',
        plain: 'A cross with the word Close, so it can’t be mistaken for anything else.',
      },
    ],
  },
  {
    id: 'lightbox-counter',
    name: 'Counter',
    htmlTag: '<span aria-live="polite">',
    variant: 'n / total · top center',
    summary: 'Which photo you’re on, out of how many: 3 / 9.',
    aliases: ['photo count', 'slide number', 'page indicator'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Tabular figures',
        value: 'font-variant-numeric: tabular-nums',
        plain: 'The numbers keep the same width, so the counter doesn’t shift as it changes.',
      },
      {
        kind: 'behavior',
        term: 'Announced',
        value: 'aria-live="polite"',
        plain: 'A screen reader reads the new position after each move.',
      },
    ],
  },
  {
    id: 'lightbox-photo',
    name: 'Photo',
    htmlTag: '<img>',
    variant: '3:2 window · slides and fades',
    summary: 'The photo on screen. Next and previous slide it 40px aside and fade it, as the next one comes in.',
    aliases: ['enlarged image', 'big photo', 'full size picture'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Slide and fade',
        value: 'translate: ±40px 0 · opacity: 0 → 1 over 240ms',
        plain: 'A short move toward where the photo goes, with a fade, says which way you went without a long slide.',
      },
      {
        kind: 'appearance',
        term: 'Cover crop',
        value: 'object-fit: cover · border-radius: 6px',
        plain: 'The photo fills its window; its edges are trimmed rather than leaving bars.',
      },
    ],
  },
  {
    id: 'lightbox-arrow',
    name: 'Previous and next',
    htmlTag: '<button>',
    variant: '40px outlined circles · either side',
    summary: 'Move to the photo before or after. On a narrow screen they sit over the photo’s edges; a swipe does the same.',
    aliases: ['carousel arrows', 'next photo button', 'chevrons'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Outlined circle',
        value: '40px · border: 1px solid rgb(255 255 255 / 0.55) · background: rgb(0 0 0 / 0.35)',
        plain: 'A see-through circle with a white edge, visible on any photo without covering much of it.',
      },
    ],
  },
  {
    id: 'lightbox-caption',
    name: 'Caption',
    htmlTag: '<figcaption>',
    variant: 'One line · centered under the photo',
    summary: 'A line about the photo on screen, under it. It changes with the photo.',
    aliases: ['photo description', 'image title', 'alt text shown'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Quiet text',
        value: '13px · color: rgb(255 255 255 / 0.85) · cut with an ellipsis',
        plain: 'Small, slightly dimmed white text, so it reads without pulling the eye from the photo.',
      },
    ],
  },
  {
    id: 'lightbox-strip',
    name: 'Thumbnail strip',
    htmlTag: '<ul>',
    variant: '52 × 36px thumbnails · current ringed',
    summary: 'Every photo as a small thumbnail along the bottom; click one to jump to it. The one on screen is lit and ringed.',
    aliases: ['thumbnails', 'filmstrip', 'photo picker'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Current thumbnail',
        value: 'opacity: 1 · outline: 2px solid #fff · others opacity: 0.45',
        plain: 'The photo on screen is bright with a white ring; the rest are dimmed.',
      },
      {
        kind: 'behavior',
        term: 'Keeps it centered',
        value: 'slides 58px a photo · 340ms',
        plain: 'The strip slides along so the current thumbnail stays in the middle.',
      },
    ],
  },
];
