import { platformNamesOf } from '../catalog';
import type { Concept, ConceptKind, ThemedValue } from '../catalog';
import type { Category } from '../library';
import { composeSpring, DEFAULT_MOTION_TONE, MATERIAL_EASING, MOTION_TONES, springEasing } from '../motion';
import type { MotionTone } from '../motion';
import type { ResolvedItem } from './briefStore';

const GROUPS: { kind: ConceptKind; label: string }[] = [
  { kind: 'appearance', label: 'Look' },
  { kind: 'behavior', label: 'Behavior' },
];

const INSTRUCTIONS =
  'Build the elements below. Each one says what it is, how it should look and how it should behave, with ' +
  'reference values from a working example. Match the look and behavior; where the project already has ' +
  'components or design tokens, use those instead of the raw values.';

/** A value in backticks. A color that differs between the themes gets both. */
function formatValue(value: string | ThemedValue) {
  if (typeof value === 'string') return `\`${value}\``;
  if (value.light === value.dark) return `\`${value.light}\``;
  return `\`${value.light}\` in light mode, \`${value.dark}\` in dark mode`;
}

function differsByTheme(concept: Concept) {
  return typeof concept.value === 'object' && concept.value.light !== concept.value.dark;
}

/** A note on one line, so it can sit in a list item. */
function oneLine(text: string) {
  return text.trim().replace(/\s*\n\s*/g, ' ');
}

/** The term to use with the coding tool, the example's value and what it does. */
function conceptText(concept: Concept) {
  const value = concept.value ? ` (${formatValue(concept.value)})` : '';
  return `**${concept.term}**${value}: ${concept.plain}`;
}

/** The families whose elements are about how things move: a brief with one of them says how everything moves. */
const MOTION_FAMILIES = new Set<Category>(['Glass', 'Micro-interactions', 'Motion']);

/** Whether the brief has an element that's about motion, so it gets a motion language. */
export function hasMotion(items: ResolvedItem[]) {
  return items.some(({ example }) => example.motion || MOTION_FAMILIES.has(example.category));
}

/** Material's emphasized curves without the cubic-bezier(), for Compose's CubicBezierEasing. */
const bezierArgs = (easing: string) => easing.replace(/^cubic-bezier\((.*)\)$/, '$1');
const composeBezier = (easing: string) =>
  `CubicBezierEasing(${bezierArgs(easing)
    .split(', ')
    .map((n) => `${n}f`)
    .join(', ')})`;

/**
 * One motion language for every element in the brief, in each platform's own terms: the same spring as SwiftUI names
 * it, as Compose writes it and as a CSS easing, durations by size, the stagger and what Reduce Motion changes.
 */
function motionSection(tone: MotionTone) {
  const { name, description, spring, swiftUI, durations, stagger } = MOTION_TONES[tone];
  const css = springEasing(spring);
  const arrive = MATERIAL_EASING.emphasizedDecelerate;
  const leave = MATERIAL_EASING.emphasizedAccelerate;
  return [
    '## Motion',
    '',
    `Every element below moves the same way, so the screens feel like one product. Motion language: **${name}**. ` +
      description,
    '',
    `- **Spring**, for anything that moves or changes size: SwiftUI \`${swiftUI}\` (duration ${spring.duration} s, ` +
      `bounce ${spring.bounce}); Jetpack Compose \`${composeSpring(spring)}\`; CSS \`${css.duration}ms ${css.easing}\`.`,
    `- **Durations**, for fades and color changes: ${durations.small} ms for something small like a button or an ` +
      `icon, ${durations.medium} ms for a card or a menu, ${durations.large} ms for a sheet or a whole screen. What ` +
      `arrives eases out (\`${arrive}\`, in Compose \`${composeBezier(arrive)}\`) and what leaves eases in ` +
      `(\`${leave}\`, in Compose \`${composeBezier(leave)}\`).`,
    `- **Stagger**: when a list appears, its items on screen arrive ${stagger} ms apart.`,
    '- **Reduce Motion**: with the setting on, nothing slides, zooms or bounces. Changes fade quickly or happen at ' +
      'once, and nothing loops or plays by itself.',
    '',
  ];
}

function elementSection({ item, spec }: ResolvedItem, index: number) {
  const lines = [`### ${index + 1}. ${spec.name}${spec.htmlTag ? ` (\`${spec.htmlTag}\`)` : ''}`, ''];
  if (spec.variant) lines.push(`Variant: ${spec.variant}`, '');
  lines.push(spec.summary, '');
  if (spec.aliases.length > 0) lines.push(`Also called: ${spec.aliases.map((alias) => `“${alias}”`).join(', ')}`, '');
  // The platform's own name and component, so the coding tool reaches for the native one instead of rebuilding it
  const platforms = platformNamesOf(spec);
  if (platforms.length > 0) {
    lines.push('By platform (its name there, and what to build it with):', '');
    lines.push(...platforms.map(({ label, name, api }) => `- ${label}: ${name} — ${api}`), '');
  }
  for (const { kind, label } of GROUPS) {
    const concepts = spec.concepts.filter((concept) => concept.kind === kind);
    if (concepts.length > 0) lines.push(`${label}:`, '', ...concepts.map((concept) => `- ${conceptText(concept)}`), '');
  }
  if (item.note.trim()) lines.push(`**Note:** ${oneLine(item.note)}`, '');
  return lines;
}

/**
 * The brief as Markdown, written for an AI coding tool: what we're building, each element with the terms and
 * reference values to use, and acceptance criteria to check the result against. The criteria come from the
 * elements' behaviors and the user's notes. A brief with an element about motion also gets one motion language for
 * all of them.
 */
export function briefToMarkdown(goal: string, items: ResolvedItem[], motion: MotionTone = DEFAULT_MOTION_TONE) {
  const lines = ['# UI brief', ''];
  if (goal.trim()) lines.push('## Goal', '', goal.trim(), '');
  const moves = hasMotion(items);
  if (moves) lines.push(...motionSection(motion));
  lines.push('## Elements', '', INSTRUCTIONS, '');
  items.forEach((resolved, index) => lines.push(...elementSection(resolved, index)));

  const criteria = items.flatMap(({ item, spec }) => [
    ...spec.concepts
      .filter((concept) => concept.kind === 'behavior')
      .map((concept) => `- [ ] ${spec.name} · ${conceptText(concept)}`),
    ...(item.note.trim() ? [`- [ ] ${spec.name}: ${oneLine(item.note)}`] : []),
  ]);
  if (items.some(({ spec }) => spec.concepts.some(differsByTheme))) {
    criteria.push('- [ ] Light and dark mode each use the colors given for them above.');
  }
  if (moves) {
    criteria.push(
      `- [ ] Everything that moves uses the ${MOTION_TONES[motion].name} spring and durations above, and with Reduce ` +
        'Motion on, nothing slides, zooms or bounces.',
    );
  }
  if (criteria.length > 0) lines.push('## Acceptance criteria', '', ...criteria, '');

  return `${lines.join('\n').trimEnd()}\n`;
}
