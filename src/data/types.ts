/* Types for the OpenPID reference data (src/data/*.js). The data modules register these tables on the engine kernel;
   the React app reads them through `D` (src/engine/index.ts) with these types. */

/** [code, meaning] pairs, used for families, categories and letter tables. */
export type Pair = [string, string];

export interface Lesson { id: string; title: string; html?: string; after?: string; widget?: string; [k: string]: unknown }
export interface QuizItem { q: string; o?: string[]; a?: number | number[] | string; e?: string; t?: string; [k: string]: unknown }
export interface Module {
  id: string; no: number; code: string; title: string; mins: number; desc: string;
  objectives: string[]; terms: Pair[] | string[]; lessons: Lesson[]; mistakes: string[];
  exercise: { id: string; [k: string]: unknown }; quiz: QuizItem[];
}

export interface CoreEquipment {
  id: string; name: string; abbr: string; tag: string; sym: string; cat: string;
  function: string; principle: string; application: string; connections: string; instruments: string; valves: string;
  onPid: string; recognize: string; mistake: string; example: string;
}
export interface CoreValve {
  id: string; name: string; sym: string; family: string; tag: string; actuation: string; mechanism: string; opens: string;
  function: string; application: string; flowChar: string; clues: string; comparison: string; context: string; mistake: string; example: string;
}

export interface EqFamily { label: string; prefix: string; pid: string }
export interface EqCatalogEntry { id: string; key: string; name: string; fam: string; desc: string; src?: string; core?: string }

export interface ValveCatalogEntry {
  id: string; grp: string; fam: string; name: string; sym: string; sub: string; alt?: string; legacy?: string;
  construction: string; principle: string; flow: string; app: string; loc: string; ends: string; act: string; mat: string;
  rating: string; adv: string; lim: string; maint: string; pid: string; dist: string; tag: string; sel: string; mistake: string;
  cmp: string[]; end?: string;
}

/** [abbreviation, meaning, category, optional note] */
export type Abbreviation = [string, string, string, string?];
/** [term, definition, route] */
export type GlossaryEntry = [string, string, string];

export interface Fitting { id: string; grp: string; name: string; sym: string; purpose: string; construction: string; app: string; conn: string; identify: string; differ: string; mistake: string; onPid: string }
export interface Piping {
  /** [designation, edition, title, scope, P&ID relevance] */
  codes: [string, string, string, string, string][];
  fittings: Fitting[];
  /** [id, name, kind, what it does, typical use] */
  specialties: [string, string, string, string, string][];
  /** [id, name, symbol, what it is, on the P&ID] */
  blinds: [string, string, string, string, string][];
  /** [id, name, symbol, construction, use, advantages, limitations] */
  flanges: [string, string, string, string, string, string, string][];
  materials: string[][];
  [k: string]: unknown;
}

export interface FieldGuideTopic { id: string; group: string; title: string; conf: string; points: string[]; check: string; src: [string, string][]; verify?: string }
export interface FieldGuideCase { id: string; name: string; year: number; deaths?: number; injured?: number; drawn?: boolean; what: string; lesson: string; check: string; src: [string, string][] }
export interface FieldGuidePackage { id: string; name: string; eq: string; items: [string, string?][]; verify?: string }
export interface FieldGuide {
  cases: FieldGuideCase[]; topics: FieldGuideTopic[]; packages: FieldGuidePackage[];
  traps: [string, string[], number, string][];
  [k: string]: unknown;
}

export interface LineNumberFormat { id: string; name: string; sep?: string; fields: string[]; example?: string; note?: string; src?: string }
export interface LineNumbers {
  formats: LineNumberFormat[];
  field: Record<string, [string, string]>;
  /** [code, meaning, group, note] */
  service: [string, string, string, string][];
  /** [code, meaning, kind, note] */
  ins: [string, string, string, string][];
  [k: string]: unknown;
}

export interface DataModel {
  letters: { first: Pair[]; mod: Pair[]; succ: Pair[]; lim: Pair[] };
  glossary: GlossaryEntry[];
  modules: Module[];
  equipment: CoreEquipment[];
  valves: CoreValve[];
  eqFamilies: Record<string, EqFamily>;
  eqCatalog: EqCatalogEntry[];
  valveCatalog: ValveCatalogEntry[];
  abbr: Abbreviation[];
  abbrCats: Pair[];
  piping: Piping;
  pipingFAQ: Pair[];
  fieldGuide: FieldGuide;
  lineNumbers: LineNumbers;
  [k: string]: unknown;
}
