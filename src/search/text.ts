/**
 * Makes a search and the library's words comparable: the same letters, the same word breaks and the same word
 * endings, so "Pop-up", "popup" and "pop up" meet, and so do "sheets" and "sheet" or "swiping" and "swipe".
 */

/**
 * Lowercase, without accents and with anything but letters and digits turned into single spaces. Turkish letters
 * fold too ("açılır" → "acilir"): the dotless ı has no accent to drop, so it's swapped before the rest.
 */
export function fold(text: string) {
  return text
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'I')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * The words inside code names, for the APIs a developer builds an element with: "ModalBottomSheet" → "Modal Bottom
 * Sheet", "UISwitch" → "UI Switch". Only for those, since it would split "iOS" or "iPhone" anywhere else.
 */
export function splitIdentifiers(text: string) {
  return text.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
}

/**
 * The code names in an API's description, folded: words with a capital inside ("ModalBottomSheet", "isPresented"),
 * also after a dot (".presentationDetents"), and HTML elements with a dash ("<md-ripple>"). Plain words around them
 * ("Custom view") aren't, and neither is a code name that's one plain word (".sheet", "<button>"): the field already
 * has it as a word, and taking it for a whole name would answer a search for "button" with anything built on a
 * <button>.
 */
export function identifierNames(text: string) {
  const names = text.match(/\.[A-Za-z]\w*|<[a-z][\w-]*|[A-Za-z]\w*[A-Z]\w*/g) ?? [];
  return names
    .map((name) => name.replace(/^[.<]/, ''))
    .filter((name) => /.[A-Z]|[-_]/.test(name))
    .map((name) => fold(name).replace(/ /g, ''))
    .filter(Boolean);
}

/**
 * A word with its plural and "-ing" endings trimmed, and a final "e" or "y" made alike, so the forms of a word meet:
 * "stories" and "story" both become "stori", "swiping" and "swipe" both "swip". The result is only compared, never
 * shown, so it needn't be a real word; it only has to come out the same for the library's words and the search's.
 */
export function stem(word: string) {
  if (word.length <= 3 || /^\d+$/.test(word)) return word;
  let result = word;
  if (result.endsWith('ies') && result.length > 4) result = result.slice(0, -2);
  else if (/(ch|sh|x|z|ss)es$/.test(result)) result = result.slice(0, -2);
  else if (result.endsWith('s') && !result.endsWith('ss')) result = result.slice(0, -1);
  if (result.endsWith('ing') && result.length >= 7) result = result.slice(0, -3);
  if (result.endsWith('y') && result.length > 3) result = `${result.slice(0, -1)}i`;
  else if (result.endsWith('e') && result.length > 4) result = result.slice(0, -1);
  return result;
}

/** Words that say nothing about which element someone means: "the thing that slides up" is about "slides up". */
const STOP_WORDS = new Set(
  (
    'a an the of to for in on at by with and or but that this these those it its is are was be as from into ' +
    'when what how which where who whom my your you i me we our us can do does should would will ' +
    'thing things stuff called named ui ux element elements component components widget widgets'
  ).split(' '),
);

export function isStopWord(word: string) {
  return STOP_WORDS.has(word);
}

/**
 * Words that say where someone saw an element rather than which one it is: "iOS bottom sheet" means the bottom
 * sheet. They help when they match, and don't count against a result when they don't.
 */
const CONTEXT_WORDS = new Set(
  (
    'ios iphone ipad apple android google material web website browser desktop mobile phone app apps site ' +
    'swiftui uikit compose'
  ).split(' '),
);

export function isContextWord(word: string) {
  return CONTEXT_WORDS.has(word);
}

/**
 * How many single-letter edits (insert, delete, replace, or swap two neighbors) turn one word into the other, or
 * `max + 1` as soon as it's clear there are more than `max`: a search only cares about close words.
 */
export function editDistance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  if (a === b) return 0;
  // Three rows of the classic table are enough: the current one, the one before, and the one before that (swaps)
  let before = new Array<number>(b.length + 1);
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  let current = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    current[0] = i;
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, before[j - 2] + 1);
      current[j] = value;
      rowMin = Math.min(rowMin, value);
    }
    if (rowMin > max) return max + 1;
    [before, previous, current] = [previous, current, before];
  }
  return Math.min(previous[b.length], max + 1);
}
