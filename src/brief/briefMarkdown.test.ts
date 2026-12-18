import { lazy } from 'react';
import { describe, expect, it } from 'vitest';
import type { UiElementSpec } from '../catalog';
import type { LibraryExample } from '../library';
import { briefToMarkdown } from './briefMarkdown';
import type { ResolvedItem } from './briefStore';

const example: LibraryExample = {
  id: 'acme',
  platform: 'web',
  name: 'Acme',
  kind: 'Marketing site',
  category: 'Marketing',
  inspiredBy: ['Linear'],
  description: 'A SaaS landing page.',
  url: 'acme.app',
  Component: lazy(async () => ({ default: () => null })),
  specs: [],
};

function resolved(spec: UiElementSpec, note = ''): ResolvedItem {
  const item = { platform: example.platform, exampleId: example.id, specId: spec.id, note };
  return { key: `web/acme/${spec.id}`, item, example, spec };
}

const navbar: UiElementSpec = {
  id: 'navbar',
  name: 'Navbar',
  htmlTag: '<nav>',
  variant: 'Sticky · Glassmorphism',
  summary: 'The bar across the top of every page.',
  aliases: ['top bar', 'menu'],
  concepts: [
    { kind: 'appearance', term: 'backdrop-filter', value: 'blur(16px)', plain: 'Blurs whatever scrolls under it.' },
    {
      kind: 'appearance',
      term: 'Translucent background',
      value: { light: 'rgb(255 255 255 / 0.7)', dark: 'rgb(20 20 20 / 0.7)' },
      plain: 'A see-through fill, so the page shows through.',
    },
    { kind: 'behavior', term: 'position: sticky', value: 'top: 0', plain: 'Stays put while the page scrolls.' },
    { kind: 'behavior', term: 'Hides on scroll down', plain: 'Slides away to give the content room.' },
  ],
};

const logo: UiElementSpec = {
  id: 'logo',
  name: 'Logo',
  summary: 'The brand mark in the corner.',
  aliases: [],
  concepts: [
    { kind: 'appearance', term: 'Wordmark', value: { light: '#171717', dark: '#171717' }, plain: 'The name.' },
  ],
};

describe('briefToMarkdown', () => {
  it('writes the goal, each element with its terms and values, and acceptance criteria', () => {
    const markdown = briefToMarkdown('  A landing page for a planning tool  ', [
      resolved(navbar, ' Use our own logo\n  on the left '),
    ]);

    // The start and the end, exactly; the fixed instructions sit between them
    const head = '# UI brief\n\n## Goal\n\nA landing page for a planning tool\n\n## Elements\n\n';
    const tail = [
      '### 1. Navbar (`<nav>`)',
      '',
      'Variant: Sticky · Glassmorphism',
      '',
      'The bar across the top of every page.',
      '',
      'Also called: “top bar”, “menu”',
      '',
      'Look:',
      '',
      '- **backdrop-filter** (`blur(16px)`): Blurs whatever scrolls under it.',
      '- **Translucent background** (`rgb(255 255 255 / 0.7)` in light mode, `rgb(20 20 20 / 0.7)` in dark mode): ' +
        'A see-through fill, so the page shows through.',
      '',
      'Behavior:',
      '',
      '- **position: sticky** (`top: 0`): Stays put while the page scrolls.',
      '- **Hides on scroll down**: Slides away to give the content room.',
      '',
      '**Note:** Use our own logo on the left',
      '',
      '## Acceptance criteria',
      '',
      '- [ ] Navbar · **position: sticky** (`top: 0`): Stays put while the page scrolls.',
      '- [ ] Navbar · **Hides on scroll down**: Slides away to give the content room.',
      '- [ ] Navbar: Use our own logo on the left',
      '- [ ] Light and dark mode each use the colors given for them above.',
      '',
    ].join('\n');

    expect(markdown.slice(0, head.length)).toBe(head);
    expect(markdown.slice(-tail.length)).toBe(tail);
  });

  it('numbers the elements in order and leaves out what a brief does not have', () => {
    const markdown = briefToMarkdown('   ', [resolved(logo), resolved(navbar)]);

    expect(markdown).not.toContain('## Goal');
    expect(markdown).toContain(
      '### 1. Logo\n\nThe brand mark in the corner.\n\nLook:\n\n- **Wordmark** (`#171717`): The name.\n',
    );
    expect(markdown).toContain('### 2. Navbar (`<nav>`)');
    expect(markdown).not.toContain('**Note:**');
  });

  it('has no acceptance criteria when no element behaves and there are no notes', () => {
    const markdown = briefToMarkdown('A logo', [resolved(logo)]);

    expect(markdown).not.toContain('## Acceptance criteria');
    expect(markdown).not.toContain('Light and dark mode');
  });

  it("lists each platform's name for an element and what to build it with, iOS first", () => {
    const sheet: UiElementSpec = {
      id: 'sheet',
      name: 'Bottom sheet',
      summary: 'A panel that slides up from the bottom.',
      aliases: [],
      concepts: [],
      // In another order than the brief's, as a spec may write them
      platforms: {
        web: { name: 'Drawer', api: 'shadcn/ui Drawer' },
        ios: { name: 'Sheet', api: 'SwiftUI .sheet(isPresented:)' },
      },
    };

    expect(briefToMarkdown('', [resolved(sheet)])).toContain(
      'By platform (its name there, and what to build it with):\n\n' +
        '- iOS: Sheet — SwiftUI .sheet(isPresented:)\n- Web: Drawer — shadcn/ui Drawer\n',
    );
    expect(briefToMarkdown('', [resolved(logo)])).not.toContain('By platform');
  });

  describe('motion', () => {
    const morph: UiElementSpec = {
      id: 'icon-morph',
      name: 'Icon morph',
      summary: 'One icon turns into another.',
      aliases: [],
      concepts: [],
    };
    const motionExample: LibraryExample = { ...example, id: 'icon-morph', platform: 'elements', category: 'Motion' };
    const moving: ResolvedItem = { ...resolved(morph), example: motionExample };

    it('gives a brief with an element about motion one motion language, in each platform\'s terms', () => {
      const markdown = briefToMarkdown('', [resolved(logo), moving]);

      expect(markdown.indexOf('## Motion')).toBeGreaterThan(-1);
      expect(markdown.indexOf('## Motion')).toBeLessThan(markdown.indexOf('## Elements'));
      expect(markdown).toContain('Motion language: **Snappy**.');
      expect(markdown).toContain(
        '- **Spring**, for anything that moves or changes size: SwiftUI `.snappy` (duration 0.5 s, bounce 0.15); ' +
          'Jetpack Compose `spring(dampingRatio = 0.85f, stiffness = 158f)`; CSS `697ms linear(0, ',
      );
      expect(markdown).toContain('`cubic-bezier(0.05, 0.7, 0.1, 1)`, in Compose `CubicBezierEasing(0.05f, 0.7f, 0.1f, 1f)`');
      expect(markdown).toContain('- **Stagger**: when a list appears, its items on screen arrive 30 ms apart.');
      expect(markdown).toContain('- **Reduce Motion**: with the setting on, nothing slides, zooms or bounces.');
      expect(markdown).toContain('- [ ] Everything that moves uses the Snappy spring and durations above');
    });

    it('writes the motion language the brief asks for', () => {
      const calm = briefToMarkdown('', [moving], 'calm');
      expect(calm).toContain('Motion language: **Calm**.');
      expect(calm).toContain('SwiftUI `.smooth` (duration 0.5 s, bounce 0)');
      expect(calm).toContain('Jetpack Compose `spring(dampingRatio = 1f, stiffness = 158f)`');

      const playful = briefToMarkdown('', [moving], 'playful');
      expect(playful).toContain('SwiftUI `.bouncy` (duration 0.5 s, bounce 0.3)');
      expect(playful).toContain('Jetpack Compose `spring(dampingRatio = 0.7f, stiffness = 158f)`');
      expect(playful).toContain('arrive 50 ms apart');
    });

    it('gives one to an element about motion from another family', () => {
      const flying: ResolvedItem = { ...moving, example: { ...motionExample, category: 'Commerce', motion: true } };

      expect(briefToMarkdown('', [flying])).toContain('## Motion');
    });

    it('leaves motion out of a brief without an element about it', () => {
      const markdown = briefToMarkdown('', [resolved(logo), resolved(navbar)], 'playful');

      expect(markdown).not.toContain('## Motion');
      expect(markdown).not.toContain('Everything that moves');
    });
  });
});
