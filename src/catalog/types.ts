export type ConceptKind = 'appearance' | 'behavior';

/** A value that differs between the light and dark theme, such as a background color. */
export type ThemedValue = { light: string; dark: string };

/** A single technical concept behind a UI element. */
export type Concept = {
  kind: ConceptKind;
  /** The term to use with the coding tool, e.g. "backdrop-filter". */
  term: string;
  /** A plain explanation for someone with no technical background. */
  plain: string;
  /** The actual value used in the example; shown next to the term, e.g. "blur(16px)". Colors give one per theme. */
  value?: string | ThemedValue;
};

/** What one platform calls an element, and what a developer builds it with there. */
export type PlatformName = {
  /** The name in the platform's own guidelines, e.g. "Sheet" on iOS. */
  name: string;
  /** The component or API, e.g. "SwiftUI .sheet(isPresented:) with .presentationDetents". */
  api: string;
};

/** An element on the Elements tab that suits some situations better, so people asking for one find the other. */
export type Alternative = {
  /** Its id on the Elements tab, e.g. "bottom-sheet". */
  element: string;
  /** When to use it instead, in plain words, e.g. "On a phone, for a short list of choices." */
  when: string;
};

/** The explanation content for a UI element in the showcase. */
export type UiElementSpec = {
  id: string;
  /** Technical name, e.g. "Navbar". */
  name: string;
  /** The matching HTML tag, e.g. "<nav>". */
  htmlTag?: string;
  /** The variant shown in the example, e.g. "Sticky · Glassmorphism". */
  variant?: string;
  /** A short description, one or two sentences long. */
  summary: string;
  /** How users describe this element in everyday language. */
  aliases: string[];
  concepts: Concept[];
  /**
   * Its name on iOS, Android and the web, each with the component or API to build it with; a platform without one
   * is left out. Set on an element's main part (the spec with the element's id).
   */
  platforms?: Partial<Record<'ios' | 'android' | 'web', PlatformName>>;
  /** Elements that are the better choice in some situations. Set on an element's main part. */
  useInstead?: Alternative[];
};
