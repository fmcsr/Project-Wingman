import { editDistance, fold, identifierNames, isContextWord, isStopWord, splitIdentifiers, stem } from './text';

/**
 * A small search engine that runs in the browser, so a search costs nothing and answers as you type. It finds words
 * from their first letters, forgives typos in words the library doesn't have, and ranks a match in a name above one
 * in a list of terms. Rare words count for more than common ones: "sheet" says more about what someone wants than
 * "button".
 */

/** One searchable piece of text: how much a match in it counts, and what to call it when it's the reason for a match. */
export type Field = {
  kind: string;
  text: string;
  weight: number;
  /** For code names like "ModalBottomSheet": also index the words inside them. */
  identifiers?: boolean;
};

export type Document<T> = {
  item: T;
  fields: Field[];
  /** How much more (or less) this kind of result counts, before any matching. */
  prior?: number;
};

/**
 * Why a result matched: the field that counted most, and how much of the search it holds. `exact`: all of it, the
 * way the field is written ("pop up" for "Pop-up"); `start` or `inside`: as a phrase at the start or further in;
 * `words`: its words, not side by side.
 */
export type Reason = { kind: string; text: string; match: 'exact' | 'start' | 'inside' | 'words' };

export type Hit<T> = {
  item: T;
  score: number;
  /** The share of the search's words (not counting words like "iOS") the result matched, from 0 to 1. */
  coverage: number;
  reason: Reason;
};

export type SearchResult<T> = {
  hits: Hit<T>[];
  /** The search as it was understood, when a word was mistyped: "botom sheet" → "bottom sheet". */
  correction?: string;
};

/** Only fields at least this strong (names, other names, platform names) take a word's start or a typo for it. */
const LOOSE_MATCH_WEIGHT = 4;
/** Only fields at least this strong hold a search as a phrase that counts extra. */
const PHRASE_WEIGHT = 7;

type IndexedField = Field & { folded: string; compact: string; names: string[] };

type Posting = { doc: number; field: number };

export type SearchIndex<T> = {
  docs: (Document<T> & { indexed: IndexedField[] })[];
  postings: Map<string, Posting[]>;
  /** How telling each word is: higher for words in fewer documents. */
  idf: Map<string, number>;
  /** A word as the library writes it, for each stem: what a corrected search shows. */
  spelling: Map<string, string>;
  /** The single words, which a typed word can be the start of or a typo for. */
  words: string[];
};

/**
 * A field's words as stems (`single`), and, only to be found as typed (`joined`): each pair of neighbors written as
 * one ("pop up" also as "popup") and, for code names, each name whole. Small words like "the" only count in strong
 * fields, where they're part of a name, and never join another word ("a calendar" isn't "acalendar").
 */
function keysOf(field: Field) {
  const words = fold(field.identifiers ? splitIdentifiers(field.text) : field.text)
    .split(' ')
    .filter((word) => word && (field.weight >= PHRASE_WEIGHT || !isStopWord(word)));
  const pairs = words
    .slice(1)
    .flatMap((word, index) => (isStopWord(word) || isStopWord(words[index]) ? [] : [words[index] + word]));
  const whole = field.identifiers ? identifierNames(field.text) : [];
  const keys = (list: string[]) => list.map((word) => ({ word, key: stem(word) }));
  return { single: keys(words), joined: keys([...pairs, ...whole]) };
}

export function createIndex<T>(documents: Document<T>[]): SearchIndex<T> {
  const postings = new Map<string, Posting[]>();
  const spelling = new Map<string, string>();
  const single = new Set<string>();
  const docs = documents.map((document, doc) => {
    const indexed = document.fields.map((field, fieldIndex) => {
      const keys = keysOf(field);
      for (const { key } of keys.single) single.add(key);
      for (const { word, key } of [...keys.single, ...keys.joined]) {
        if (!spelling.has(key)) spelling.set(key, word);
        const list = postings.get(key) ?? [];
        // One posting per field: a word said twice in a name doesn't make it a better match
        if (!list.some((posting) => posting.doc === doc && posting.field === fieldIndex)) {
          list.push({ doc, field: fieldIndex });
        }
        postings.set(key, list);
      }
      const folded = fold(field.text);
      return { ...field, folded, compact: folded.replace(/ /g, ''), names: field.identifiers ? identifierNames(field.text) : [] };
    });
    return { ...document, indexed };
  });

  const idf = new Map<string, number>();
  for (const [word, list] of postings) {
    const count = new Set(list.map((posting) => posting.doc)).size;
    idf.set(word, Math.log(1 + docs.length / count));
  }
  return { docs, postings, idf, spelling, words: [...single] };
}

type Candidate = { key: string; quality: number; how: 'exact' | 'start' | 'typo' };

type QueryWord = { written: string; context: boolean; candidates: Candidate[]; typo: boolean };

/**
 * What a typed word could mean in the library: itself (1), or a longer word it starts (0.6 to 0.9, more the more
 * of it is typed). Only a word the library has neither way is taken for a typo, of a word one or two letters away
 * (0.7 or 0.5): "chat" is a word of its own, not a typo for "chart".
 */
function candidatesFor<T>(index: SearchIndex<T>, key: string, typing: boolean): Candidate[] {
  const candidates: Candidate[] = [];
  if (index.postings.has(key)) candidates.push({ key, quality: 1, how: 'exact' });
  if (key.length >= (typing ? 2 : 3)) {
    for (const word of index.words) {
      if (word !== key && word.startsWith(key)) {
        candidates.push({ key: word, quality: 0.6 + 0.3 * (key.length / word.length), how: 'start' });
      }
    }
  }
  if (candidates.length > 0) return candidates;
  const maxTypos = key.length >= 8 ? 2 : key.length >= 4 ? 1 : 0;
  if (maxTypos === 0) return candidates;
  for (const word of index.words) {
    const distance = editDistance(key, word, maxTypos);
    if (distance <= maxTypos) candidates.push({ key: word, quality: distance === 1 ? 0.7 : 0.5, how: 'typo' });
  }
  return candidates;
}

function parse<T>(index: SearchIndex<T>, query: string) {
  const all = fold(query).split(' ').filter(Boolean);
  // A search made only of small words ("on off") still searches for them
  const meaningful = all.filter((word) => !isStopWord(word));
  const written = meaningful.length > 0 ? meaningful : all;
  // The last word may still be being typed, so it can match a word's start from two letters on
  const words: QueryWord[] = written.map((word, position) => {
    const candidates = candidatesFor(index, stem(word), position === written.length - 1);
    return {
      written: word,
      context: isContextWord(word),
      candidates,
      typo: candidates.length > 0 && candidates.every((candidate) => candidate.how === 'typo'),
    };
  });
  // Two typed words may be one word in the library: "drop down" is "dropdown"
  const joined = words.slice(1).map((word, position) => {
    const key = stem(words[position].written + word.written);
    return index.postings.has(key) ? key : undefined;
  });
  // The search as a phrase: as typed, without small words, and without words like "iOS" ("iOS sheet" is "Sheet")
  const core = words.filter((word) => !word.context).map((word) => word.written);
  const phrases = [all, written, core].map((list) => list.join(' ')).filter(Boolean);
  return { words, joined, phrases };
}

type Cell = { score: number; field: number; key: string };

export function search<T>(index: SearchIndex<T>, query: string): SearchResult<T> {
  const { words, joined, phrases: typed } = parse(index, query);
  if (words.length === 0) return { hits: [] };
  const required = words.some((word) => !word.context) ? words.filter((word) => !word.context) : words;

  // For each document, the best score each typed word earned in it: in which field, through which word
  const rows = new Map<number, Cell[]>();
  const credit = (doc: number, position: number, cell: Cell) => {
    let row = rows.get(doc);
    if (!row) {
      row = words.map(() => ({ score: 0, field: -1, key: '' }));
      rows.set(doc, row);
    }
    if (cell.score > row[position].score) row[position] = cell;
  };

  words.forEach((word, position) => {
    for (const { key, quality, how } of word.candidates) {
      const idf = index.idf.get(key) ?? 0;
      for (const { doc, field } of index.postings.get(key) ?? []) {
        const { weight } = index.docs[doc].indexed[field];
        if (how !== 'exact' && weight < LOOSE_MATCH_WEIGHT) continue;
        credit(doc, position, { score: quality * weight * idf, field, key });
      }
    }
  });
  joined.forEach((key, position) => {
    if (!key) return;
    const idf = index.idf.get(key) ?? 0;
    for (const { doc, field } of index.postings.get(key) ?? []) {
      const cell = { score: index.docs[doc].indexed[field].weight * idf, field, key };
      credit(doc, position, cell);
      credit(doc, position + 1, cell);
    }
  });

  const scored = [...rows].map(([doc, row]) => {
    const document = index.docs[doc];
    const matched = required.filter((word) => row[words.indexOf(word)].score > 0).length;
    const coverage = matched / required.length;
    const score = row.reduce((sum, cell) => sum + cell.score, 0) * coverage * coverage * (document.prior ?? 1);
    return { doc, row, coverage, score };
  });

  // A mistyped word means whatever the best full match took it for: "shet" next to "botom" is "sheet", not "set"
  const leader = scored.filter((entry) => entry.coverage === 1).sort((a, b) => b.score - a.score)[0];
  const correction =
    leader && words.some((word) => word.typo)
      ? words
          .map((word, position) => (word.typo ? (index.spelling.get(leader.row[position].key) ?? word.written) : word.written))
          .join(' ')
      : undefined;
  const fixed = correction
    ? [correction, correction.split(' ').filter((word) => !isContextWord(word)).join(' ')]
    : [];
  const phrases = [...new Set([...typed, ...fixed])]
    .filter(Boolean)
    .map((text) => ({ text, compact: text.replace(/ /g, ''), words: text.split(' ').length }));

  const hits: Hit<T>[] = [];
  for (const { doc, row, coverage, score } of scored) {
    const document = index.docs[doc];
    // The whole search as a name or another name counts most: "pop up" is "Pop-up", "bottomsheet" is "Bottom sheet"
    let reason: Reason | undefined;
    let bonus = 1;
    for (const field of document.indexed) {
      // Code names count as a phrase too, but only whole: "ModalBottomSheet" is Compose's bottom sheet
      if (field.weight < PHRASE_WEIGHT && !field.identifiers) continue;
      for (const phrase of phrases) {
        // A phrase at a field's start counts once it's half the field: "skeleton" in "Skeleton screen", not
        // "button" in "Button to panel"
        const match =
          field.compact === phrase.compact || field.names.includes(phrase.compact)
            ? 'exact'
            : phrase.compact.length >= 3 &&
                phrase.compact.length * 2 >= field.compact.length &&
                field.folded.startsWith(phrase.text)
              ? 'start'
              : phrase.words > 1 && ` ${field.folded} `.includes(` ${phrase.text} `)
                ? 'inside'
                : undefined;
        if (match && match !== 'exact' && field.identifiers) continue;
        const fieldBonus = match === 'exact' ? 2 : match === 'start' ? 1.5 : match === 'inside' ? 1.3 : 1;
        if (match && fieldBonus > bonus) {
          bonus = fieldBonus;
          reason = { kind: field.kind, text: field.text, match };
        }
      }
    }
    if (!reason) {
      const strongest = row.reduce((top, cell) => (cell.score > top.score ? cell : top), row[0]);
      const field = document.indexed[strongest.field];
      if (!field) continue;
      reason = { kind: field.kind, text: field.text, match: 'words' };
    }
    hits.push({ item: document.item, score: score * bonus, coverage, reason });
  }
  hits.sort((a, b) => b.score - a.score);
  return { hits, correction };
}
