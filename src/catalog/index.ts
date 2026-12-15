import type { ThemedValue, UiElementSpec } from './types';

/** An example's element descriptions, keyed by `data-inspect` id. */
export type Catalog = Record<string, UiElementSpec>;

export function catalogOf(specs: readonly UiElementSpec[]): Catalog {
  return Object.fromEntries(specs.map((spec) => [spec.id, spec]));
}

/** Returns the explanation for a `data-inspect` id; warns in development if the example's catalog lacks it. */
export function getSpec(catalog: Catalog, id: string | undefined): UiElementSpec | undefined {
  const spec = id ? catalog[id] : undefined;
  if (!spec && import.meta.env.DEV) console.warn(`[catalog] no description for "${id}"`);
  return spec;
}

/** The platforms an element can name itself on, in the order the glossary and the brief list them. */
const PLATFORM_LABELS = [
  ['ios', 'iOS'],
  ['android', 'Android'],
  ['web', 'Web'],
] as const;

/** What the element is called on each platform that has one, with what to build it with: iOS, Android, then the web. */
export function platformNamesOf(spec: UiElementSpec) {
  return PLATFORM_LABELS.flatMap(([platform, label]) => {
    const entry = spec.platforms?.[platform];
    return entry ? [{ platform, label, ...entry }] : [];
  });
}

/** A concept's value as shown for the theme in use (colors differ between light and dark). */
export function valueFor(value: string | ThemedValue, theme: 'light' | 'dark') {
  return typeof value === 'string' ? value : value[theme];
}

export { homeIndicator, statusBar } from './shared';
export { museSlopSpecs, strideSlopSpecs, waveSlopSpecs } from './slopPhones';
export { acmeSlopSpecs, orbitSlopSpecs } from './slopSites';
export type { Alternative, Concept, ConceptKind, PlatformName, ThemedValue, UiElementSpec } from './types';
