// @vitest-environment happy-dom
// Runs index.html's inline theme script against a document's head, so this test needs a DOM.
import { describe, expect, it } from 'vitest';
import indexHtml from '../index.html?raw';
import { THEME_COLOR } from './theme';

/** The script in index.html's head that applies the saved theme before the first paint. */
const themeScript = /<script>([\s\S]*?)<\/script>/.exec(indexHtml)?.[1] ?? '';
if (!themeScript.includes('pw-theme')) throw new Error("index.html's theme script wasn't found");

/** Loads index.html's head into the document and runs the theme script, as a browser does before the first paint. */
function loadPage(savedTheme?: string) {
  localStorage.clear();
  if (savedTheme !== undefined) localStorage.setItem('pw-theme', savedTheme);
  delete document.documentElement.dataset.theme;
  document.head.innerHTML = /<head>([\s\S]*?)<\/head>/.exec(indexHtml)?.[1] ?? '';
  new Function(themeScript)();
  return {
    theme: document.documentElement.dataset.theme,
    colors: [...document.querySelectorAll('meta[name="theme-color"]')].map((meta) => [
      meta.getAttribute('media'),
      meta.getAttribute('content'),
    ]),
  };
}

describe("index.html's theme script", () => {
  it('starts with the toolbar colors of the system theme, as theme.ts has them', () => {
    expect(loadPage().colors).toEqual([
      ['(prefers-color-scheme: light)', THEME_COLOR.light],
      ['(prefers-color-scheme: dark)', THEME_COLOR.dark],
    ]);
  });

  it.each(['light', 'dark'] as const)('applies a saved %s theme to the page and to the toolbar', (theme) => {
    const page = loadPage(theme);
    expect(page.theme).toBe(theme);
    // Both metas, whichever one the system setting picks, carry the chosen theme's color, as the toggle sets them
    expect(page.colors.map(([, color]) => color)).toEqual([THEME_COLOR[theme], THEME_COLOR[theme]]);
  });

  it('leaves the page to the system setting with nothing saved, or a value it does not know', () => {
    for (const saved of [undefined, 'sepia']) {
      const page = loadPage(saved);
      expect(page.theme, String(saved)).toBeUndefined();
      expect(page.colors.map(([, color]) => color)).toEqual([THEME_COLOR.light, THEME_COLOR.dark]);
    }
  });
});
