import { findExample, LIBRARY } from '../library';
import type { LibraryExample, Platform } from '../library';
import type { UiElementSpec } from '../catalog';
import { createIndex, search } from './engine';
import type { Document, Field, Hit, SearchIndex } from './engine';
import { fold, isContextWord, isStopWord, splitIdentifiers, stem } from './text';

/**
 * Search across the whole library at once: every example and every part of one, on every tab. It answers three
 * things: which examples match (to filter a tab), what the search most likely means (the best match, with the name
 * people call it by and what to use instead), and, when nothing matches every word, what comes closest.
 */

export type FoundExample = { type: 'example'; example: LibraryExample };
export type FoundPart = {
  type: 'part';
  example: LibraryExample;
  spec: UiElementSpec;
  /** The part an element on the Elements tab is named after: its own page, platforms and better choices. */
  main: boolean;
};
export type Found = FoundExample | FoundPart;

export type PartHit = Hit<FoundPart>;

export type LibrarySearch = {
  /** The search as it was understood, when a word was mistyped. */
  correction?: string;
  /** Every example that matches all of the search's words, with how well, best first. */
  examples: { example: LibraryExample; score: number }[];
  /** What the search most likely means, when one part stands out. */
  answer?: PartHit;
  /** Other examples that have the best match, as phrase-level matches in apps, sites and watch apps. */
  seenIn: PartHit[];
  /** When nothing matches every word: the parts that match most of them, one per name. */
  closest: PartHit[];
};

/**
 * How much each field counts. Names and the names people use instead count most; what iOS, Android and the web call
 * an element nearly as much; terms and code names less; the example a part sits in only a little, so "instagram
 * story" still finds the story ring in the example inspired by Instagram.
 */
const WEIGHT = {
  name: 10,
  alias: 8,
  platform: 7,
  inspiredBy: 6,
  variant: 5,
  kind: 4,
  api: 4,
  tag: 4,
  term: 3,
  category: 3,
  context: 2,
};

/** An element's own part is the canonical answer; the smaller parts it's made of rank below the parts in apps. */
const PRIOR = { main: 1.25, subpart: 0.8, part: 1, example: 1 };

function exampleDocument(example: LibraryExample): Document<Found> {
  const fields: Field[] = [
    { kind: 'name', text: example.name, weight: WEIGHT.name },
    { kind: 'kind', text: example.kind, weight: WEIGHT.kind },
    { kind: 'category', text: example.category, weight: WEIGHT.category },
    ...example.inspiredBy.map((text) => ({ kind: 'inspiredBy', text, weight: WEIGHT.inspiredBy })),
  ];
  return { item: { type: 'example', example }, fields, prior: PRIOR.example };
}

function partDocument(example: LibraryExample, spec: UiElementSpec): Document<Found> {
  const main = example.platform === 'elements' && spec.id === example.id;
  const platforms = Object.entries(spec.platforms ?? {});
  const fields: Field[] = [
    { kind: 'name', text: spec.name, weight: WEIGHT.name },
    ...(spec.variant ? [{ kind: 'variant', text: spec.variant, weight: WEIGHT.variant }] : []),
    ...spec.aliases.map((text) => ({ kind: 'alias', text, weight: WEIGHT.alias })),
    ...platforms.map(([platform, entry]) => ({ kind: `platform:${platform}`, text: entry.name, weight: WEIGHT.platform })),
    ...platforms.map(([platform, entry]) => ({
      kind: `api:${platform}`,
      text: entry.api,
      weight: WEIGHT.api,
      identifiers: true,
    })),
    ...(spec.htmlTag ? [{ kind: 'tag', text: spec.htmlTag, weight: WEIGHT.tag }] : []),
    ...spec.concepts.map((concept) => ({ kind: 'term', text: concept.term, weight: WEIGHT.term })),
    { kind: 'context', text: example.name, weight: WEIGHT.context },
    ...example.inspiredBy.map((text) => ({ kind: 'context', text, weight: WEIGHT.context })),
  ];
  const prior = main ? PRIOR.main : example.platform === 'elements' ? PRIOR.subpart : PRIOR.part;
  return { item: { type: 'part', example, spec, main }, fields, prior };
}

let built: SearchIndex<Found> | undefined;

/** Built the first time someone searches, from the library's descriptions only: no demo has to load. */
function libraryIndex() {
  built ??= createIndex(
    LIBRARY.flatMap((example) => [exampleDocument(example), ...example.specs.map((spec) => partDocument(example, spec))]),
  );
  return built;
}

const STRONG = new Set(['name', 'alias', 'variant', 'tag']);
const isStrong = (kind: string) => STRONG.has(kind) || kind.startsWith('platform:') || kind.startsWith('api:');

function isPart(hit: Hit<Found>): hit is PartHit {
  return hit.item.type === 'part';
}

const PLATFORM_WORDS: [string, string[]][] = [
  ['ios', ['ios', 'iphone', 'ipad', 'apple', 'swiftui', 'uikit']],
  ['android', ['android', 'google', 'material', 'compose']],
  ['web', ['web', 'website', 'browser', 'desktop', 'html']],
];

/** The platform a search names, if it names one: "iOS sheet" asks what iOS calls a sheet. */
function platformIn(query: string) {
  const words = fold(query).split(' ');
  return PLATFORM_WORDS.find(([, names]) => names.some((name) => words.includes(name)))?.[0];
}

/** The words of a name or a search that say which element it is, as stems. */
function keyWords(text: string) {
  return fold(text)
    .split(' ')
    .filter((word) => word && !isStopWord(word) && !isContextWord(word))
    .map(stem);
}

/** Whether `words` appear in `name`, side by side and in order. */
function holds(name: string[], words: string[]) {
  return words.length > 0 && name.some((_, start) => words.every((word, offset) => name[start + offset] === word));
}

/**
 * The best match, when one stands out. First, an element named exactly what was searched, by its name, another name
 * or a platform's name ("popup" is the modal, "sheet" the bottom sheet). Then the one element whose name has the
 * searched words in it ("toast" is the toast stack); when several do ("button", "progress"), the search is too broad
 * for one answer. Last, a part of an app or site named exactly what was searched.
 */
function pickAnswer(parts: PartHit[], searched: string[], query: string) {
  const strong = parts.filter((hit) => isStrong(hit.reason.kind));
  // A name beats another name, which beats a platform's name; the platform the search names beats the others
  const platform = platformIn(query);
  const order = ['name', 'alias', `platform:${platform}`, 'platform:', `api:${platform}`, 'api:'];
  const rank = ({ reason }: PartHit) => {
    const index = order.findIndex((kind) => reason.kind === kind || (kind.endsWith(':') && reason.kind.startsWith(kind)));
    return index === -1 ? order.length : index;
  };
  // What another platform calls something isn't the answer to a search that names one: "iOS sheet" isn't the web's
  const otherPlatform = ({ reason }: PartHit) =>
    !!platform && /^(platform|api):/.test(reason.kind) && !reason.kind.endsWith(`:${platform}`);
  // Of two elements built with the same code, the one whose name the search also says: "ModalBottomSheet" is the
  // bottom sheet, though Android builds the action sheet with it too
  const said = new Set(keyWords(splitIdentifiers(query)));
  const shared = ({ item }: PartHit) => keyWords(item.spec.name).filter((word) => said.has(word)).length;
  const exactMain = strong
    .filter((hit) => hit.item.main && hit.reason.match === 'exact' && !otherPlatform(hit))
    .map((hit, order) => ({ hit, order }))
    .sort((a, b) => rank(a.hit) - rank(b.hit) || shared(b.hit) - shared(a.hit) || a.order - b.order)[0]?.hit;
  if (exactMain) return exactMain;
  const named = parts.filter((hit) => hit.item.main && holds(keyWords(hit.item.spec.name), searched));
  if (named.length > 0) return named.length === 1 ? named[0] : undefined;
  return strong.find((hit) => hit.reason.match === 'exact');
}

export function searchLibrary(query: string): LibrarySearch {
  const empty: LibrarySearch = { examples: [], seenIn: [], closest: [] };
  if (!fold(query)) return empty;
  const { hits, correction } = search(libraryIndex(), query);

  const full = hits.filter((hit) => hit.coverage === 1);
  const byExample = new Map<LibraryExample, number>();
  // An example named exactly what was searched comes first, ahead of one with a part of that name: "Stepper" is
  // the stepper, not the progress stepper whose steps are also called that
  const searched = fold(correction ?? query);
  for (const hit of full) {
    const { example } = hit.item;
    const score = hit.score * (fold(example.name) === searched ? 1.5 : 1);
    byExample.set(example, Math.max(byExample.get(example) ?? 0, score));
  }
  const examples = [...byExample].map(([example, score]) => ({ example, score })).sort((a, b) => b.score - a.score);

  const parts = full.filter(isPart);
  const answer = pickAnswer(parts, keyWords(correction ?? query), query);
  const seenIn: PartHit[] = [];
  if (answer) {
    for (const hit of parts) {
      const { example } = hit.item;
      if (example.platform === 'elements' || example === answer.item.example) continue;
      if (hit.reason.match === 'words' || !isStrong(hit.reason.kind)) continue;
      if (seenIn.some((seen) => seen.item.example === example)) continue;
      seenIn.push(hit);
      if (seenIn.length === 4) break;
    }
  }

  const closest: PartHit[] = [];
  if (examples.length === 0) {
    for (const hit of hits.filter(isPart)) {
      if (hit.coverage < 0.5) continue;
      if (closest.some((close) => fold(close.item.spec.name) === fold(hit.item.spec.name))) continue;
      closest.push(hit);
      if (closest.length === 5) break;
    }
  }

  return { correction, examples, answer, seenIn, closest };
}

/** How many examples on each tab match: where else to look. */
export function countsByPlatform(result: LibrarySearch) {
  const counts = new Map<Platform, number>();
  for (const { example } of result.examples) counts.set(example.platform, (counts.get(example.platform) ?? 0) + 1);
  return counts;
}

/** Where a part is explained: an element's own page, or its entry in the list under an example. */
export function partHref({ example, spec, main }: FoundPart) {
  const page = `/app/${example.platform}/${example.id}`;
  return main ? page : `${page}#part-${spec.id}`;
}

/** The elements an element's part names as better in some situations, that are still in the library. */
export function alternativesOf(spec: UiElementSpec) {
  return (spec.useInstead ?? []).flatMap(({ element, when }) => {
    const other = findExample('elements', element);
    return other ? [{ other, when }] : [];
  });
}
