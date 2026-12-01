/* Information architecture, route resolution and site search. Single source for the header, mobile menu,
   footer, breadcrumbs and search. Also provides the `site` API the engines call (hand-offs to the decoders). */
import { engine, D } from '../engine/index.ts';
import type { SearchEntry, SiteApi } from '../engine/index.ts';

export { n, counts, sections, ABOUT, routeTitle, isRoute, pathOf, allRoutes, routeDescription } from './routes.ts';
export type { NavItem, Section } from './routes.ts';
import { sections, ABOUT, type Section } from './routes.ts';

const PARENT = (r: string): [Section['id'], string] | null =>
  r.startsWith('module-') ? ['learn', 'modules'] : r === 'final' ? ['learn', 'assessments']
    : r.startsWith('equipment-') || r.startsWith('eqtype-') ? ['libraries', 'equipment']
      : r.startsWith('valve-') || r.startsWith('vtype-') ? ['libraries', 'valves'] : null;

export interface Location { sec: Section | null; item: [string, string, string?]; child?: boolean }
export const locate = (r: string): Location | null => {
  const secs = sections();
  for (const s of secs) { const it = s.items.find(i => i[0] === r); if (it) return { sec: s, item: it }; }
  const p = PARENT(r);
  if (p) { const s = secs.find(x => x.id === p[0])!; return { sec: s, item: s.items.find(i => i[0] === p[1])!, child: true }; }
  const ab = ABOUT.find(a => a[0] === r);
  return ab ? { sec: null, item: [ab[0], ab[1]] } : null;
};

/** Section addresses (for example #pcodes or #fg-edge) belong to a page: open that page and scroll to the section. */
export const sectionOwner = (id: string): string | null => {
  const own: [[string, string?][], string][] = [
    [engine.lib.pipingSections, 'piping'], [engine.fieldGuide.sections, 'field-guide'], [engine.lineNumbers.sections, 'line-numbers'],
    [[['eqcat']], 'equipment'], [[['vcat'], ['vcmp'], ['vact']], 'valves'], [[['allsym']], 'legend'],
    [[['pj-why'], ['pj-what'], ['pj-facts'], ['pj-how'], ['pj-src'], ['pj-next'], ['pj-author']], 'project'],
  ];
  for (const [list, route] of own) if (list.some(x => x[0] === id)) return route;
  return null;
};

/* ---------- site search ---------- */
let IDX: SearchEntry[] | null = null;
const buildIndex = (): SearchEntry[] => {
  const X: SearchEntry[] = [];
  const add = (t: string, g: string, h: string, k = '', a: string | null = null) => X.push({ t, g, h, k: (t + ' ' + k).toLowerCase(), a });
  sections().forEach(s => s.items.forEach(i => add(i[1], 'Pages', i[0], i[2] + ' ' + s.label)));
  ABOUT.forEach(a => add(a[1], 'Pages', a[0]));
  D.modules.forEach(m => { add(`Module ${String(m.no).padStart(2, '0')}: ${m.title}`, 'Learning path', m.id, m.desc); m.lessons.forEach((l, i) => add(`${m.no}.${i + 1} ${l.title}`, 'Learning path', m.id, m.title, `${m.id}-${l.id}`)); });
  D.equipment.forEach(e => add(e.name, 'Equipment', 'equipment-' + e.id, 'lesson ' + (e.cat || '')));
  D.eqCatalog.forEach(e => add(e.name, 'Equipment', 'eqtype-' + e.id, e.desc + ' ' + D.eqFamilies[e.fam].label));
  D.valves.forEach(v => add(v.name, 'Valves', 'valve-' + v.id, 'lesson'));
  D.valveCatalog.forEach(v => add(v.name, 'Valves', 'vtype-' + v.id, v.sub + ' ' + v.app));
  D.abbr.forEach(a => add(`${a[0]} — ${a[1]}`, 'Abbreviations', 'abbreviations', a[3] || ''));
  D.glossary.forEach(g => add(g[0], 'Glossary', 'glossary', g[1]));
  const P = D.piping;
  P.codes.forEach(c => add(`${c[0]}: ${c[2]}`, 'Standards', 'piping', c[3], 'pcodes'));
  P.fittings.forEach(f => add(f.name, 'Piping', 'piping', f.purpose, 'pf-' + f.id));
  P.specialties.forEach(s => add(s[1], 'Piping', 'piping', s[3], 'ps-' + s[0]));
  P.blinds.forEach(b => add(b[1], 'Piping', 'piping', b[3], 'pb-' + b[0]));
  P.flanges.forEach(f => add(f[1], 'Piping', 'piping', f[3], 'pfl-' + f[0]));
  P.materials.forEach(m => add(m[1], 'Piping', 'piping', m[2], 'pmat'));
  D.pipingFAQ.forEach(f => add(f[0], 'Piping', 'piping', f[1], 'pfaq'));
  const LN = D.lineNumbers;
  LN.service.forEach(r => add(`${r[0]}: ${r[1]} (service code)`, 'Line numbers', 'line-numbers', r[2] + ' ' + r[3] + ' fluid line service', 'ln-fields'));
  LN.ins.forEach(r => add(`${r[0]}: ${r[1]} (${r[2]} code)`, 'Line numbers', 'line-numbers', r[3] + ' line number', 'ln-fields'));
  ([['How to read a line number', 'ln-anat', 'line designation tag line size service class insulation'], ['Piping class codes in line numbers', 'ln-fields', 'A1A B1A class designator'], ['When a line number changes', 'ln-rules', 'sequence number equipment branch class break'], ['Line list and line number', 'ln-where', 'line list design pressure isometric']] as const)
    .forEach(x => add(x[0], 'Line numbers', 'line-numbers', x[2], x[1]));
  const FG = D.fieldGuide;
  FG.topics.forEach(t => add(t.title, 'Field guide', 'field-guide', t.group + ' ' + t.points.join(' '), 'topic-' + t.id));
  FG.cases.forEach(c => add(`${c.name} (${c.year})`, 'Field guide', 'field-guide', c.lesson, 'case-' + c.id));
  FG.packages.forEach(p => add(`${p.name}: P&ID checklist`, 'Field guide', 'field-guide', '', 'pack-' + p.id));
  return X;
};
export const searchIndex = () => (IDX = IDX || buildIndex());
export const SEARCH_GROUPS = ['Pages', 'Line numbers', 'Learning path', 'Equipment', 'Valves', 'Piping', 'Standards', 'Field guide', 'Abbreviations', 'Glossary'];

export const findEntries = (q: string): SearchEntry[] => {
  const ws = q.toLowerCase().split(/\s+/).filter(Boolean); if (!ws.length) return [];
  return searchIndex().map(x => {
    const tl = x.t.toLowerCase(); if (!ws.every(w => x.k.includes(w))) return null;
    let s = 0;
    ws.forEach(w => { if (tl.startsWith(w)) s += 6; else if (new RegExp('\\b' + w.replace(/[^a-z0-9]/g, '\\$&')).test(tl)) s += 4; else if (tl.includes(w)) s += 2; else s += 0.5; });
    if (x.g === 'Pages') s += 1;
    return { x, s };
  }).filter((o): o is { x: SearchEntry; s: number } => o !== null).sort((a, b) => b.s - a.s).slice(0, 40).map(o => o.x);
};

/** A query that looks like a line number (6"-P-1001-B1A) or an instrument tag (LIC-101). */
export const queryKind = (q: string): { lineNo: string | null; tag: string | null } => {
  const qt = q.trim();
  const lineLike = /["”]/.test(qt) || /^\d+(-\d\/\d)?["”]?\s*-\s*[A-Za-z]{1,4}\d?\s*-\s*\d{2,6}/.test(qt) || /^[A-Za-z]{1,4}-\d{3,6}-[A-Za-z0-9]/.test(qt);
  return { lineNo: lineLike ? qt : null, tag: !lineLike && /^[A-Za-z]{1,5}-?\d/.test(qt) ? qt.toUpperCase() : null };
};

/* ---------- the site API the engines call ---------- */
type UiHooks = { closeMenus: () => void; openSearch: () => void };
const hooks: UiHooks = { closeMenus: () => {}, openSearch: () => {} };
export const setUiHooks = (h: Partial<UiHooks>) => Object.assign(hooks, h);

export const site: SiteApi = {
  decodeTag: null, lineNo: null, goAnchor: null,
  sectionOwner, index: searchIndex,
  closeMenus: () => hooks.closeMenus(),
  openSearch: () => hooks.openSearch(),
};
engine.site = site;
