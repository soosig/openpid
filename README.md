# OpenPID

**An open toolkit and reference for piping and instrumentation diagrams (P&IDs).**

[![CI and deploy](https://github.com/soosig/openpid/actions/workflows/ci.yml/badge.svg)](https://github.com/soosig/openpid/actions/workflows/ci.yml)

**[Live site: soosig.github.io/openpid](https://soosig.github.io/openpid/)**

OpenPID lets you:

- draft P&IDs with tag and line-number checks
- decode any ISA-5.1 instrument tag or line number
- identify a symbol from a picture, and read the tag in an instrument bubble
- take apart a complete sample drawing
- look up 322 equipment types, 95 valve designs, 56 piping standards and the design-review lessons behind them

Built with React 19, TypeScript 7 and Vite 8, tested with Playwright and Vitest, and deployed to GitHub Pages by GitHub Actions.

![The OpenPID drafting studio with a sample feed tank and transfer pump drawing](public/screens/studio.png)

## Why

Engineers usually learn to read P&IDs on the job, from colleagues and marked-up prints. The knowledge is spread across:

- paid standards
- company legends
- vendor catalogues
- incident reports

Free drafting tools that understand P&ID conventions are rare. OpenPID brings that knowledge into one open, well-sourced place and pairs it with tools that use it.

## Features

### Tools
- **Drafting studio**:
  - Symbols connect through real ports. Lines drawn from port to port route themselves at right angles, leave and enter each connection in line, keep clear of the symbols they join, and re-route when equipment moves, turns or is mirrored.
  - Drop a valve or fitting on a pipe to put it in the line; delete it and the pipe joins up again. Control valves take a controller's signal on top of the actuator.
  - The line type follows what a line joins: a thin solid process connection from the process to an instrument, a dashed wired signal between a field device and the control system, a software link between two functions inside it. Signal lines carry direction arrows.
  - Tags and line numbers place themselves clear of lines and symbols.
  - Tags and line numbers are validated.
  - Equipment, line, instrument and valve registers build themselves.
  - Rule checks flag untagged items, open line ends, spec mismatches, wrong line types and signal lines without arrows.
  - Undo and redo, copy and paste, and keyboard shortcuts.
  - Export to **SVG, PNG, PDF, DXF R12, JSON and CSV**.
- **Drawing explorer**: a complete sample P&ID. Select any pump, valve, line, instrument or alarm for an explanation built from the drawing's data, and switch process, valve, control and safety layers on and off.
- **Tag decoder**: reads ISA-5.1 tags letter by letter. It handles position-dependent modifiers and rejects invalid combinations. A decode can be shared as a link, for example [`/decoder?tag=LSHH-305`](https://soosig.github.io/openpid/decoder?tag=LSHH-305).
- **Line number decoder**: reads any line number, such as `6"-P-1001-B1A-H-ST`, field by field: size (NPS/DN), service code, sequence, piping class, insulation and tracing.
  - It detects which of several common formats is in use, and you can also define your own.
  - It flags codes it does not know instead of guessing.
  - It explains where published numbering practices disagree.
- **Symbol identifier**: upload, drop or paste a picture of a symbol (or the first page of a PDF), drag a box around one symbol, and see the closest matches from the site's 815 reference shapes, with links to their legend and library entries.
  - Turned and mirrored symbols are matched; pipes and tag text around the symbol are ignored.
  - Text inside an instrument bubble is read with Tesseract.js and handed to the tag decoder, for example `FIC 101` → flow indicating controller.
  - Everything runs in your browser: pictures are never uploaded, and the recognition model is served from the site itself.
- **Control loop simulator** and **drawing review** for images and PDFs of your own P&IDs, opened on your device only.

### Reference
- **Equipment library**: 322 equipment types in 25 families, each with its symbol, tag prefix and P&ID appearance.
- **Valve library**: 95 valve designs described in 17 fields (construction, flow capability, P&ID recognition, common mistakes and more). It also has a four-way comparison and actuator fail positions.
- **Piping and ASME reference**:
  - 56 codes and standards (B31, B16, B36, API, MSS, ISO, ISA and others)
  - NPS/DN and schedules with a live pipe cross-section
  - pressure classes, materials and piping classes
  - fittings, flanges, gaskets, blinds, insulation and services
- **Field guide**:
  - ten incident investigations redrawn as before-and-after P&IDs
  - nineteen edge cases, each tagged by source quality
  - a terminology-trap quiz and equipment checklists
- **Symbol legend** (683 symbols), **abbreviations** (343) and **glossary**.
- **Site search** over 1,250+ entries (<kbd>Ctrl</kbd>+<kbd>K</kbd> or <kbd>/</kbd>). It detects tag-shaped and line-number-shaped queries and hands them to the decoders.
- **Engineering assistant** that answers from the site's own content.

### Learn
A structured learning path for engineers new to P&IDs: eight modules, a guided walkthrough, drills and self-checks. Progress is saved in your browser only.

### Drawing conventions
Every drawing on the site, and every new studio drawing, follows ISA-5.1-style line practice:

| Line | Meaning |
|---|---|
| Thick solid | Process piping, entering and leaving equipment at its nozzles |
| Thin solid | Instrument process connection (a transmitter to the vessel or orifice plate it measures), or a control valve's tag balloon tied to its valve |
| Dashed, with an arrow | Wired electric signal between a field device and the control system |
| Small circles, with an arrow | Software link between two functions inside the control system, such as a level controller setting a flow controller's setpoint |
| Double slashes, with an arrow | Pneumatic signal |

Instruments connect where they really would: a differential-pressure level transmitter has a tap above and a tap below the liquid, a top-mounted radar has one, and a high-high level switch sits at the high-high level.

| Drawing explorer | Field guide |
|---|---|
| ![Drawing explorer with a level transmitter selected](public/screens/explorer.png) | ![Field guide incident drawing, corrected state](public/screens/fieldguide.png) |

## How it is built

- **React shell, framework-independent engines.**
  - The site shell (header, menus, breadcrumbs, search, assistant drawer, "On this page" rail) and the home and project pages are React components in strict TypeScript.
  - The drafting studio, drawing explorer, simulator, decoders, libraries and learning path are ES modules that render SVG and HTML directly. React mounts them through one component (`EnginePage`) and talks to them through a typed interface (`src/engine/types.ts`).
- **Real addresses for every page.**
  - React Router gives each of the 483 pages its own URL, such as `/piping` or `/eqtype-core-eq_pump`.
  - At build time every page is also written out as its own HTML file with its own title, description and canonical link, so addresses work when opened directly, return a normal status and preview properly when shared. A sitemap lists them all.
  - Links inside engine pages are given their real addresses as they render, and addresses from the earlier hash-based version (`#piping`) still lead to the right page.
- **One source of truth.** Equipment, valves, fittings, standards and field-guide topics live in `src/data/`, typed in `src/data/types.ts`. The same data feeds the pages, the symbol legend, the site search and the assistant's index.
- **Symbol pipeline.**
  - `tools/drawio_to_svg.py` converts the 24 mxGraph stencil files of the draw.io P&ID set into 452 SVG symbols, keeping each stencil's connection points as ports.
  - Valve symbols are generated from body × actuator × fail position × annotation.
- **Teaching drawings built from connection points.** The home-page loop, the practice drawing, the loop sketches, the simulator, the configuration sketches and the field-guide case drawings are drawn with one small kit (`src/engine/drawkit.js`). Each symbol is placed by its own connection points, each line starts and ends on a named point or on another line, and the kit keeps a connection list that the unit tests audit: no loose ends, signals end on instruments, actuators or other signal lines and carry arrows, and process connections join an instrument to the process.
- **Drafting studio.**
  - A document model of symbols, ports and attached line ends, with undo history, rule checks and registers.
  - Every connection has an outward direction. An orthogonal router scores L, Z and U-shaped candidates by length, bends and the symbols they would cross, and keeps branch connections (tees) where they are when a line re-routes.
  - Every export format is written directly in the browser.
  - The DXF R12 output was checked with the `ezdxf` library.
- **Privacy by construction.** Typefaces (IBM Plex, via Fontsource) and libraries are bundled, so pages make no requests to third parties. PDF.js and the text-recognition files load only when they are needed.
- **Symbol identifier.**
  - The picture is thresholded, pipes off the edges and nearby tag text are removed, and the symbol is thinned to a one-pixel outline on an 80 × 80 grid.
  - That outline is compared with precomputed outlines of every reference symbol (`public/identify/shapes.json`, written by `scripts/identify-shapes.ts`) by chamfer distance in eight orientations.
  - Marks inside an instrument bubble are matched separately and read by Tesseract.js in a web worker; letter and digit look-alikes are corrected by their position in the tag.
- **Accessibility.** Keyboard navigation throughout, visible focus, reduced-motion support, labelled filters, keyboard-scrollable tables and layouts tested down to phone width.

```
src/
  main.tsx             entry point
  config.ts            site name, author and links (edit this)
  app/                 router, layout, route catalogue, site search, shared behaviours
  components/          header and menus, mobile menu, breadcrumbs, search, assistant drawer, rail, footer
  pages/               Home, Project, Identify, NotFound, and EnginePage for engine-rendered pages
  identify/            symbol identifier: picture loading, image clean-up, shape matching, tag reading
  engine/              studio, drawing explorer, simulator, decoders, assistant, libraries, field guide, symbols, drawing kit
  data/                equipment, valves, piping reference, abbreviations, field guide, sample drawing, types
  styles/app.css       all styles
scripts/prerender.ts   per-page HTML, 404 page and sitemap, run by the build
scripts/identify-shapes.ts  reference outlines for the symbol identifier (npm run identify:shapes)
e2e/                   Playwright end-to-end tests
public/                favicon, screenshots, identifier reference shapes, third-party licence texts
tools/                 draw.io stencil converter
```

## Run it locally

Requires Node.js 22.18 or later (the CI uses the version in `.nvmrc`).

```bash
npm ci
npm run dev        # development server at http://localhost:5173/openpid/
npm run build      # type-check and build the static site into dist/
npm run preview    # serve dist/ at http://localhost:4173/openpid/, answering like GitHub Pages
npm run identify:shapes   # after adding or changing symbols: rebuild the identifier's reference shapes (uses Playwright's Chromium)
```

## Tests

**416 automated checks** run on every push:

- **331 Playwright tests** drive Chromium through the built site:
  - the drawing explorer, walkthrough, drills, simulator and the full learning path
  - the drafting studio and every export format
  - connections on every drawing: on the home drawing, the practice drawing, the studio sample, the loop sketches, the simulator, the configuration sketches and both states of every field-guide case, each line end must land on drawn ink (not on a white fill or an arrowhead), and every signal line carries an arrow
  - drafting like a user: routing in and out of connections, snapping, moving, turning and mirroring, valves dropped into pipes and deleted again, tees through re-routes, signals to actuators, label placement, and the connection points of every palette symbol in every orientation
  - the symbol identifier: examples, uploads, PDF pages, box selection, tag reading, up-to-date reference shapes, and accuracy guards on distorted renders and crops of the sample drawing
  - the libraries, piping reference, legend and field guide
  - navigation, menus, search and its hand-offs to the decoders
  - real page addresses, old addresses, shared decoder links, 404 handling, no third-party requests and on-demand PDF.js
  - regression checks for fixed accuracy and accessibility issues (ISA-5.1 readings, incident facts, PDF page sizes, keyboard access, labels)
- **85 Vitest unit tests** cover the tag and line number decoders, the route catalogue, the integrity of the reference data, the identifier's image processing and tag parsing, the studio's line-type rules, and the connection audit of every teaching drawing.

```bash
npm run lint       # Oxlint
npm run typecheck  # TypeScript
npm test           # Vitest
npx playwright install chromium
npm run build && npm run test:e2e   # Playwright, against vite preview
```

## Deploy

`.github/workflows/ci.yml` lints, type-checks, runs both test suites, builds and, on the `main` branch, deploys `dist/` to GitHub Pages. In the repository, set **Settings → Pages → Source** to **GitHub Actions** once. The workflow sets the base path from the repository name, so a fork deploys to `https://<user>.github.io/<repository>/` without changes.

## Make it yours

Edit `src/config.ts` to set:

- the site name and tagline
- the repository and live links
- the author name, role, bio and profile links

Empty links are hidden. Live AI answers for the assistant are optional. They need your own server endpoint (`mentorEndpoint`). Never put an API key in the browser code.

## Sources, accuracy and licences

- **Standards** (ASME, API, ISA, ISO, NORSOK, PIP) are summarised in original wording. No standard text or table is reproduced.
- **Incident lessons** come from US Chemical Safety Board investigations and UK HSE guidance (HSG253). Every field-guide item states how firmly it is sourced.
- **Code:** MIT License (see `LICENSE`).
- **Third-party symbols:**
  - draw.io / diagrams.net P&ID stencils, © JGraph Ltd, Apache-2.0 (`public/licenses/drawio-Apache-2.0.txt`)
  - Equinor engineering symbols, MIT (`public/licenses/equinor-MIT.txt`)
- **Bundled libraries and fonts:** React, React DOM and React Router (MIT), PDF.js (Apache-2.0), Tesseract.js and tesseract.js-core (Apache-2.0) with the English model from tessdata_best (Apache-2.0), and IBM Plex via Fontsource (SIL Open Font License 1.1). The build collects their licence texts into `licenses/third-party.txt` on the site.

## Disclaimer

OpenPID is a reference and learning resource, not an engineering design, verification or certification system, and it is provided as is, without warranty. Sample drawings use invented data and are not for construction or operation; a project's own standards, legend and procedures always govern. Protective systems (relief valves, shutdown systems, interlocks, isolations) are changed only under approved procedures by competent engineers, and the site never gives instructions to bypass or defeat them. Standard names are trademarks of their owners; OpenPID is not affiliated with them. The full terms are on the site's [Disclaimer and terms of use](https://soosig.github.io/openpid/about) page.

## Roadmap

- DEXPI (XML) export from the drafting studio
- Vector PDF export
- More incident case studies in the field guide
- More pages moved from the engines into React components

## Author

Chemical Engineer by profession with over an year of experience in Oil & Gas.

