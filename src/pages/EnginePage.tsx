/* A page rendered by one of the framework-independent engines (drafting studio, drawing explorer, simulator,
   learning modules and the other pages not yet written as React components). The engine returns the page HTML
   and an init function that wires it up; React owns everything around it. */
import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { engine, D } from '../engine/index.ts';
import type { EnginePage as EnginePageType } from '../engine/index.ts';
import { site } from '../app/site.ts';
import { syncRailSpace } from '../app/rail.ts';
import { cautionFor } from '../app/cautions.ts';

type View = (...a: unknown[]) => unknown;
const V = engine.views as unknown as Record<string, View>;
const SIMPLE: Record<string, [string, string?]> = {
  dashboard: ['dashboard'], modules: ['modules'], equipment: ['equipment', 'equipmentInit'], valves: ['valves', 'valvesInit'],
  drawing: ['drawing', 'viewerInit'], walkthrough: ['walkthrough', 'viewerInit'], findit: ['findit', 'viewerInit'],
  simulator: ['simulator', 'simulatorInit'], decoder: ['decoder'], mentor: ['mentor', 'mentorInit'], assessments: ['assessments'],
  final: ['final', 'finalInit'], progress: ['progress'], glossary: ['glossary', 'glossaryInit'], legend: ['legend'],
  upload: ['upload', 'uploadInit'], credits: ['credits'], preferences: ['preferences', 'preferencesInit'], about: ['about'],
  privacy: ['privacy'], architecture: ['architecture'], studio: ['studio', 'studioInit'], 'drafting-reference': ['draftref'],
};

/** Resolve an engine-rendered page, in the same order as the original router. */
export function resolveEnginePage(r: string): EnginePageType | null {
  const m = D.modules.find(x => x.id === r);
  if (m) return { html: V.module(m) as string, init: root => V.moduleInit(root, m), title: '' };
  const eq = r.startsWith('equipment-') && D.equipment.find(e => 'equipment-' + e.id === r);
  if (eq) { engine.ui.markViewed('equipment', eq.id); return { html: V.equipmentItem(eq) as string, title: eq.name }; }
  const vv = r.startsWith('valve-') && D.valves.find(v => 'valve-' + v.id === r);
  if (vv) { engine.ui.markViewed('valves', vv.id); return { html: V.valveItem(vv) as string, title: vv.name }; }
  const dyn = engine.dynRoute?.(r);
  if (dyn) return dyn;
  const s = SIMPLE[r];
  if (s) { const init = s[1] ? V[s[1]] : undefined; return { html: V[s[0]]() as string, init: init ? (root => init(root)) : null, title: '' }; }
  return null;
}

/** Place a page's caution under its heading: after the page header, or before the first section on detail pages, or above the previous/next links on lesson pages. */
function withCaution(html: string, caution: string | null) {
  if (!caution) return html;
  const h = html.indexOf('</header>');
  if (h >= 0) return html.slice(0, h + 9) + caution + html.slice(h + 9);
  const at = [html.indexOf('<section'), html.indexOf('<nav class="pn"')].find(x => x >= 0) ?? -1;
  return at >= 0 ? html.slice(0, at) + caution + html.slice(at) : html;
}

export function EnginePage({ route }: { route: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { search } = useLocation();
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const page = resolveEnginePage(route); if (!page) return;
    /* hand-offs from search, the home page, the assistant or a shared address (?tag=, ?line=) */
    const params = new URLSearchParams(search);
    if (route === 'line-numbers' && !site.lineNo && params.get('line')) site.lineNo = params.get('line');
    const tag = route === 'decoder' ? site.decodeTag ?? params.get('tag') : null;
    el.innerHTML = withCaution(page.html, cautionFor(route));
    syncRailSpace(route);
    page.init?.(el);
    if (tag) {
      const i = el.querySelector<HTMLInputElement>('.decin');
      if (i) { i.value = tag; i.dispatchEvent(new Event('input', { bubbles: true })); }
    }
    if (route === 'decoder') site.decodeTag = null;
    return () => { el.innerHTML = ''; };
  }, [route, search]);
  return <div className="page" ref={ref} />;
}
