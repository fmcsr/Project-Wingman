import type { UiElementSpec } from '../../../catalog';

/** Parts of the Server rail element, in the order they appear. `value` fields are the actual values from ServerRail. */
export const serverRailSpecs: UiElementSpec[] = [
  {
    id: 'server-rail',
    name: 'Server rail',
    htmlTag: '<nav aria-label="Communities">',
    variant: 'Round icons · pill on the left edge',
    summary:
      'A narrow strip down the left edge with an icon for every community you belong to. One click switches the whole app to that community, and small marks on the strip show where something new is waiting.',
    aliases: [
      'server list',
      'workspace switcher',
      'community switcher',
      'guild bar',
      'icon sidebar',
      'the column of round icons on the left',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'Icon rail',
        value: '72px wide · 48px icons · 8px apart',
        plain:
          'A fixed column just wide enough for one icon, set apart from the rest of the app by its own background, darker in the light theme.',
      },
      {
        kind: 'appearance',
        term: 'Rail background',
        value: { light: '#e3e5e8', dark: '#1e1f22' },
        plain: 'A step darker than the channel list beside it, so the rail reads as the frame around everything else.',
      },
      {
        kind: 'behavior',
        term: 'Switches the whole app',
        value: 'click → the channel list and the conversation change',
        plain:
          'Picking a community swaps everything to the rail’s right at once: its name, its channels, the open conversation. The rail itself stays as it is.',
      },
      {
        kind: 'appearance',
        term: 'Material’s navigation rail',
        value: 'Material 3 · an icon and a label per destination',
        plain:
          'Android’s built-in rail holds the same spot on the left edge, for an app’s own few sections, each with an icon and a label under it. A rail of community pictures is drawn by hand on every platform.',
      },
      {
        kind: 'behavior',
        term: 'Reorder and group',
        value: 'drag an icon · drop one on another for a folder',
        plain:
          'People drag icons into their own order, and can stack several into a folder that opens in place, so a long list stays short.',
      },
    ],
    platforms: {
      ios: { name: 'Server rail', api: 'Custom view; no built-in component' },
      android: { name: 'Navigation rail', api: 'Jetpack Compose Material 3 NavigationRail' },
      web: { name: 'Server rail', api: 'Custom view; no built-in component' },
    },
    useInstead: [
      {
        element: 'collapsible-sidebar',
        when: 'For an app’s own sections, with their names in view, rather than a list of communities or workspaces.',
      },
      { element: 'animated-tabs', when: 'For a few views of the same page, side by side along the top.' },
      { element: 'command-palette', when: 'When people belong to dozens of communities: type a name to jump there.' },
    ],
  },
  {
    id: 'server-rail-home',
    name: 'Direct messages button',
    htmlTag: '<a aria-label="Direct messages">',
    variant: 'First, above a separator',
    summary:
      'The icon at the very top, kept apart from the communities by a short line: it opens your one-to-one conversations rather than a community.',
    aliases: ['home button', 'DMs', 'inbox icon', 'the speech bubble at the top'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Separator',
        value: { light: '32 × 2px · #c4c9ce', dark: '32 × 2px · #35363c' },
        plain: 'A short rounded line under it says that what follows is a different kind of thing.',
      },
      {
        kind: 'behavior',
        term: 'Always first',
        plain: 'It stays at the top however the communities are ordered or grouped, so it’s always one move away.',
      },
    ],
  },
  {
    id: 'server-rail-pill',
    name: 'Indicator pill',
    htmlTag: '<span aria-hidden="true">',
    variant: '8px unread · 20px hover · 40px open',
    summary:
      'A short bar on the rail’s left edge, beside an icon, that grows with what’s going on there: a dot for unread messages, taller under the pointer, and full height for the community that’s open.',
    aliases: ['selection indicator', 'unread dot', 'active bar', 'the white line on the left'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Three heights',
        value: '8px · 20px · 40px · 4px wide · border-radius: 0 4px 4px 0',
        plain:
          'One bar says three things by its height alone: something new, you’re pointing here, you’re here. Only its rounded half shows past the edge.',
      },
      {
        kind: 'appearance',
        term: 'Text color',
        value: { light: '#060607', dark: '#f2f3f5' },
        plain: 'It takes the text color rather than an accent: black on the light rail, white on the dark one.',
      },
      {
        kind: 'behavior',
        term: 'Height transition',
        value: 'height 200ms',
        plain: 'It grows and shrinks smoothly between heights, so the eye follows it from one community to the next.',
      },
    ],
  },
  {
    id: 'server-rail-icon',
    name: 'Community icon',
    htmlTag: '<a aria-label="Trailheads">',
    variant: 'Photo, mark or initials · circle → rounded square',
    summary:
      'Each community’s picture, or its initials when it has none. Under the pointer, and for as long as the community is open, the circle softens into a rounded square.',
    aliases: ['server icon', 'community avatar', 'workspace icon', 'the round pictures'],
    concepts: [
      {
        kind: 'behavior',
        term: 'Shape morph',
        value: 'border-radius: 50% → 16px · 150ms',
        plain:
          'The circle squares off under the pointer and stays that way while the community is open: a second sign, besides the pill, of where you are.',
      },
      {
        kind: 'appearance',
        term: 'Initials fallback',
        value: { light: '#ffffff → #d4d7dc · 15px 600', dark: '#313338 → #4e5058 · 15px 600' },
        plain:
          'A community without a picture shows the first letters of its name on a plain circle, which turns a shade darker as it squares off.',
      },
      {
        kind: 'behavior',
        term: 'Press',
        value: 'translateY(1px)',
        plain: 'Pressed, it sinks by a pixel, like a key going down.',
      },
    ],
  },
  {
    id: 'server-rail-badge',
    name: 'Mention badge',
    htmlTag: '<span>',
    variant: 'Red count · lower right',
    summary:
      'A red pill with a number on a community’s icon: how many messages there mention you by name. It clears once you’ve opened them.',
    aliases: ['notification badge', 'mention count', 'red number', 'ping count'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Count badge',
        value: 'background: #e5484d · 16px tall · 12px 700 white',
        plain: 'A small red pill with the number in bold white, the one bright color on the rail.',
      },
      {
        kind: 'appearance',
        term: 'Cut-out ring',
        value: { light: 'box-shadow: 0 0 0 4px #e3e5e8', dark: 'box-shadow: 0 0 0 4px #1e1f22' },
        plain:
          'A ring in the rail’s own color around the badge cuts it out of the icon, so it reads as sitting on top of it.',
      },
      {
        kind: 'behavior',
        term: 'Unread vs mention',
        plain:
          'New messages in general only light the pill; the red count is kept for messages meant for you, so it stays worth noticing.',
      },
      {
        kind: 'behavior',
        term: 'Pops in',
        value: 'scale 0 → 1 · 320ms with a slight overshoot',
        plain: 'A new mention makes it pop in, enough to catch the corner of the eye.',
      },
    ],
  },
  {
    id: 'server-rail-tooltip',
    name: 'Name tooltip',
    htmlTag: '<div role="tooltip">',
    variant: 'Beside the icon · arrow pointing back',
    summary:
      'The community’s name in a dark label next to its icon, since the rail has no room for words. It shows as soon as the pointer is on the icon.',
    aliases: ['server name label', 'hover label', 'name popup'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Dark label',
        value: 'background: #111214 · 14px 600 · border-radius: 8px',
        plain: 'Near-black with white text in both themes, so it stands out over the channel list it covers.',
      },
      {
        kind: 'behavior',
        term: 'No delay',
        value: 'in 120ms · out 80ms',
        plain:
          'Unlike most tooltips it doesn’t wait: people run the pointer down the rail to read the names, so each one shows at once and goes at once.',
      },
    ],
  },
  {
    id: 'server-rail-add',
    name: 'Add a community',
    htmlTag: '<button aria-label="Add a community">',
    variant: '+ after the last community',
    summary: 'The last icon on the rail: start a community of your own, or join one with an invite link.',
    aliases: ['add server', 'create community', 'join a server', 'the plus at the bottom'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Same shape as a community',
        value: '48px circle · 24px plus',
        plain: 'It looks like one more icon in the list, right where a new community will appear.',
      },
      {
        kind: 'behavior',
        term: 'Opens a dialog',
        plain: 'A click opens a window to create a community or paste an invite, without leaving the one that’s open.',
      },
    ],
  },
];
