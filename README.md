# Project Wingman

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/hero-dark.png">
  <img alt="Project Wingman landing page: the headline “Every PM needs a wingman.” above lines converging on a horizon, with a shooting star's lights coming in from the left" src="docs/screenshots/hero-light.png">
</picture>

**The PM's best friend for design.** Project Wingman teaches product managers and founders the real names behind
interface elements, and turns the ones you pick into a design brief that AI coding tools such as Claude Code and Cursor
understand. Next, it will write that brief from everyday descriptions like “the top menu with the blurry background”.

## A look inside

Right under the hero, the examples open on their With Wingman tab: a gallery of fifteen elements from apps people use
every day, each working the way it does there (the Dynamic Island, a command palette, live cursors, marker clusters, a
toast stack and more). Every part of each one can be inspected:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/gallery-dark.png">
  <img alt="The landing page's element gallery: fifteen live elements in a bento grid, each with its name under it: Dynamic Island, command palette, wheel picker, activity rings, bottom sheet, calendar heatmap, one-time code field, slide to confirm, swipe actions, marker clusters, live cursors, mention menu, toast stack, drag and drop and skeleton screen" src="docs/screenshots/gallery-light.png">
</picture>

The other tab, Without Wingman, has two sites and three phones as before/afters: drag the line to compare the AI slop a
vague prompt produces with the same product built from a Wingman brief. Hover anything on either side to learn what it's
called. Click to pin the full explanation: how it looks, how it behaves, and the exact CSS behind it. The examples
switch to dark mode with the page (products that are dark by design stay dark), and the balloons show the values for the
theme you're in.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/phones-dark.png">
  <img alt="The Wave, Muse and Stride phone examples in one row, each split down the middle between the AI slop version and the Wingman version, with a balloon describing Muse's Liquid Glass navbar" src="docs/screenshots/phones-light.png">
</picture>

### The library

Behind sign-in, the library holds more than thirty apps, sites and watch apps, each modeled on a product people use
every day: the same layout and component shapes, with its own name, colors, copy and real photos. An Elements tab adds
single elements: the gallery's fifteen and a hundred and twenty-seven more, from forms, overlays, navigation, media,
commerce, charts, travel, social apps, micro-interactions, motion and Liquid Glass. Every element can be inspected the
same way and added to a brief. Here Lanes, a board in the style of Jira, explains its WIP limit:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/inspect-dark.png">
  <img alt="Lanes, a kanban board in the style of Jira, with the In progress column over its limit and the WIP limit's explanation pinned: what it is, what people call it and the CSS behind it" src="docs/screenshots/inspect-light.png">
</picture>

Apps for the phone and the watch:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/library-apps-dark.png">
  <img alt="Eight library examples: Loop (a photo feed like Instagram), Flick (short videos like TikTok), Nest (stays like Airbnb), Vault (banking like Revolut), Kindred (dating like Tinder), Tempo (music like Spotify), Remedy (doctor booking like Zocdoc) and Pace (a workout on Apple Watch)" src="docs/screenshots/library-apps-light.png">
</picture>

And websites:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/library-sites-dark.png">
  <img alt="Six library sites: Stream (streaming like Netflix), Shelf (a store like Amazon), Glyph (a code editor like VS Code), Conduit (automations like Zapier), Cadence (a calendar like Notion Calendar) and Lanes (a board like Jira)" src="docs/screenshots/library-sites-light.png">
</picture>

And the watch's own elements: a face with its complications, the Smart Stack, activity rings, a notification and Now
Playing:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/library-watch-dark.png">
  <img alt="Six Apple Watch examples: Almanac (an analog face with complications, like Infograph), Glance (the Smart Stack of widgets), Kinetic (activity rings), Nudge (a notification's Long Look with its actions), Encore (Now Playing) and Pace (a running workout)" src="docs/screenshots/library-watch-light.png">
</picture>

And single elements: the Elements tab holds a hundred and forty-two, filtered by family (commerce, data, feedback,
forms, glass, iOS, media, micro-interactions, motion, navigation, overlays, productivity, social, travel), each live in
the gallery's bento grid and with its own page listing its parts:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/library-elements-dark.png">
  <img alt="The library's Elements tab: the Mobile, Web, Watch and Elements tabs, family chips and a bento grid of live elements: activity rings, a bottom sheet, breadcrumbs with their overflow menu open, a bubble chart, a calendar heatmap, a candlestick chart, a character counter and a context menu with its submenu" src="docs/screenshots/library-elements-light.png">
</picture>

## Current status: landing page, sign-in, the library and the brief

An English landing page with a sticky header (with a theme toggle), a hero, the examples in two tabs, feature cards, a
support section and a footer. The examples open on With Wingman: a gallery of fifteen elements people meet in apps every
day but rarely know the names of (the Dynamic Island, a command palette, live cursors, marker clusters, a toast stack
and more), each live in a tile of a bento grid with its name under it and every part of it inspectable. Without Wingman
has five projects (a marketing site, an analytics dashboard and three mobile apps), each a before/after comparison with
a line to drag: on the left, the AI slop a vague prompt produces; on the right, the same product built from a Wingman
brief. On both sides nearly every element shows its name on hover, a summary after a two-second pause and the full
explanation on click; on the slop side, the explanation says what makes it read as AI slop. The Wingman versions move
like real products (charts draw in, payments arrive, the chat answer streams, the product photos slide) and hold still
while you inspect them.

Wingman is free: an account opens the library and the brief builder. People who find it useful can sponsor it on
GitHub (`SPONSOR_HREF` in `src/landing/links.ts`; GitHub Sponsors has to be set up on that account).

Sign-in (`/sign-in`) and sign-up (`/sign-up`) pages lead to the library (`/app/mobile`, `/app/web`, `/app/watch`,
`/app/elements`): mobile apps, websites and Apple Watch apps in three tabs, each a fictional product built from the
patterns of well-known ones (“inspired by” Spotify, Airbnb, Stripe, Notion, Figma, VS Code and others), and a fourth tab
of single elements in the gallery's bento grid, filtered by family (forms, overlays, navigation, feedback, data, media,
commerce, micro-interactions, iOS, productivity, social, travel). Phones, watches and elements can be inspected right in
the grid; every example also has its own page (`/app/<platform>/<id>`) with all of its elements written out. The search
(`src/search/`) covers all four tabs at once and runs in the browser, so it costs nothing: it finds words from their
first letters, forgives typos (“botom shet” searches for “bottom sheet”) and knows the names people use instead (“popup”
is a modal), what each platform calls an element (iOS's “Sheet”) and the code names developers build it with
(“ModalBottomSheet”). Above the results it shows the best match: its name, said in a sentence when the search used
another word, what each platform calls it, the elements that suit some situations better and where else it appears; each
tab counts its matches, and the search stays in the address (`/app/elements?q=popup`). There's no auth backend yet:
email and password sign-in only works with the development account below, and Google sign-in and sign-ups show a “not
connected yet” message. A library link opened while signed out leads to sign-in and back to that page afterwards
(`/sign-in?next=/app/web/ledger`).

Any other address shows a not-found page, and an example id the library doesn't have says so inside the workspace. A
page or a demo that fails to load says what happened and offers Reload rather than leaving the page blank; after a
deploy, the page first reloads itself once to pick up the new files.

Any element in the library can go into a brief: choose **Add to brief** in its pinned explanation or in the example's
element list. The brief page (`/app/brief`) adds what you're building and a note per element, and turns it all into
Markdown to copy or download: each element's look and behavior with the terms and values to use, followed by acceptance
criteria. A brief with an element about motion also asks how it should move (Calm, Snappy or Playful) and gives every
element the same motion language: the spring in SwiftUI, Jetpack Compose and CSS terms, durations, the stagger and what
Reduce Motion changes. The brief is put together from the element descriptions (no LLM yet) and kept in the browser.

Out of scope for now (later phases): a real auth backend (sign-ups open once it exists) and a real LLM integration
(writing the brief from a plain description).

## Before going live

- [ ] **Remove the dev sign-in account.** Delete `src/auth/devAccount.ts` and `src/auth/DevAccountNote.tsx`, and
      their uses in `session.ts`, `SignInPage.tsx`, `Workspace.tsx` and the end-to-end tests' sign-in
      (`e2e/checks.ts`, `e2e/navigation.spec.ts`; search for `TODO(before launch)`). It only works in development
      builds, but it must not ship.
- [ ] Connect a real auth provider for email and password, Google sign-in and sign-ups (`src/auth/session.ts`).
- [ ] Configure the host to serve `index.html` for any path that isn't a file: the app routes (`/sign-in`, `/sign-up`,
      `/app`) and every other address, which gets the app's not-found page (marked `noindex`).

## Getting started

Requires Node.js 20.19+ or 22.12+

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server, at http://localhost:5173 by default |
| `npm run build` | Type check + production build (`dist/`) |
| `npm run preview` | Serves the production build locally |
| `npm run typecheck` | TypeScript check only |

To try the signed-in area while developing, sign in with the dev account `fatih123` / `fatih123` (the sign-in page
has a “Fill in” shortcut). It only works with `npm run dev` and must be removed before launch.

### Checks

| Command | What it does |
| --- | --- |
| `npm run check` | Type check, lint, unit tests and the production build, in that order |
| `npm run lint` | ESLint with typescript-eslint and the React Hooks rules |
| `npm test` | Unit tests (Vitest), in a couple of seconds |
| `npm run test:e2e` | End-to-end tests (Playwright on Chromium), in under a minute |

- **Unit tests** sit next to the code (`*.test.ts`): the library registry, every element description (complete, with
  unique ids, and every landing page description in use), the photo credits (each file in a `photos/` folder listed in
  its `CREDITS.md` with its Unsplash link and license), the brief (the saved items it keeps, moves and removes, a
  change the browser won't save, the Markdown it writes with and without a motion language), the motion values (the
  spring math, and that the CSS spring is the one in the code), the saved session (anything that isn't a user signs nobody
  in), the `next` address after sign-in, the sign-in and sign-up forms' errors (each field described by its error,
  focus on the first wrong one, the form's message in a live region), an example's keyboard use (Tab through its
  pinned balloon and back, its role for screen readers), the error boundary and the reload after a deploy, and
  `index.html`'s theme script.
- **End-to-end tests** (`e2e/`) open the landing page, the library's tabs and every example's page at 1440 and 390 px:
  no console errors, nothing focusable or scrollable inside a demo, no sideways scrolling, every `data-inspect` id
  described and every description shown. On the landing page they also move the comparison lines with the keyboard,
  keep each AI slop site within its Wingman site's height, and hover an element through name tag, balloon, pin and
  Esc. On the brief page they check where focus goes when an element is removed or the brief is cleared, that each
  note is named after its element, that a saved element no longer in the library is reported, skipped when reordering
  and removed on request, that the goal and notes stop at their limits, and that a change the browser won't save shows
  a message until one is saved. In the library they search a category that has no match, then every category, and
  search with another name and with a typo for the best match. On a
  touch-only phone (Playwright's mobile emulation) the ways to explore list only the touch instructions, and a pinned
  explanation says to tap outside to close it. Others Tab through a pinned balloon in a library grid, the gallery and
  an example's page, send the sign-in and sign-up forms with errors in them, fail the workspace's and a demo's
  downloads, follow a library link through sign-in, open addresses that don't exist, check where focus goes on moving
  to another page and the toolbar color a saved theme gets on load. They build the app in development mode into
  `dist-e2e` and serve it on port 5199, or use the server running there; install the browser once with
  `npx playwright install chromium`.

CI (`.github/workflows/ci.yml`) runs them all on every pull request and push to `main`, and keeps the Playwright report
when the end-to-end tests fail. It runs on macOS, where the examples' system fonts are the ones they're designed with;
on Linux they fall back to wider fonts, which changes what the end-to-end tests measure. The checks need Node.js
22.13+. Rules turned down for an intentional pattern are in `eslint.config.js`, each with its reason.
typescript-eslint still needs TypeScript 6's API, so `typescript` is TypeScript 6 and `tsc` is TypeScript 7
(`@typescript/native`), as the TypeScript 7.0 release notes suggest. The scripts call TypeScript 7 by its path, since
both packages offer a `tsc` command and npm may link either one.

## Stack

Vite + React 19 + TypeScript, styled with CSS Modules and CSS custom properties (`src/styles/tokens.css`).
No UI library or Tailwind: the CSS values used in the examples are exactly the ones the balloons explain.
Fonts (Roboto and Roboto Mono, the same as LayerZero) are self-hosted via Fontsource. The theme follows the system
setting (light or dark) and can be switched from the header. All visual decisions are in [DESIGN.md](DESIGN.md).

## Project structure

```
src/
  landing/     Landing page sections: header, theme toggle, hero, the examples (Examples.tsx: the With Wingman tab's
               gallery, Gallery.tsx, and the Without Wingman tab's comparisons, Comparisons.tsx), feature cards,
               support, footer
  auth/        Sign-in and sign-up pages, the session store (no backend yet), the `next` page after sign-in and the
               dev account
  workspace/   The signed-in area: the library's tabs, search and grids, and each example's page with its glossary
  search/      The library's search: word matching (text.ts), the engine (engine.ts) and what it reads from the library
  errors/      Error boundaries, the reload after a deploy (loadErrors.ts), and the error and not-found pages
  brief/       The brief: its store (in localStorage), the Markdown writer, the Add to brief button (and the check that
               flies to the header, flyToBrief.ts) and the brief page
  motion/      Wingman's motion values for code: the spring math (spring.ts), iOS's and Material's own values
               (tokens.ts) and the brief's motion languages (tones.ts); the CSS ones are in styles/tokens.css
  library/     The library: types, the registry, and one folder per example (mobile/<id>, web/<id>, watch/<id>,
               elements/<id>; elements share their photos in elements/photos/)
  demos/       The landing page's five examples: AcmeSite, OrbitDashboard, WaveApp, MuseApp, StrideApp (+ StatusBar),
               their motion (motion.ts: entrances, live parts that hold while inspected), and in slop/ the AI slop
               version each one is compared with
  catalog/     Element descriptions (English, typed data) for those five, plus elements every phone shares
  inspector/   The “inspect element” layer: InspectSurface, explainer balloon, positioning
  showcase/    Frames and the interaction guide: the browser frame as a scroll scene (useScrollScene), a scalable phone,
               the watch, and the elements' bento grid (TileGrid.module.css)
  brand/       Logo and the hero's animated line art (with the shooting star)
  styles/      Design tokens (light-dark) and global styles
  router.tsx   A tiny client-side router: current path, links, redirects, page titles, focus on moving to a page, and
               the transition between pages (View Transitions)
  theme.ts     Light/dark theme: read, set, subscribe to changes
e2e/           End-to-end checks (Playwright); unit tests sit next to the code as *.test.ts
docs/
  screenshots/ Images used in this README
```

## Adding a library example

Create a folder; the library picks it up on its own (`import.meta.glob` in `src/library/index.ts`):

```
src/library/<mobile|web|watch|elements>/<id>/
  <Name>.tsx         the demo (a named export)
  <Name>.module.css  its styles
  specs.ts           a UiElementSpec for every data-inspect id the demo uses
  index.ts           export const <id>: LibraryExample = { id, platform, name, kind, category, inspiredBy, …,
                       Component: lazyDemo(() => import('./<Name>'), '<Name>'), specs }
```

- **The demo loads when it's shown:** `index.ts` holds what the grid, search, the brief and the glossary read (names,
  categories, specs) and reaches the demo only through `lazyDemo`, so a page loads just the demos it shows (a tab its
  own, an example's page one). Render a demo with `ExampleDemo`, which holds its place while it loads and shows a note
  with Reload there if it fails.

- **The demo is a picture:** no real links, buttons or inputs (`<a>` without `href`, `<span>`), since it sits inside
  one focusable region. Colors are `light-dark()` pairs so it follows the theme. Anything that moves holds still while
  it's inspected and under reduced motion (`useDemoMotion()` in `src/demos/motion.ts`).
- **Mobile** fills a 280 × 600 phone screen and starts with the shared `<StatusBar />`; reuse the `statusBar` and
  `homeIndicator` specs from `src/catalog`. **Watch** fills a 208 × 248 Apple Watch screen (46 mm). **Web** sets
  `container-type: inline-size` and works from about 340 px to 1150 px wide; it can be taller than the window.
  **Elements** set `size` (see below) and fill their tile with `container-type: size`.
- **Names are fictional;** real products go in `inspiredBy`.
- **Same design type, our own identity:** follow one familiar product's real screen closely (layout, type scale, color
  scheme, component shapes) so people recognize it, with our own name, logo, accent hue, copy and data. No real logos,
  mascots or brand marks.
- **Real photos:** anything that stands for a photo (avatars, video frames, food, places) is a free-license Unsplash
  photo, stored in the example's `photos/` folder and listed in its `CREDITS.md`. Elements share
  `src/library/elements/photos/`, where a portrait's file name is the person's first name everywhere it appears.

### Adding an element

An element is a library example with `platform: 'elements'`, its family as the `category` (Commerce, Data, Feedback,
Forms, Glass, iOS, Media, Micro-interactions, Motion, Navigation, Overlays, Productivity, Social, Travel) and a `size`
that says how much of the bento grid its tile takes. The grid is the same on the landing page and in the library, so a
tile must look right across these picture sizes (CSS px); its own page shows it at the desktop size, or full width on a
phone:

| `size` | Width | Height | Desktop (4 columns) | Tablet (2 columns) | Phone (1 column) |
| --- | --- | --- | --- | --- | --- |
| `small` | 230–606 | 214 | 230–274 | 286–478 | 328–606 |
| `wide` | 328–973 | 214 | 476–564 | 592–973 | 328–606 |
| `tall` | 230–606 | 374–494 | 230–274 × 494 | 286–478 × 494 | 328–606 × 374 |
| `big` | 328–973 | 374–494 | 476–564 × 494 | 592–973 × 494 | 328–606 × 374 |

To show one on the landing page too, add it to `src/landing/gallery/tiles.ts` and check that the four-column grid
still fills its rows. An element about motion outside the Glass, Micro-interactions and Motion families, like a product
flying into the cart, also gets `motion: true`, so a brief with it asks how things should move.

## Adding a UI element

1. Write the description: add a `UiElementSpec` to the example's `specs.ts` (for the landing page's five, the matching
   file in `src/catalog/`), with the demo's real CSS values in its `value` fields. A color that differs by theme is
   `{ light, dark }`.
2. Mark it in the demo: add a `data-inspect="<id>"` attribute to the element.
3. On an element's main part (the spec with the element's own id), also add `platforms`: what iOS, Android and the
   web call it, each with the component or API to build it with (leave out a platform without one), and
   `useInstead`: elements on the Elements tab that suit some situations better, each with when. The glossary lists
   both under the concepts, and the brief gives the platform names.

Hover, click, touch, keyboard, outline, balloon, the element counter and the glossary all work automatically. An id
with no description logs a warning to the console during development.

## Interaction model

| Input | Preview (summary) | Pinned (full explanation) | Closes |
| --- | --- | --- | --- |
| Mouse | Hover (the name shows at once), wait 2 s | Click | Click outside, click the same element again, Esc |
| Touch | — | Tap | Tap outside (scrolling doesn't close it) |
| Keyboard | Tab into an example, move with the arrow keys | Enter; Tab goes on to the balloon's buttons | Esc, Tab out |
