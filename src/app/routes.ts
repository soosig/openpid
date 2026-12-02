/* The route catalogue: every page, its title, its description and where it sits in the information architecture.
   It depends only on the reference data, so the build script can import it in Node to pre-render one HTML file
   per page (scripts/prerender.ts). */
import { A } from '../engine/kernel.js';
import '../data/index.js';
import type { DataModel } from '../data/types.ts';

const D = A.data as DataModel;

export const n = (x: number) => x.toLocaleString('en-GB');

/** [route, title, description] */
export type NavItem = [string, string, string];
export interface Section { id: 'tools' | 'libraries' | 'reference' | 'learn'; label: string; intro: string; items: NavItem[] }

export const counts = () => ({
  eq: D.eqCatalog.length, v: D.valveCatalog.length, ab: D.abbr.length, codes: D.piping.codes.length,
  gl: D.glossary.length, fg: D.fieldGuide.topics.length, mods: D.modules.length,
  /** families that have at least one equipment type (the catalogue keeps an empty 'misc' family in reserve) */
  fam: new Set(D.eqCatalog.map(e => e.fam)).size,
});

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const word = (x: number) => WORDS[x] ?? String(x);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const sections = (): Section[] => {
  const c = counts();
  return [
    { id: 'tools', label: 'Tools', intro: 'Work on drawings: draft, decode, explore and simulate.', items: [
      ['studio', 'Drafting studio', 'Draw a P&ID with ports, tags, line numbers, registers and rule checks; export SVG, PNG, PDF, DXF'],
      ['drawing', 'Drawing explorer', 'Inspect a complete sample P&ID element by element, layer by layer'],
      ['decoder', 'Tag decoder', 'Read any ISA-5.1 instrument tag letter by letter'],
      ['line-numbers', 'Line number decoder', 'Read any line number: size, service, sequence, piping class, insulation'],
      ['identify', 'Symbol identifier', 'Upload a picture of a symbol to find what it is and read its tag'],
      ['simulator', 'Control loop simulator', 'See how a loop responds to tuning, noise and upsets'],
      ['upload', 'Drawing review', 'Load an image of your own P&ID and annotate it']] },
    { id: 'libraries', label: 'Libraries', intro: 'Look up anything you meet on a drawing.', items: [
      ['equipment', 'Equipment library', `${n(c.eq)} equipment types in ${c.fam} families`],
      ['valves', 'Valve library', `${c.v} valve designs, actuators and a comparison tool`],
      ['legend', 'Symbol legend', 'Every symbol, grouped like a legend sheet'],
      ['abbreviations', 'Abbreviations', `${c.ab} abbreviations and what they stand for`],
      ['glossary', 'Glossary', `${c.gl} engineering terms in plain language`]] },
    { id: 'reference', label: 'Reference', intro: 'Codes, conventions and the details design reviews catch.', items: [
      ['piping', 'Piping and ASME reference', `${c.codes} standards, sizes, schedules, classes, fittings, flanges`],
      ['field-guide', 'Field guide', `Incident lessons and ${c.fg} edge cases from real reviews`],
      ['drafting-reference', 'Drafting standards', 'Conventions the drafting studio checks against'],
      ['mentor', 'Engineering assistant', 'Ask questions answered from the whole reference'],
      ['credits', 'Sources and licences', 'Standards, investigations, symbol sets and licences']] },
    { id: 'learn', label: 'Learn', intro: 'A structured path for engineers new to P&IDs.', items: [
      ['modules', 'Learning path', `${cap(word(c.mods))} modules from first look to explaining a full drawing`],
      ['walkthrough', 'Guided walkthrough', 'A step-by-step reading of the sample drawing'],
      ['findit', 'Find-it drills', 'Locate items on the drawing against the clock'],
      ['assessments', 'Self-checks', 'Module quizzes and a final check'],
      ['dashboard', 'My progress', 'Your place in the learning path, saved in this browser'],
      ['progress', 'Achievements', 'Milestones reached']] },
  ];
};

export const ABOUT: [string, string][] = [['project', 'About the project'], ['architecture', 'How it is built'], ['about', 'Disclaimer'], ['privacy', 'Privacy'], ['preferences', 'Settings']];

const PAGE_TITLES: Record<string, string> = {
  home: 'Home', project: 'About the project', dashboard: 'My progress', modules: 'Learning path', equipment: 'Equipment library',
  valves: 'Valve library', 'field-guide': 'Field guide: edge cases and incident lessons', studio: 'Drafting studio', drawing: 'Drawing explorer',
  walkthrough: 'Guided walkthrough', findit: 'Find-it drills', simulator: 'Control loop simulator', decoder: 'Tag decoder',
  'line-numbers': 'Line number decoder', identify: 'Symbol identifier', mentor: 'Engineering assistant', assessments: 'Self-checks', progress: 'Achievements',
  piping: 'Piping and ASME reference', abbreviations: 'P&ID abbreviations', glossary: 'Glossary', 'drafting-reference': 'Drafting standards',
  legend: 'Engineering legend', upload: 'Drawing review', credits: 'Sources and licences', preferences: 'Settings', about: 'Disclaimer and terms of use',
  privacy: 'Privacy', architecture: 'How it is built', final: 'Final assessment',
};

/** Title of a route, or null when the route does not exist. */
export const routeTitle = (r: string): string | null => {
  if (Object.hasOwn(PAGE_TITLES, r)) return PAGE_TITLES[r];
  const m = D.modules.find(x => x.id === r); if (m) return `Module ${String(m.no).padStart(2, '0')}: ${m.title}`;
  if (r.startsWith('equipment-')) return D.equipment.find(e => 'equipment-' + e.id === r)?.name ?? null;
  if (r.startsWith('valve-')) return D.valves.find(v => 'valve-' + v.id === r)?.name ?? null;
  if (r.startsWith('eqtype-')) return D.eqCatalog.find(e => 'eqtype-' + e.id === r)?.name ?? null;
  if (r.startsWith('vtype-')) return D.valveCatalog.find(v => 'vtype-' + v.id === r)?.name ?? null;
  return null;
};
export const isRoute = (r: string) => routeTitle(r) !== null;

/** Path of a route inside the app (the router adds the base path). */
export const pathOf = (r: string) => (r === 'home' ? '/' : '/' + r);

/** Every route, home first. */
export const allRoutes = (): string[] => [
  ...Object.keys(PAGE_TITLES),
  ...D.modules.map(m => m.id),
  ...D.equipment.map(e => 'equipment-' + e.id),
  ...D.valves.map(v => 'valve-' + v.id),
  ...D.eqCatalog.map(e => 'eqtype-' + e.id),
  ...D.valveCatalog.map(v => 'vtype-' + v.id),
];

const strip = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const clip = (s: string, max = 158) => (s.length <= max ? s : s.slice(0, s.lastIndexOf(' ', max - 1)).replace(/[,;:]$/, '') + '…');

/** A one-sentence description of a page, for search results and link previews. */
export const routeDescription = (r: string): string | null => {
  for (const s of sections()) { const it = s.items.find(i => i[0] === r); if (it) return clip(`${it[2]}.`); }
  const m = D.modules.find(x => x.id === r); if (m) return clip(strip(m.desc));
  const eq = r.startsWith('equipment-') && D.equipment.find(e => 'equipment-' + e.id === r); if (eq) return clip(strip(eq.function));
  const vv = r.startsWith('valve-') && D.valves.find(v => 'valve-' + v.id === r); if (vv) return clip(strip(vv.function));
  const et = r.startsWith('eqtype-') && D.eqCatalog.find(e => 'eqtype-' + e.id === r); if (et) return clip(strip(`${et.desc} ${D.eqFamilies[et.fam]?.label ?? ''} family.`));
  const vt = r.startsWith('vtype-') && D.valveCatalog.find(v => 'vtype-' + v.id === r); if (vt) return clip(strip(`${vt.sub}. ${vt.app}`));
  return null;
};
