import type { UiElementSpec } from '../../../catalog';

/** Parts of the Thermostat dial element, in the order they appear. `value` fields are the actual values from ThermostatDial. */
export const thermostatDialSpecs: UiElementSpec[] = [
  {
    id: 'thermostat-dial',
    name: 'Thermostat dial',
    htmlTag: '<div role="slider">',
    variant: 'Auto · 10° to 30° in half degrees',
    summary:
      'A round control for a temperature: the target large in the middle, and a thumb that goes around the ring to change it. The ring shows how far the room has to go, and which way.',
    aliases: [
      'temperature dial',
      'circular slider',
      'round slider',
      'radial slider',
      'knob',
      'thermostat control',
      'the round temperature control',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Drag around the ring',
        value: '10° → 30° over 270° · half-degree steps',
        plain:
          'The thumb follows the finger around the ring; its angle sets the temperature, and the number moves in half degrees.',
      },
      {
        kind: 'appearance',
        term: 'Open at the bottom',
        value: '270° ring · 14px thick',
        plain:
          'The ring stops short at the bottom, so the coldest and warmest ends never meet, and the − and + buttons fit in the gap.',
      },
      {
        kind: 'behavior',
        term: 'Slider for the keyboard',
        value: 'role="slider" · ↑ ↓ half a degree',
        plain: 'To assistive tech and the keyboard it’s a slider: the arrow keys move it and the new target is read out.',
      },
    ],
    platforms: {
      ios: { name: 'Circular slider', api: 'Custom view; no built-in component' },
      android: { name: 'Circular slider', api: 'Custom view; no built-in component' },
      web: { name: 'Circular slider', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      { element: 'range-slider', when: 'For a span with two ends on a straight track, like a price filter.' },
      { element: 'quantity-stepper', when: 'For a few exact steps changed one at a time, like guests or tickets.' },
      { element: 'gauge', when: 'To show a value on a round scale that nobody sets, like a credit score.' },
    ],
  },
  {
    id: 'thermostat-dial-ticks',
    name: 'Tick marks',
    htmlTag: '<svg>',
    variant: 'Every half degree · longer on whole ones',
    summary:
      'Short lines around the ring, one for every half degree, so the scale reads without numbers; the ones the system is working through light up.',
    aliases: ['scale marks', 'graduations', 'notches'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Ticks outside the ring',
        value: { light: '1.5px · #c4c8ce', dark: '1.5px · #46494f' },
        plain: 'Fine gray lines, 41 of them, a little longer on each whole degree, like the marks on a kitchen scale.',
      },
      {
        kind: 'behavior',
        term: 'Lit from the room to the target',
        value: 'stroke takes the mode’s color',
        plain: 'The ticks between the room’s temperature and the target turn orange or blue along with the arc.',
      },
    ],
  },
  {
    id: 'thermostat-dial-arc',
    name: 'Active arc',
    htmlTag: '<path>',
    variant: 'Room to target · orange heating, blue cooling',
    summary:
      'The stretch of ring between the room’s temperature and the target: orange while the system heats, blue while it cools, gone when they match.',
    aliases: ['progress arc', 'heating arc', 'colored ring', 'the orange part of the ring'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Flat mode colors',
        value: { light: 'heat #e2580b · cool #1d6fd8', dark: 'heat #ff8a3d · cool #5aa2ff' },
        plain: 'One flat color for each direction, with no glow or gradient, so the state reads at once.',
      },
      {
        kind: 'behavior',
        term: 'Starts at the room',
        value: 'from 20° to the target',
        plain: 'Its length is the gap the system has to close, so a short arc means the room is nearly there.',
      },
    ],
  },
  {
    id: 'thermostat-dial-room',
    name: 'Room temperature',
    htmlTag: '<span>',
    variant: 'Dot on the ring · Indoor 20°',
    summary: 'Where the room is now: a dot cut out of the ring at 20°, and the same figure in words under the target.',
    aliases: ['current temperature', 'indoor temperature', 'the dot on the ring'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Cut-out dot',
        value: { light: '7px · fill: #f4f4f6', dark: '7px · fill: #111113' },
        plain: 'A hole in the page’s own color, which shows on the gray ring and on the colored arc alike.',
      },
      {
        kind: 'appearance',
        term: 'In words too',
        value: 'Indoor 20°',
        plain: 'Small and gray under the target, so the room and the goal are never confused.',
      },
    ],
  },
  {
    id: 'thermostat-dial-thumb',
    name: 'Thumb',
    htmlTag: '<span>',
    variant: 'White · 23px · on the ring at the target',
    summary: 'The handle on the ring at the target. Dragging it around the ring changes the temperature.',
    aliases: ['handle', 'slider thumb', 'the white dot you drag'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Flat handle',
        value: {
          light: 'fill: #ffffff · 1px rgb(0 0 0 / 0.16) edge',
          dark: 'fill: #f1f2f4 · 1px rgb(0 0 0 / 0.45) edge',
        },
        plain: 'White with a hairline edge and no shadow, so it stands out on the gray ring and on the color.',
      },
      {
        kind: 'behavior',
        term: 'Angle, not distance',
        value: 'Math.atan2 from the middle',
        plain: 'Only the finger’s angle around the middle counts, so it can stray off the ring and keep control.',
      },
    ],
  },
  {
    id: 'thermostat-dial-status',
    name: 'Status label',
    htmlTag: '<span aria-live="polite">',
    variant: 'Heating to · Cooling to · Set to',
    summary:
      'One line over the target that says what the system will do: warm the room up to it, cool it down to it, or nothing.',
    aliases: ['mode label', 'heating to', 'action label'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Small capitals in the mode’s color',
        value: 'font-weight: 600 · uppercase · letter-spacing: 0.06em',
        plain: 'The same orange or blue as the arc, so the words and the ring say the same thing.',
      },
      {
        kind: 'behavior',
        term: 'Changes at the room’s temperature',
        value: 'above 20° heating · below 20° cooling',
        plain: 'It switches as the thumb crosses the room’s temperature, so a drag’s effect is told before the room changes.',
      },
    ],
  },
  {
    id: 'thermostat-dial-target',
    name: 'Target temperature',
    htmlTag: '<output>',
    variant: '22° · thin large figures',
    summary: 'The temperature asked for, the largest thing on the screen, in half degrees.',
    aliases: ['set point', 'setpoint', 'target', 'the big number'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Thin large figures',
        value: 'font-size: 25% of the dial · font-weight: 300 · tabular-nums',
        plain: 'Big enough to read from across the room, thin enough not to shout.',
      },
      {
        kind: 'behavior',
        term: 'Half-degree steps',
        value: '21.5° · 22°',
        plain: 'The thumb glides while the number steps by halves, as finely as the thermostat itself works.',
      },
    ],
  },
  {
    id: 'thermostat-dial-steppers',
    name: 'Step buttons',
    htmlTag: '<button>',
    variant: '− and + in the ring’s opening',
    summary:
      'Two round buttons in the gap at the bottom of the ring that move the target half a degree a press, for small changes without a drag.',
    aliases: ['plus and minus', 'increment buttons', 'up and down buttons'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Round buttons',
        value: { light: '14% of the dial · background: #e6e7eb', dark: '14% of the dial · background: #24262a' },
        plain: 'Gray circles, quieter than the thumb, for whoever finds a drag fiddly.',
      },
      {
        kind: 'behavior',
        term: 'Half a degree a press',
        value: '± 0.5°',
        plain: 'The same steps as the dial, so the two ways of setting it always agree.',
      },
    ],
  },
  {
    id: 'thermostat-dial-mode',
    name: 'Mode switch',
    htmlTag: '<div role="radiogroup">',
    variant: 'Heat · Cool · Auto · Off',
    summary: 'What the system may do: only heat, only cool, either one as needed, or nothing. In Auto the target decides.',
    aliases: ['mode selector', 'heat cool auto', 'the buttons at the bottom'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Segmented',
        value: {
          light: 'background: #e6e7eb · chosen: #ffffff',
          dark: 'background: #222428 · chosen: #3a3d42',
        },
        plain: 'Four choices in one rounded bar; the chosen one sits on a lighter piece.',
      },
      {
        kind: 'behavior',
        term: 'Auto picks the direction',
        value: 'target above the room heats · below cools',
        plain: 'In Auto, setting the target is enough: the system works out whether to heat or cool.',
      },
    ],
  },
];
