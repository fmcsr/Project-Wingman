import { describe, expect, it } from 'vitest';
import { editDistance, fold, identifierNames, stem } from './text';

describe('fold', () => {
  it('lowercases, drops accents and turns everything but letters and digits into single spaces', () => {
    expect(fold('  Pop-up   Menü! ')).toBe('pop up menu');
    expect(fold('Açılır KAYDIRICI')).toBe('acilir kaydirici');
    expect(fold('<input type="search">')).toBe('input type search');
  });
});

describe('stem', () => {
  it('brings the forms of a word together', () => {
    for (const [a, b] of [
      ['sheets', 'sheet'],
      ['stories', 'story'],
      ['cookies', 'cookie'],
      ['swiping', 'swipe'],
      ['loading', 'load'],
      ['switches', 'switch'],
      ['toggles', 'toggle'],
    ]) {
      expect(stem(a), `${a} and ${b}`).toBe(stem(b));
    }
  });

  it('leaves short words and numbers alone', () => {
    expect(stem('ios')).toBe('ios');
    expect(stem('2048')).toBe('2048');
    expect(stem('ring')).toBe('ring');
  });
});

describe('editDistance', () => {
  it('counts inserts, deletes, replacements and swaps of neighbors as one edit each', () => {
    expect(editDistance('sheet', 'sheet', 2)).toBe(0);
    expect(editDistance('shet', 'sheet', 2)).toBe(1);
    expect(editDistance('modla', 'modal', 2)).toBe(1);
    expect(editDistance('calender', 'calendar', 2)).toBe(1);
    expect(editDistance('botom', 'bottom', 2)).toBe(1);
  });

  it('stops counting past the most it cares about', () => {
    expect(editDistance('carousel', 'card', 2)).toBe(3);
    expect(editDistance('abcdef', 'uvwxyz', 1)).toBe(2);
  });
});

describe('identifierNames', () => {
  it('finds the code names in an API, not the words around them', () => {
    expect(identifierNames('SwiftUI .sheet(isPresented:) with .presentationDetents')).toEqual([
      'swiftui',
      'ispresented',
      'presentationdetents',
    ]);
    expect(identifierNames('Jetpack Compose ModalBottomSheet')).toEqual(['modalbottomsheet']);
    expect(identifierNames('Material Web <md-ripple>')).toEqual(['mdripple']);
    expect(identifierNames('Custom view; no built-in component')).toEqual([]);
  });

  it('leaves out code names that are one plain word, which the field has as a word already', () => {
    expect(identifierNames('<dialog> with showModal()')).toEqual(['showmodal']);
    expect(identifierNames('a <button> with aria-pressed, or .pickerStyle(.segmented)')).toEqual(['pickerstyle']);
  });
});
