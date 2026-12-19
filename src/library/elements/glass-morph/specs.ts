import type { UiElementSpec } from '../../../catalog';
import { CLOSE, DRAG_MS, MERGE, OPEN, PRESS, SPLIT, STAGGER_MS, springText } from './motion';

/**
 * Parts of the Glass morph element, in the order they appear. `value` fields are the actual values from GlassMorph,
 * its springs among them (./motion).
 */
export const glassMorphSpecs: UiElementSpec[] = [
  {
    id: 'glass-morph',
    name: 'Glass morph',
    htmlTag: '<div>',
    variant: 'iOS 26 · a menu that buds off its button',
    summary:
      'Glass that behaves like liquid: a button’s actions bud off it as drops of glass, and flow back into it when it closes; two pieces of glass brought close together melt into one shape. The shape itself shows where things come from and where they go, so a menu opening never looks like something new appearing out of nowhere.',
    aliases: [
      'liquid glass morph',
      'gooey buttons',
      'metaball buttons',
      'glass blob merge',
      'liquid button menu',
      'buttons that melt together',
      'merging glass shapes',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Bud off',
        value: `actions start inside the button, 32px across, and grow to 44px · farthest first, ${STAGGER_MS}ms apart · ${springText(OPEN)}`,
        plain:
          'Each action pulls away from the button like a drop: a neck of glass stretches between them, thins and snaps, and the drop overshoots its place a little before it settles.',
      },
      {
        kind: 'behavior',
        term: 'Flow back',
        value: `nearest first, ${STAGGER_MS}ms apart · ${springText(CLOSE)}`,
        plain:
          'Closing runs the other way: the actions slide back, join the button one after another and are gone inside it, and × turns back into +.',
      },
      {
        kind: 'appearance',
        term: 'Merge distance',
        value: `${MERGE}px · the outline is a smooth minimum of the circles’ distances, k = ${MERGE}px`,
        plain:
          'Glass shapes closer than this pull toward each other and join with a neck instead of a corner; further apart, each keeps its own outline.',
      },
      {
        kind: 'appearance',
        term: 'Liquid Glass',
        value: {
          light: 'rgb(255 255 255 / 0.42) over the map, blurred 6px and saturated 170% · rim rgb(255 255 255 / 0.95) on top',
          dark: 'rgb(44 44 48 / 0.5) over the map, blurred 6px and saturated 170% · rim rgb(255 255 255 / 0.5) on top',
        },
        plain:
          'A see-through fill that blurs the map and deepens its colors, a hairline of light along the outline and a soft shadow outside it. Each row is one piece of glass, so a merged shape has one rim, not two.',
      },
      {
        kind: 'behavior',
        term: 'With Reduce Motion',
        value: 'a crossfade between closed and open, with no stretching or overshoot',
        plain:
          'The actions fade in at their places and + becomes × at once; shapes that touch still look joined, but nothing stretches, snaps or bounces.',
      },
    ],
    platforms: {
      ios: {
        name: 'Glass effect container',
        api: 'SwiftUI GlassEffectContainer with .glassEffectID(_:in:) · UIKit UIGlassContainerEffect',
      },
      web: { name: 'Gooey effect', api: 'SVG filter with feGaussianBlur and feColorMatrix' },
    },
    useInstead: [
      {
        element: 'morphing-button',
        when: 'When one button changes into its next state, like Add into Added, rather than splitting into several.',
      },
      {
        element: 'speed-dial',
        when: 'For a floating button that fans out its actions where liquid glass isn’t the look, as on Android or the web.',
      },
    ],
  },
  {
    id: 'glass-morph-pair',
    name: 'Merging buttons',
    variant: 'Location and layers, pushed together',
    summary:
      'Two round glass buttons side by side. Pushed close, the glass between them reaches across and they become one capsule; let go, they pull apart and the glass between them stretches and snaps.',
    aliases: ['joined buttons', 'glass union', 'two buttons, one shape'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Push together',
        value: `22px apart → 4px into each other, ${DRAG_MS}ms with the finger · apart again on ${springText(SPLIT)}`,
        plain:
          'The shape follows the buttons: the closer they get, the thicker the neck between them, until there’s no waist left.',
      },
    ],
  },
  {
    id: 'glass-morph-action',
    name: 'Action',
    variant: 'Note, photo and pin',
    summary: 'One of the menu’s actions, on its own drop of glass once it has budded off the button.',
    aliases: ['menu action', 'budded button', 'glass drop'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Size',
        value: '44px circles · 14px apart · 22px symbols that fade in as they leave',
        plain: 'Far enough apart that each stays its own piece of glass, close enough to read as one menu.',
      },
    ],
  },
  {
    id: 'glass-morph-button',
    name: 'Plus button',
    variant: '52px circle, + turning to ×',
    summary: 'The button the menu grows out of. It gives a little under the finger, and its + turns a quarter to × while the menu is open.',
    aliases: ['add button', 'plus to close', 'menu button'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Press',
        value: `52px → 48px under the finger, on ${springText(PRESS)}`,
        plain: 'The glass gives under the finger, so the tap feels received before the menu opens.',
      },
      {
        kind: 'behavior',
        term: 'Plus to close',
        value: `rotate 0 → 45° with the actions’ spring`,
        plain: 'The same symbol turns into ×, so the button that opened the menu is the one that closes it.',
      },
    ],
  },
];
