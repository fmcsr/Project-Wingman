import { useMemo, useSyncExternalStore } from 'react';
import type { UiElementSpec } from '../catalog';
import { findExample, isPlatform } from '../library';
import { DEFAULT_MOTION_TONE, isMotionTone } from '../motion';
import type { MotionTone } from '../motion';
import type { LibraryExample, Platform } from '../library';

/** Points at one element of one example. The same element can appear in several examples with different values. */
export type ElementRef = {
  platform: Platform;
  exampleId: string;
  /** The element's `data-inspect` id in that example. */
  specId: string;
};

/** An element in the brief, with the user's own words on what should differ from the example. */
export type BriefItem = ElementRef & { note: string };

/**
 * The brief being put together: what the user is building, the elements they picked, in order, and the motion
 * language they want those elements to share.
 */
export type Brief = { goal: string; items: BriefItem[]; motion: MotionTone };

/** An item with the example and the description it points at. */
export type ResolvedItem = { key: string; item: BriefItem; example: LibraryExample; spec: UiElementSpec };

/**
 * The longest goal and note the brief page takes: room for several paragraphs, while a full brief stays far below the
 * few megabytes a browser keeps for a site. The whole brief is saved on every keystroke, so one pasted wall of text
 * could otherwise fill that space and stop every later change from being saved.
 */
export const GOAL_MAX_LENGTH = 2000;
export const NOTE_MAX_LENGTH = 1000;

/** The brief is kept in this browser under this key; there's no backend yet. */
const BRIEF_KEY = 'pw-brief';
const EMPTY: Brief = { goal: '', items: [], motion: DEFAULT_MOTION_TONE };
const listeners = new Set<() => void>();

function isItem(value: unknown): value is BriefItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    isPlatform(item.platform) &&
    typeof item.exampleId === 'string' &&
    typeof item.specId === 'string' &&
    typeof item.note === 'string'
  );
}

function readBrief(): Brief {
  try {
    const raw = localStorage.getItem(BRIEF_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<Brief>) : null;
    if (!parsed || !Array.isArray(parsed.items)) return EMPTY;
    return {
      goal: typeof parsed.goal === 'string' ? parsed.goal : '',
      items: parsed.items.filter(isItem),
      // A brief saved before there was a choice of motion gets the default
      motion: isMotionTone(parsed.motion) ? parsed.motion : DEFAULT_MOTION_TONE,
    };
  } catch {
    return EMPTY;
  }
}

let current = readBrief();
/** Whether the latest change reached the browser's storage. */
let saved = true;

function setBrief(next: Brief) {
  current = next;
  try {
    localStorage.setItem(BRIEF_KEY, JSON.stringify(next));
    saved = true;
  } catch {
    // Storage is full, or disabled in some private windows: the brief then lasts until the tab closes, and the brief
    // page says so until a later change is saved
    saved = false;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  // Adding an element in another tab updates this one too, with the brief that tab saved
  const onStorage = (event: StorageEvent) => {
    if (event.key !== BRIEF_KEY) return;
    current = readBrief();
    saved = true;
    callback();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}

export function useBrief() {
  return useSyncExternalStore(subscribe, () => current, () => EMPTY);
}

/**
 * Whether the brief's latest change was saved in this browser: false while storage refuses it (full, or disabled),
 * true again once a change is saved.
 */
export function useBriefSaved() {
  return useSyncExternalStore(subscribe, () => saved, () => true);
}

export function itemKey(ref: ElementRef) {
  return `${ref.platform}/${ref.exampleId}/${ref.specId}`;
}

/**
 * The item with its example and description, or null if either is no longer in the library (renamed in a later
 * version).
 */
function resolve(item: BriefItem): ResolvedItem | null {
  const example = findExample(item.platform, item.exampleId);
  const spec = example?.specs.find((candidate) => candidate.id === item.specId);
  return example && spec ? { key: itemKey(item), item, example, spec } : null;
}

/**
 * The brief's items with their examples and descriptions. Items whose example or element no longer exists
 * (renamed in a later version) are left out, but stay saved until `removeMissingFromBrief`: the brief page says how
 * many there are.
 */
export function useBriefItems() {
  const { items } = useBrief();
  return useMemo(() => items.flatMap((item) => resolve(item) ?? []), [items]);
}

export function isInBrief(brief: Brief, ref: ElementRef) {
  const key = itemKey(ref);
  return brief.items.some((item) => itemKey(item) === key);
}

/** Adds the element to the end of the brief, or takes it out if it's already there. */
export function toggleInBrief(ref: ElementRef) {
  const { platform, exampleId, specId } = ref;
  setBrief(
    isInBrief(current, ref)
      ? { ...current, items: current.items.filter((item) => itemKey(item) !== itemKey(ref)) }
      : { ...current, items: [...current.items, { platform, exampleId, specId, note: '' }] },
  );
}

export function removeFromBrief(key: string) {
  setBrief({ ...current, items: current.items.filter((item) => itemKey(item) !== key) });
}

/** Takes out the items whose example or element is no longer in the library; the others keep their order. */
export function removeMissingFromBrief() {
  setBrief({ ...current, items: current.items.filter((item) => resolve(item) !== null) });
}

/**
 * Moves an item one place up (-1) or down (1) in the brief as it's shown: it swaps places with the nearest item that's
 * still in the library, so items left out in between stay where they are.
 */
export function moveInBrief(key: string, offset: -1 | 1) {
  const items = [...current.items];
  const from = items.findIndex((item) => itemKey(item) === key);
  if (from < 0) return;
  let to = from + offset;
  while (to >= 0 && to < items.length && !resolve(items[to])) to += offset;
  if (to < 0 || to >= items.length) return;
  [items[from], items[to]] = [items[to], items[from]];
  setBrief({ ...current, items });
}

export function setBriefNote(key: string, note: string) {
  setBrief({ ...current, items: current.items.map((item) => (itemKey(item) === key ? { ...item, note } : item)) });
}

export function setBriefGoal(goal: string) {
  setBrief({ ...current, goal });
}

export function setBriefMotion(motion: MotionTone) {
  setBrief({ ...current, motion });
}

export function clearBrief() {
  setBrief(EMPTY);
}
