import type { UiElementSpec } from '../../../catalog';

/** Parts of the Availability grid element, in the order they appear. `value` fields are the actual values from AvailabilityGrid. */
export const availabilityGridSpecs: UiElementSpec[] = [
  {
    id: 'availability-grid',
    name: 'Availability grid',
    htmlTag: '<div role="grid">',
    variant: 'Mon to Fri · 9 AM to 3 PM in half hours · 5 people',
    summary:
      'A poll for finding a meeting time: everyone marks when they’re free on a grid of days and half hours, and a second grid adds them up, darkest where most can make it.',
    aliases: [
      'scheduling poll',
      'meeting poll',
      'time grid',
      'availability picker',
      'find a time',
      'group availability',
      'the grid where everyone marks when they’re free',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Drag to paint',
        value: 'press, drag, release',
        plain:
          'Press on a slot and drag: every slot the drag covers turns free, so a whole morning takes one stroke. A drag that starts on a free slot clears instead.',
      },
      {
        kind: 'appearance',
        term: 'One green',
        value: { light: 'free #0d7a52 · busy #eef0f2', dark: 'free #36c48c · busy #26282c' },
        plain: 'Free time is the only color and busy time is left blank, so the eye goes to when people can meet.',
      },
      {
        kind: 'behavior',
        term: 'Saved as you go',
        value: 'no Submit button',
        plain: 'Each stroke counts at once, so the group’s grid changes while you paint.',
      },
    ],
    platforms: {
      ios: { name: 'Availability grid', api: 'Custom view; no built-in component' },
      android: { name: 'Availability grid', api: 'Custom view; no built-in component' },
      web: { name: 'Availability grid', api: 'Custom component; no built-in one' },
    },
    useInstead: [
      { element: 'date-picker', when: 'To pick one day, with nobody else’s time to fit around.' },
      { element: 'calendar-heatmap', when: 'To show how busy each day was over months, not which half hours suit a group.' },
      { element: 'selectable-cards', when: 'To vote on a few times someone has already proposed.' },
    ],
  },
  {
    id: 'availability-grid-yours',
    name: 'Your grid',
    htmlTag: '<div role="grid">',
    variant: 'Busy · Free',
    summary: 'Where you mark your own time: every half hour starts busy, and you paint the ones you’re free.',
    aliases: ['my availability', 'personal grid', 'the left grid'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Key above',
        value: '10px swatches · Busy, Free',
        plain: 'A two-entry key says what blank and green mean before anyone starts.',
      },
      {
        kind: 'behavior',
        term: 'Starts empty',
        value: 'every slot busy',
        plain: 'Nothing is marked until you mark it, so a slot you never touched doesn’t count you in.',
      },
    ],
  },
  {
    id: 'availability-grid-times',
    name: 'Time labels',
    htmlTag: '<th scope="row">',
    variant: 'On the hour · 9 AM to 2 PM',
    summary: 'The hours down the side, one label for every two rows, set on the line where the hour starts.',
    aliases: ['hour labels', 'time axis', 'row headers'],
    concepts: [
      {
        kind: 'appearance',
        term: 'On the line',
        value: 'font-size: 10px · translate: 0 -5px',
        plain: 'Each label sits on the line where its hour begins, as calendars do, so 10 AM marks the top of the 10:00 row.',
      },
      {
        kind: 'behavior',
        term: 'Every other row',
        value: '30-minute rows · hourly labels',
        plain: 'Rows are half hours, but only the hours are labeled, which keeps the column quiet.',
      },
    ],
  },
  {
    id: 'availability-grid-free',
    name: 'Free slot',
    htmlTag: '<div role="gridcell" aria-selected="true">',
    variant: 'Wed 10:00 to 12:00',
    summary: 'A half hour you’ve marked free: solid green, painted as the drag passes over it.',
    aliases: ['available slot', 'painted cell', 'selected time'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Solid green',
        value: { light: 'background: #0d7a52', dark: 'background: #36c48c' },
        plain: 'The same green as the group’s darkest shade, so your time and the shared time read alike.',
      },
      {
        kind: 'behavior',
        term: 'Painted on the way',
        value: 'background-color 140ms, 160ms in',
        plain: 'Each slot fills as the pointer reaches it, so the stroke feels like painting.',
      },
    ],
  },
  {
    id: 'availability-grid-group',
    name: 'Group’s grid',
    htmlTag: '<div role="grid">',
    variant: '6 shades · 0 to 5 free',
    summary:
      'Everyone’s answers added up: the more people free in a half hour, the darker it is, so the best times stand out before reading a name.',
    aliases: ['group availability grid', 'combined grid', 'heat map', 'the right grid'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Darker is more people',
        value: { light: '#eef0f2 to #0d7a52 in 6 steps', dark: '#26282c to #36c48c in 6 steps' },
        plain: 'One green in six shades, one for each count, from blank for nobody to solid for everyone.',
      },
      {
        kind: 'behavior',
        term: 'Changes as you paint',
        value: 'one shade darker per slot',
        plain: 'When you mark a slot free, the same slot here gets one shade darker at once.',
      },
    ],
  },
  {
    id: 'availability-grid-scale',
    name: 'Scale',
    htmlTag: '<div>',
    variant: '0/5 to 5/5',
    summary: 'The key to the shades: how many of the five are free for each one.',
    aliases: ['legend', 'color key', 'shade key'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Six swatches',
        value: '10px each · 1px apart',
        plain: 'A swatch for every possible count, from nobody to all five.',
      },
      {
        kind: 'behavior',
        term: 'People, not percentages',
        value: '0/5 · 5/5',
        plain: 'The ends read as people out of the group, which is what whoever books the room counts.',
      },
    ],
  },
  {
    id: 'availability-grid-best',
    name: 'Best time',
    htmlTag: '<div role="gridcell">',
    variant: 'Everyone free · Wed 10:30 and 11:00',
    summary: 'The slots where all five are free, in the darkest shade: the times to pick.',
    aliases: ['everyone free', 'sweet spot', 'darkest cells'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Darkest shade',
        value: { light: 'background: #0d7a52', dark: 'background: #36c48c' },
        plain: 'Only slots that suit everyone reach the last shade, so they’re found at a glance.',
      },
      {
        kind: 'behavior',
        term: 'Appears as answers come in',
        value: '4/5 to 5/5',
        plain: 'One person’s strokes can tip a slot over: here, painting Wednesday morning made two half hours work for all.',
      },
    ],
  },
  {
    id: 'availability-grid-who',
    name: 'Who’s free',
    htmlTag: '<div role="tooltip">',
    variant: 'Everyone’s free · Wed 10:30 AM',
    summary:
      'A card for the hovered slot: how many are free, when it is, and each person, the free ones first and anyone busy grayed out and struck through.',
    aliases: ['hover card', 'name list', 'attendee list', 'who can make it'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Card above the slot',
        value: { light: 'background: #ffffff · border-radius: 10px', dark: 'background: #2a2c31 · border-radius: 10px' },
        plain: 'It opens above the slot, or below when there’s no room, so the slot and the pointer stay in view.',
      },
      {
        kind: 'behavior',
        term: 'After a moment',
        value: '420ms after the pointer lands',
        plain: 'It waits for the pointer to settle, so sweeping across the grid doesn’t flash a card at every slot.',
      },
    ],
  },
];
