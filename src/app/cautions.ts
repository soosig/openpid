/* Page-specific cautions, shown under the page heading of the tools and references where a reader could otherwise
   take the content further than it goes. The site-wide terms are on the Disclaimer page (route 'about'). */
import { D } from '../engine/index.ts';
import { pathOf } from './routes.ts';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const more = `<a href="${BASE}${pathOf('about')}">Read the full disclaimer</a>.`;
const box = (title: string, body: string, level: 'warn' | 'danger' = 'warn') =>
  `<div class="note ${level} caution" role="note"><b>${title}</b> ${body} ${more}</div>`;

const SAFETY_VALVES = new Set(['srv', 'esdv']);
const isSafetyValve = (r: string) => {
  if (r.startsWith('valve-')) return SAFETY_VALVES.has(r.slice(6));
  if (!r.startsWith('vtype-')) return false;
  const v = D.valveCatalog.find(x => 'vtype-' + x.id === r);
  return !!v && (v.fam === 'relief' || /^(esdv|bdv|sdv|hipps)/.test(v.id));
};

const LIBRARY = box('Typical, not project-specific.', 'Symbols, tags and descriptions show common practice. Vendor data sheets, the project\'s piping classes and specifications, and the equipment\'s own documentation govern selection, ratings, materials and fail positions.');
const SAFETY = box('Safety devices.', 'Relief valves, rupture discs, shutdown and blowdown valves must be sized, selected, set, tested and maintained by competent engineers to the applicable codes. Never isolate, gag, bypass or remove one from service except under an approved procedure and permit.', 'danger');

/** The caution for a route, as HTML, or null when the page needs none beyond the site-wide notice. */
export function cautionFor(r: string): string | null {
  if (isSafetyValve(r)) return SAFETY;
  if (['equipment', 'valves'].includes(r) || /^(equipment|valve|eqtype|vtype)-/.test(r)) return LIBRARY;
  switch (r) {
    case 'decoder':
      return box('Decodes follow ISA-5.1 conventions.', 'Each project\'s instrument legend and index define what its tags mean, and companies add their own letters. Confirm a decode against the project documents before relying on it.');
    case 'simulator':
      return box('Teaching model.', 'A simplified mass balance with invented parameters. Do not use it to tune real control loops, choose alarm or trip settings, or predict how a plant will behave.');
    case 'mentor':
      return box('Answers can be incomplete or wrong.', 'Check them against the pages they cite and your project documents. Never use the assistant for live plant operation, emergencies or safety decisions.');
    case 'upload':
      return box('Automated readings can be wrong.', 'Any explanation of your drawing is generated automatically and may misread symbols, tags or line numbers. The original drawing and its legend always take precedence.');
    case 'identify':
      return box('A match shows how a symbol is usually drawn.', 'Symbols differ between companies and projects: the legend sheet of the drawing set defines what a symbol means on those drawings. Check a match against it before relying on it.');
    case 'glossary':
      return box('Plain-language definitions.', 'They explain how terms are used on P&IDs; they are not the formal definitions of any standard or regulation.');
    case 'modules': case 'assessments': case 'dashboard': case 'progress': case 'final':
      return box('Learning, not certification.', 'Completing the learning path or its assessments is not a professional qualification and not a competence assessment for work on a real plant.');
    default:
      return null;
  }
}
