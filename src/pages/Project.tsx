import { Link } from 'react-router';
import { config } from '../config.ts';
import { allRoutes, counts, n } from '../app/site.ts';
import { Sheet } from '../components/Sheet.tsx';
import { profileLinks } from '../components/Footer.tsx';

/** Automated checks: Playwright end-to-end tests in e2e/ and Vitest unit tests in src/ (kept in step with the suites). */
export const E2E_TESTS = 311, UNIT_TESTS = 66, TESTS = E2E_TESTS + UNIT_TESTS;

export function Project() {
  const c = counts(), si = config.site, au = config.author, L = profileLinks();
  const facts: [string, string | number][] = [['Equipment types', n(c.eq)], ['Valve designs', c.v], ['Symbols in the legend', '683'], ['Piping standards summarised', c.codes], ['Abbreviations', c.ab], ['Converted draw.io stencils', '452'], ['Searchable entries', '1,250+'], ['Automated checks', `${TESTS} (${E2E_TESTS} in the browser, ${UNIT_TESTS} unit)`]];
  return (
    <div className="page">
      <Sheet tb={{ title: 'About the project', desc: si.tagline, number: 'PRJ-001', module: 'Project' }}>
        <header className="phead"><h1>About {si.name}</h1><p className="lead">{si.tagline}: what it does, how it is built, and where its information comes from.</p></header>
        <section className="lesson" id="pj-why"><h2>Why it exists</h2><p>Engineers usually learn to read P&amp;IDs on the job, from colleagues and marked-up prints. The knowledge is spread across paid standards, company legends, vendor catalogues and incident reports, and free drafting tools that understand P&amp;ID conventions are rare. {si.name} puts that knowledge in one open place and pairs it with tools that use it: a drafting studio that checks tags and line numbers, a tag decoder, and a sample drawing you can take apart.</p></section>
        <section className="lesson" id="pj-what"><h2>What it does</h2><div className="pjgrid">
          <div><h3>Tools</h3><ul><li><b>Drafting studio</b>: symbols snap together through connection ports; lines stay attached when equipment moves; equipment, line, instrument and valve registers build themselves; rule checks flag untagged items, open line ends and spec mismatches; export to SVG, PNG, PDF, DXF R12, JSON and CSV.</li><li><b>Drawing explorer</b>: a full sample P&amp;ID with selectable elements and process, valve, control and safety layers.</li><li><b>Tag decoder</b>: ISA-5.1 letter logic, including position-dependent modifiers and invalid combinations.</li><li><b>Line number decoder</b>: reads line designations field by field (size, service, sequence, piping class, insulation, tracing), detects the format, and flags unknown codes instead of guessing.</li><li><b>Symbol identifier</b>: upload or paste a picture of a symbol and it is compared with the site's 815 reference shapes, turned and mirrored; text inside an instrument bubble is read and passed to the tag decoder. Everything runs in the browser.</li><li><b>Control loop simulator</b> and <b>drawing review</b> of your own images.</li></ul></div>
          <div><h3>Reference</h3><ul><li>Equipment and valve libraries with detail pages and a four-way valve comparison.</li><li>Piping and ASME reference: codes, NPS/DN and schedules with a live cross-section, pressure classes, materials, fittings, flanges, blinds, insulation, services.</li><li>Field guide: incident investigations redrawn as before-and-after P&amp;IDs, edge cases with source quality flags, equipment checklists.</li><li>Symbol legend, abbreviations, glossary, and an assistant that answers from all of it.</li></ul></div></div></section>
        <section className="lesson" id="pj-facts"><h2>In numbers</h2><table className="docreg facts"><tbody>{facts.map(f => <tr key={f[0]}><th scope="row">{f[0]}</th><td className="mono">{f[1]}</td></tr>)}</tbody></table></section>
        <section className="lesson" id="pj-how"><h2>How it is built</h2><ul className="pjlist">
          <li><b>React 19, TypeScript 7 and Vite 8.</b> The site shell, navigation, search and pages are React components with strict TypeScript, routed with React Router on real page addresses, and built by Vite into a static site that any host can serve. Each of the {n(allRoutes().length)} pages is also written out as its own HTML file with its own title and description, so every address works when opened directly or shared.</li>
          <li><b>Framework-independent engines.</b> The drafting studio, the drawing explorer, the simulator and the assistant are plain ES modules with typed interfaces, mounted by React. They draw SVG directly, which keeps large drawings fast.</li>
          <li><b>One source of truth.</b> Equipment, valves, fittings, standards and field-guide topics live in data modules that feed the pages, the legend, the site search and the assistant's index, so a change appears everywhere at once.</li>
          <li><b>Symbol pipeline.</b> A Python converter turns the 24 mxGraph stencil files of the draw.io P&amp;ID set into SVG, keeping each stencil's connection points as ports. Valve symbols are generated from body, actuator, fail position and annotation, so hundreds of combinations come from a few dozen drawings.</li>
          <li><b>Drafting studio.</b> A document model of symbols, ports and attached line ends, with undo, rule checks and registers. Exports are written directly: the DXF R12 writer was validated with the ezdxf library.</li>
          <li><b>Symbol identifier.</b> A picture is reduced to a one-pixel-wide outline of the symbol (thresholding, removing pipes and tag text, thinning) and compared with precomputed outlines of every reference symbol by chamfer distance over eight orientations. Tesseract.js reads instrument-bubble text in a web worker, with its model files served from this site. Accuracy is guarded by browser tests on hundreds of distorted renders and on crops of the practice drawing.</li>
          <li><b>Search.</b> A keyboard-first search over more than 1,250 pages, lessons, catalogue entries and topics, with tag detection that hands off to the decoder.</li>
          <li><b>Accessibility and responsiveness.</b> Keyboard navigation throughout, visible focus, reduced-motion support, and layouts tested down to phone width.</li>
          <li><b>Testing and delivery.</b> {TESTS} automated checks: {E2E_TESTS} Playwright tests drive a real browser through routing, the drawing explorer, the learning path, the studio and its exports, the symbol identifier, the libraries, search and navigation, and regressions for accuracy and accessibility fixes; {UNIT_TESTS} Vitest unit tests cover the decoders, the route catalogue, the reference data and the identifier's image processing and tag reading. GitHub Actions runs Oxlint, the TypeScript checker and both suites on every push, then deploys the site to GitHub Pages.</li>
          <li><b>Privacy by construction.</b> Typefaces and libraries are bundled with the site, so pages make no requests to third parties; PDF.js loads only when a PDF is opened. Pictures given to the symbol identifier are processed in the browser and never uploaded.</li></ul>
          <p><Link to="/architecture">Technical architecture in more detail</Link></p></section>
        <section className="lesson" id="pj-src"><h2>Sources and accuracy</h2><p>Standards (ASME, API, ISA, ISO, NORSOK, PIP) are summarised in original wording; no standard text or table is reproduced. Incident lessons come from US Chemical Safety Board investigations and UK HSE guidance. Every field-guide item states how firmly it is sourced, and pipe dimensions are flagged for verification against the purchased standard. Symbols: draw.io P&amp;ID stencils (JGraph Ltd, Apache-2.0) and Equinor engineering symbols (MIT). <Link to="/credits">Full sources and licences</Link>.</p>
          <div className="note warn">{si.name} is for reference and learning. It is not an engineering design or certification system, and a project's own standards, legend and procedures always govern.</div></section>
        <section className="lesson" id="pj-next"><h2>Limitations and next steps</h2><ul><li>The studio is a teaching and sketching tool, not a replacement for plant design software.</li><li>PDF export is raster; a vector PDF writer is planned.</li><li>Planned: DEXPI (XML) export from the studio, so drawings can move into other tools.</li><li>The symbol identifier knows only the symbols in this site's libraries, works best on one clean symbol, and can confuse look-alikes; company-specific symbols need the drawing set's own legend.</li><li>The assistant answers from the site's content; live AI answers need a server endpoint of your own (see <span className="mono">src/config.ts</span>).</li></ul></section>
        {au.name && (
          <section className="lesson" id="pj-author"><h2>Author</h2><div className="author">
            <p className="au-n">{au.name}</p>{au.role && <p className="au-r">{au.role}</p>}<p>{au.bio}</p>
            {L.length > 0 && <p className="au-l">{L.map(l => <a key={l[0]} className="btn ghost" href={l[1]} {...(l[1].startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>{l[0]}</a>)}</p>}
          </div></section>
        )}
      </Sheet>
    </div>
  );
}
