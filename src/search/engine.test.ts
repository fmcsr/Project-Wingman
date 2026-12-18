import { describe, expect, it } from 'vitest';
import { createIndex, search } from './engine';
import type { Document } from './engine';

type FieldRow = [kind: string, text: string, weight: number, identifiers?: boolean];

const doc = (item: string, fields: FieldRow[]): Document<string> => ({
  item,
  fields: fields.map(([kind, text, weight, identifiers]) => ({ kind, text, weight, identifiers })),
});

const index = createIndex([
  doc('bottom sheet', [
    ['name', 'Bottom sheet', 10],
    ['alias', 'panel that slides up', 8],
    ['term', 'Detents', 3],
  ]),
  doc('modal', [
    ['name', 'Modal', 10],
    ['alias', 'pop-up', 8],
    ['alias', 'dialog box', 8],
  ]),
  doc('combobox', [
    ['name', 'Combobox', 10],
    ['alias', 'dropdown', 8],
  ]),
  doc('chart', [
    ['name', 'Line chart', 10],
    ['term', 'Sheet of data', 3],
  ]),
  doc('compose', [
    ['name', 'Compose sheet', 10],
    ['api', 'Jetpack Compose ModalBottomSheet', 4, true],
  ]),
]);

const items = (query: string) => search(index, query).hits.filter((hit) => hit.coverage === 1).map((hit) => hit.item);

describe('search', () => {
  it('ranks a match in a name above one in a list of terms', () => {
    expect(items('sheet')[0]).not.toBe('chart');
    expect(items('sheet')).toContain('chart');
  });

  it('finds a word from its first letters while it is being typed', () => {
    expect(items('bott')[0]).toBe('bottom sheet');
    expect(items('mo')).toContain('modal');
  });

  it('takes an unknown word for a typo of a word in a name, and says what it searched for', () => {
    const result = search(index, 'botom sheet');
    expect(result.hits[0].item).toBe('bottom sheet');
    expect(result.correction).toBe('bottom sheet');
  });

  it('does not take a word the library has for a typo of another', () => {
    // "chart" is a word of its own here, not a typo for "chat"
    expect(search(index, 'chart').correction).toBeUndefined();
  });

  it('treats words written apart or together as the same', () => {
    expect(items('pop up')[0]).toBe('modal');
    expect(items('popup')[0]).toBe('modal');
    expect(items('drop down')[0]).toBe('combobox');
    expect(items('bottomsheet')[0]).toBe('bottom sheet');
  });

  it('says when a search is a whole name or another name, as written', () => {
    expect(search(index, 'pop up').hits[0].reason).toEqual({ kind: 'alias', text: 'pop-up', match: 'exact' });
    expect(search(index, 'bottom sheet').hits[0].reason.match).toBe('exact');
  });

  it("doesn't need words like the platform's name to match", () => {
    const [top] = search(index, 'iOS modal').hits;
    expect(top.item).toBe('modal');
    expect(top.coverage).toBe(1);
  });

  it('matches a code name whole', () => {
    expect(items('ModalBottomSheet')).toEqual(['compose']);
    expect(search(index, 'ModalBottomSheet').hits[0].reason.match).toBe('exact');
  });

  it('ignores small words, unless the search has nothing else', () => {
    expect(items('the panel that slides up')).toEqual(['bottom sheet']);
    expect(search(index, 'the').hits).toEqual([]);
  });
});
