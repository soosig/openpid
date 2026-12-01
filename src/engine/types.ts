/* Typed facade over the framework-independent engines (src/engine/*.js). The engines keep their original
   JavaScript implementation; React talks to them only through these interfaces. */
import type { SiteConfig } from '../config.ts';
import type { DataModel, Module, Lesson } from '../data/types.ts';

export interface ProgressState {
  v: number;
  lessons: Record<string, number | boolean>;
  quizzes: Record<string, { best: number; total: number; last?: number } | undefined>;
  exercises: Record<string, { done?: boolean } | undefined>;
  viewed: { equipment: Record<string, number>; valves: Record<string, number> };
  walkthrough: { done: boolean; step: number; completedAt: number | null };
  drill: { runs: { score: number; total: number }[]; best: number | null };
  sim: Record<string, unknown>;
  final: { attempts: number; best: number | null; passed: boolean; last: unknown };
  activity: { t: number; text: string; route: string }[];
  last: string | null;
  settings: { level: string; consent: Record<string, number>; reduceMotion: boolean };
}

export interface ModuleStatus { total: number; done: number; quizPct: number | null; exDone: boolean; complete: boolean; started: boolean }
export interface ProgressSummary {
  mods: { m: Module; st: ModuleStatus }[];
  lessonsTotal: number; lessonsDone: number; quizAvg: number | null; exercises: number; modulesDone: number;
  current: { m: Module; st: ModuleStatus }; nextLesson: Lesson | undefined; overall: number;
  equipmentViewed: number; valvesViewed: number;
}

export interface DecodedPart { l: string; role: string; m: string; ok: boolean }
export interface DecodeResult {
  status: 'ok' | 'partial' | 'company' | 'unknown' | 'empty';
  tag?: string; name?: string; parts?: DecodedPart[]; ambiguity?: string[]; context?: string;
  variable?: string; function?: string; detail?: string; msg?: string;
}

export interface TitleBlock { title: string; desc?: string; number: string; module?: string; rev?: string; date?: string; status?: string; scale?: string; page?: string }

/** Context the assistant can see: the page, module, element and tag the reader is looking at. */
export interface AppContext { route: string; routeTitle?: string; module: string | null; lesson: string | null; element: string | null; tag: string | null; step: number | null; quiz: string | null }

/** A page still rendered by an engine: HTML for the view and an optional init that wires it up. */
export interface EnginePage { html: string; init?: ((root: HTMLElement) => void) | null; title: string }

export interface Engine {
  data: DataModel;
  config: SiteConfig;
  esc(s: unknown): string;
  pct(n: number, d: number): number;
  reducedMotion(): boolean;
  on(name: string, fn: (d?: unknown) => void): void;
  emit(name: string, d?: unknown): void;
  store: { state: ProgressState; available: boolean; init(): void; save(): void; update(fn: (s: ProgressState) => void): void; reset(): void };
  log(text: string, route?: string): void;
  ctx: AppContext;
  setCtx(o: Partial<AppContext>): void;
  progress: {
    lessonKey(m: Module, l: Lesson): string;
    module(m: Module): ModuleStatus;
    summary(): ProgressSummary;
    achievements(): [string, string, boolean][];
  };
  decoder: { decode(tag: string): DecodeResult; UNKNOWN: string };
  ui: {
    sheet(tb: TitleBlock, inner: string, cls?: string): string;
    modal(html: string, onMount?: (box: HTMLElement) => void): void;
    closeModal(): void;
    markViewed(kind: 'equipment' | 'valves', id: string): void;
    [k: string]: unknown;
  };
  /** Page renderers registered by the engines (legacy views), keyed by name. */
  views: Record<string, (...args: never[]) => unknown>;
  /** Pages registered by library, field guide and line-number modules. */
  dynRoute?(route: string): EnginePage | null;
  mentor: { mount(root: HTMLElement, full: boolean): void; ask(q: string): void; offline(q: string, declined?: boolean): string };
  pid: { BY: Record<string, { id: string; tag?: string; label: string }>; [k: string]: unknown };
  lib: { pipingSections: [string, string][]; [k: string]: unknown };
  fieldGuide: { sections: [string, string][]; [k: string]: unknown };
  lineNumbers: { sections: [string, string][]; auto(s: string): unknown; [k: string]: unknown };
  studio: Record<string, unknown>;
  /** Provided by the React app (src/app/site.ts). */
  site: SiteApi;
  /** Re-render the current page (provided by the React app). */
  render(): void;
  /** Open the assistant drawer (provided by the React app). */
  openMentor(): void;
}

export interface SiteApi {
  decodeTag: string | null;
  lineNo: string | null;
  goAnchor: string | null;
  sectionOwner(id: string): string | null;
  index(): SearchEntry[];
  closeMenus(): void;
  openSearch(): void;
}

export interface SearchEntry { t: string; g: string; h: string; k: string; a: string | null }
