import type { UiElementSpec } from '../../../catalog';

/**
 * Parts of the Search bar element, in the order they appear. `value` fields are the actual values from SearchBar.
 */
export const searchBarSpecs: UiElementSpec[] = [
  {
    id: 'search-bar',
    name: 'Search bar',
    htmlTag: '<form role="search"> with <input type="search">',
    variant: 'Store header · focused, with suggestions',
    summary:
      'The field at the top of a site or app that searches everything in it. It suggests searches while you type, and Enter or a suggestion opens a page of results.',
    aliases: [
      'search',
      'search box',
      'search input',
      'site search',
      'autocomplete search',
      'search with suggestions',
      'the box at the top',
      'magnifying glass field',
    ],
    concepts: [
      {
        kind: 'appearance',
        term: 'One bar',
        value: 'height: 40px · border-radius: 8px',
        plain:
          'The department menu, the field and the search button are joined into one rounded bar across the header, so it reads as the way into the whole store.',
      },
      {
        kind: 'appearance',
        term: 'Focus ring',
        value: 'box-shadow: 0 0 0 3px #3dd6a0',
        plain: 'A mint ring in the store’s own color shows the bar has the keyboard; the suggestions hang from it.',
      },
      {
        kind: 'behavior',
        term: 'Opens results',
        plain:
          'Unlike a dropdown in a form, it doesn’t fill in a value: Enter, the button or a suggestion runs the search and opens the results.',
      },
      {
        kind: 'behavior',
        term: 'Arrow keys',
        value: '↓ ↑ to move · Enter to search · Esc to close',
        plain:
          'The arrows move down the suggestions and put each one in the field in turn; Esc brings back what you typed.',
      },
    ],
    platforms: {
      ios: { name: 'Search field', api: 'SwiftUI .searchable(text:) with .searchSuggestions, or UIKit UISearchController' },
      android: { name: 'Search bar', api: 'Jetpack Compose Material 3 SearchBar or DockedSearchBar' },
      web: { name: 'Search input', api: 'HTML <input type="search"> in a <search> or <form role="search">' },
    },
    useInstead: [
      {
        element: 'combobox',
        when: 'To pick one value for a form field, like a country, from a list that narrows as you type.',
      },
      {
        element: 'command-palette',
        when: 'To run an action or jump to a page from the keyboard, rather than look for content.',
      },
      {
        element: 'expanding-search',
        when: 'When the header has no room for a field: a search icon grows into one and shrinks back.',
      },
    ],
  },
  {
    id: 'search-bar-scope',
    name: 'Department menu',
    htmlTag: '<select>',
    variant: 'All · then Audio',
    summary:
      'A small menu at the start of the bar that limits the search to one department. A suggestion with a department sets it too.',
    aliases: ['scope menu', 'search category dropdown', 'all departments'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Background',
        value: { light: '#e8e8e8', dark: '#3a3641' },
        plain: 'A gray end on the white field, with a small triangle that says it opens a list.',
      },
      {
        kind: 'behavior',
        term: 'Shows the scope',
        plain:
          'Searching “headphones in Audio” changes it from All to Audio, so the results page shows where it looked.',
      },
    ],
  },
  {
    id: 'search-bar-button',
    name: 'Search button',
    htmlTag: '<button type="submit">',
    variant: 'Magnifier · mint',
    summary: 'Runs the search with what’s in the field; Enter does the same.',
    aliases: ['submit search', 'magnifier button', 'search icon'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Color',
        value: 'background: #3dd6a0 · icon #10201a',
        plain: 'The one mint block in the plum header, so the eye finds it at once.',
      },
      {
        kind: 'appearance',
        term: 'Size',
        value: '44 × 40px',
        plain: 'A square end on the bar, big enough to tap.',
      },
    ],
  },
  {
    id: 'search-bar-suggestions',
    name: 'Suggestions',
    htmlTag: '<ul role="listbox">',
    variant: 'Dropdown · as wide as the bar',
    summary:
      'The list that drops down under the bar when it has focus: recent searches first, then searches that start with what you’ve typed.',
    aliases: ['autocomplete dropdown', 'search suggestions', 'autosuggest', 'typeahead list'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Rows',
        value: 'height: 36px · 17px icon',
        plain: 'Short rows with a clock or a magnifier in front, so many fit above the keyboard.',
      },
      {
        kind: 'appearance',
        term: 'Shadow',
        value: '0 8px 24px rgb(0 0 0 / 0.25)',
        plain: 'A soft shadow lifts the list off the page under it.',
      },
      {
        kind: 'behavior',
        term: 'Changes with each key',
        value: '"h" → hoodie, humidifier · "hea" → headphones, heated blanket',
        plain: 'Every letter asks for a new list, so it narrows to what you mean as you type.',
      },
    ],
  },
  {
    id: 'search-bar-recent',
    name: 'Recent search',
    htmlTag: '<li role="option">',
    variant: 'Clock icon',
    summary: 'A search you ran before, with a clock in front. Before you type, the list shows only these.',
    aliases: ['search history', 'history item', 'past search'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Clock icon',
        plain: 'Tells a search you made from the ones the store suggests, which have a magnifier.',
      },
      {
        kind: 'behavior',
        term: 'Kept on top',
        plain: 'A recent search that still matches what you type stays first, so searching it again takes a key or two.',
      },
    ],
  },
  {
    id: 'search-bar-highlight',
    name: 'Highlighted suggestion',
    htmlTag: '<li role="option" aria-selected="true">',
    variant: 'Gray row',
    summary: 'The row the arrow keys are on. Its words fill the field, and Enter searches them.',
    aliases: ['active suggestion', 'selected row', 'keyboard highlight'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Background',
        value: { light: '#eef0f0', dark: '#36323d' },
        plain: 'A light gray band across the whole row, like a hover.',
      },
      {
        kind: 'behavior',
        term: 'aria-activedescendant',
        plain: 'The keyboard stays in the field, which points at the highlighted row, so screen readers read it out.',
      },
    ],
  },
  {
    id: 'search-bar-category',
    name: 'Department suggestion',
    htmlTag: '<li role="option">',
    variant: 'headphones in Audio',
    summary: 'A suggestion that searches within one department, named after the words.',
    aliases: ['scoped suggestion', 'category suggestion', 'search in department'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Department name',
        value: { light: '#6b2f93', dark: '#c9a4ec' },
        plain: '“in Audio” is in the store’s plum, set apart from the words you’d search.',
      },
      {
        kind: 'behavior',
        term: 'Narrows the search',
        plain: 'Picking it skips results from other departments, like headphone stands from Home.',
      },
    ],
  },
  {
    id: 'search-bar-completion',
    name: 'Completion',
    htmlTag: '<li role="option">',
    variant: 'Typed part plain, the rest bold',
    summary: 'A popular search that starts with what you’ve typed: your letters in plain type, the rest in bold.',
    aliases: ['query completion', 'search prediction', 'suggested search'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Bold for the new part',
        value: 'typed: font-weight 400 · rest: 700',
        plain: 'The bold ending is what each suggestion adds, so you can scan the list by its endings.',
      },
      {
        kind: 'behavior',
        term: 'Most searched first',
        plain: 'Completions are ordered by how often people search them, under any recent searches.',
      },
    ],
  },
  {
    id: 'search-bar-scrim',
    name: 'Dimmed page',
    htmlTag: '<div>',
    variant: 'Under the header',
    summary: 'The page darkens while the bar has focus, so the suggestions stand out. A tap on it closes them.',
    aliases: ['backdrop', 'overlay', 'scrim'],
    concepts: [
      {
        kind: 'appearance',
        term: 'Color',
        value: 'rgb(0 0 0 / 0.45)',
        plain: 'A dark veil over everything below the header; the header and the bar stay bright.',
      },
      {
        kind: 'behavior',
        term: 'Closes on tap',
        plain: 'Tapping the page closes the suggestions and leaves what you typed in the field.',
      },
    ],
  },
];
