import type { UiElementSpec } from '../../../catalog';

/** Parts of the Experiment results element, in the order they appear. `value` fields are the actual values from ExperimentResults. */
export const experimentResultsSpecs: UiElementSpec[] = [
  {
    id: 'experiment-results',
    name: 'Experiment results',
    htmlTag: '<table>',
    variant: 'A/B test · 3 metrics · 95% intervals',
    summary:
      'An A/B test’s scorecard: a row per metric with what each group did and how much the new version changed it, drawn as a range around a zero line so a real winner stands out.',
    aliases: [
      'A/B test results',
      'experiment scorecard',
      'split test results',
      'test readout',
      'results table',
      'forest plot',
      'the table that says which version won',
    ],
    concepts: [
      {
        kind: 'behavior',
        term: 'Relative lift',
        value: '(13.1% − 12.4%) ÷ 12.4% = +5.6%',
        plain:
          'How much Variant B changed a metric, as a share of Control’s value: conversion went from 12.4% to 13.1%, a lift of 5.6%.',
      },
      {
        kind: 'behavior',
        term: 'Wait for the planned sample',
        value: '90,000 users, set before the test',
        plain:
          'Results that look clear early often fade. Stopping at the first green bar crowns winners that aren’t there, so the colors and the decision wait for the full sample.',
      },
      {
        kind: 'appearance',
        term: 'Color only where it’s clear',
        value: { light: 'green #16803c · gray #a7adb5', dark: 'green #4cc47a · gray #686e77' },
        plain: 'Significant results are the only color in the table, so the eye finds them first; the rest stay gray.',
      },
    ],
    platforms: {
      ios: { name: 'Interval chart', api: 'Swift Charts BarMark(xStart:xEnd:y:) with RuleMark(x:)' },
      android: { name: 'Results table', api: 'Custom view; no built-in component' },
      web: { name: 'Results table', api: 'HTML <table>' },
    },
    useInstead: [
      { element: 'funnel', when: 'To see where people drop off between the steps of one flow.' },
      { element: 'cohort-table', when: 'To follow how groups who joined in different weeks keep coming back.' },
      { element: 'waterfall-chart', when: 'To show which changes added up to a total, not whether a change is real.' },
    ],
  },
  {
    id: 'experiment-results-status',
    name: 'Status',
    htmlTag: '<span>',
    variant: 'Running · Complete',
    summary: 'Where the test stands: still collecting users, or done with its planned sample and ready for a decision.',
    aliases: ['status badge', 'state pill', 'test status'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Dot in a gray pill',
        value: { light: 'running #2f6fde · complete #646a73', dark: 'running #79a6ff · complete #9da3ab' },
        plain: 'Blue while the test runs, gray once its sample is in.',
      },
      {
        kind: 'behavior',
        term: 'Complete at the planned size',
        value: '90,000 of 90,000 users',
        plain: 'It changes when the sample is reached, not when a result first looks good.',
      },
    ],
  },
  {
    id: 'experiment-results-progress',
    name: 'Sample size',
    htmlTag: '<progress>',
    variant: '18,000 → 90,000 users',
    summary: 'How many of the users the test was planned for have seen it so far. The results only count once it’s full.',
    aliases: ['sample size bar', 'enrollment progress', 'progress bar', 'exposures'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Thin accent bar',
        value: { light: 'height: 6px · #2f6fde', dark: 'height: 6px · #79a6ff' },
        plain: 'The table’s one blue: the test’s own progress, kept apart from the results.',
      },
      {
        kind: 'behavior',
        term: 'Sized before the test',
        value: '90,000 users · a 5% change · 80% power',
        plain:
          'The size was worked out up front: enough users to catch a 5% change in conversion 8 times out of 10. Fewer, and a real change can hide in the noise.',
      },
    ],
  },
  {
    id: 'experiment-results-metric',
    name: 'Metric',
    htmlTag: '<th scope="row">',
    variant: 'Primary · secondary',
    summary:
      'What the row measures. The primary metric is the one the test was run to move, named before it started; the others watch for side effects.',
    aliases: ['KPI', 'goal metric', 'primary metric', 'secondary metric'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Primary tag',
        value: { light: 'font-size: 10px · background: #f4f5f7', dark: 'font-size: 10px · background: #212327' },
        plain: 'A small gray tag marks the metric the decision rests on.',
      },
      {
        kind: 'behavior',
        term: 'One decision metric',
        value: 'Conversion',
        plain: 'Choosing it up front stops a test from being called a win on whichever metric happened to rise.',
      },
    ],
  },
  {
    id: 'experiment-results-values',
    name: 'Control and variant values',
    htmlTag: '<td>',
    variant: 'Control 12.4% · Variant B 13.1%',
    summary:
      'The metric for each group: the users who saw the current checkout (Control) and those who saw the new one (Variant B).',
    aliases: ['baseline value', 'treatment value', 'group averages'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Figures that line up',
        value: 'font-variant-numeric: tabular-nums · text-align: right',
        plain: 'Every digit takes the same width, so the columns compare at a glance.',
      },
      {
        kind: 'behavior',
        term: 'Under the name when narrow',
        value: 'width < 520px: 12.4% → 13.1%',
        plain: 'On narrow screens both values move under the metric’s name to leave the bar its room.',
      },
    ],
  },
  {
    id: 'experiment-results-zero',
    name: 'Zero line',
    htmlTag: '<div>',
    variant: 'No difference',
    summary:
      'The line where Variant B does exactly as well as Control. A bar to its right means better, one to its left worse.',
    aliases: ['no-change line', 'null line', 'reference line'],
    concepts: [
      {
        kind: 'appearance',
        term: 'One line through every row',
        value: { light: '1px · #a7adb5', dark: '1px · #5d636c' },
        plain: 'The same line runs down all the rows, so every bar is read against it.',
      },
      {
        kind: 'behavior',
        term: 'Crossing it means “can’t tell”',
        value: 'interval includes 0',
        plain:
          'When a bar reaches both sides, “no difference at all” is still a likely answer, so the test hasn’t shown a change either way.',
      },
    ],
  },
  {
    id: 'experiment-results-interval',
    name: 'Confidence interval',
    htmlTag: '<svg>',
    variant: '95% · green when clear of zero',
    summary:
      'The range the true lift most likely falls in, with a mark at the best guess. Clear of the zero line, the change is real; across it, it could be chance.',
    aliases: ['CI bar', 'error bar', 'margin of error', 'interval bar'],
    concepts: [
      {
        kind: 'behavior',
        term: '95% confidence',
        value: '+2.1% to +9.1%',
        plain:
          'Run the test again and again, and 95 of every 100 such ranges would hold the true lift. A narrow bar is a sure answer; a wide one, a rough guess.',
      },
      {
        kind: 'behavior',
        term: 'Narrows as users come in',
        value: 'width ∝ 1 ÷ √users',
        plain: 'Four times the users halves the bar, which is why it shrinks fast at first and slowly later.',
      },
      {
        kind: 'appearance',
        term: 'Bar and mark',
        value: { light: 'height: 10px · #16803c or #a7adb5', dark: 'height: 10px · #4cc47a or #686e77' },
        plain: 'A rounded bar for the range and a short line for the best guess, green only when the whole bar clears zero.',
      },
    ],
  },
  {
    id: 'experiment-results-lift',
    name: 'Lift',
    htmlTag: '<td>',
    variant: '+5.6% ± 3.5%',
    summary: 'Variant B’s change as a share of Control’s value, with how far the true number could be either side.',
    aliases: ['relative lift', 'uplift', 'delta', 'improvement'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Green when significant',
        value: { light: 'font-weight: 600 · #16803c', dark: 'font-weight: 600 · #4cc47a' },
        plain: 'The number takes its bar’s color, so a winner reads the same in both places.',
      },
      {
        kind: 'behavior',
        term: 'Give or take',
        value: '±3.5% = half the bar',
        plain: 'The margin is half the bar’s width: the best guess, give or take this much.',
      },
    ],
  },
  {
    id: 'experiment-results-summary',
    name: 'Decision',
    htmlTag: '<div role="status">',
    variant: 'Variant B wins on conversion',
    summary:
      'The outcome in a sentence once the sample is in: what won, by how much, and what didn’t change. Until then, a note to wait.',
    aliases: ['verdict', 'result banner', 'recommendation', 'callout'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Green when there’s a winner',
        value: { light: 'background: #e9f6ee', dark: 'background: rgb(76 196 122 / 0.12)' },
        plain: 'A pale green panel with a check; while the sample fills, it’s gray with a clock.',
      },
      {
        kind: 'behavior',
        term: 'Only at the planned size',
        value: 'after 90,000 users',
        plain: 'It waits for the full sample even when a bar clears zero sooner.',
      },
    ],
  },
];
