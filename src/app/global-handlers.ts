/* Document-level behaviours shared by React pages and engine-rendered pages. */
import { useEffect } from 'react';
import { engine } from '../engine/index.ts';
import { isRoute, sectionOwner, site } from './site.ts';
import { routeIdOf, type UiState } from './ui-state.tsx';

interface Args { go(r: string, anchor?: string | null, search?: string): void; route: string; ui: UiState; rerender(): void }

const BASE = import.meta.env.BASE_URL; // '/openpid/'

/** Engine pages write internal links as '#route' or '#section'. Give each its real address, so it can be opened in a
    new tab, copied or bookmarked: '#piping' becomes '/openpid/piping', '#pblind' becomes '/openpid/piping#pblind',
    and hand-offs carry their value ('/openpid/decoder?tag=LSHH-305'). */
function realHref(a: HTMLAnchorElement) {
  const raw = a.getAttribute('href') || '';
  if (raw.length < 2 || raw[0] !== '#' || a.closest('#onpage')) return;
  const id = decodeURIComponent(raw.slice(1));
  let page: string | null = null, anchor = a.dataset.anchor || null;
  if (isRoute(id)) page = id;
  else { page = sectionOwner(id); anchor = anchor || id; }
  if (!page) return;
  if (!anchor && a.dataset.lesson) { const [m, l] = a.dataset.lesson.split(':'); anchor = `${m}-${l}`; }
  const q = a.dataset.dectag ? '?tag=' + encodeURIComponent(a.dataset.dectag) : a.dataset.lineno ? '?line=' + encodeURIComponent(a.dataset.lineno) : '';
  a.setAttribute('href', BASE + (page === 'home' ? '' : page) + q + (anchor ? '#' + encodeURIComponent(anchor) : ''));
}
const linkify = (root: ParentNode) => {
  if (root instanceof HTMLAnchorElement) realHref(root);
  root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(realHref);
};

const SCROLLERS = '.scroll, .clog, .st-sidebody';
const FOCUSABLE = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';

/** Scroll containers that really scroll get a tab stop and a name, so they can be scrolled from the keyboard (WCAG 2.1.1). */
function markScrollables() {
  document.querySelectorAll<HTMLElement>(SCROLLERS).forEach(el => {
    const over = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
    if (over && !el.hasAttribute('tabindex') && !el.querySelector(FOCUSABLE)) {
      const h = el.closest('section')?.querySelector('h2,h3');
      el.tabIndex = 0; el.dataset.sf = '1'; if (!el.getAttribute('role')) el.setAttribute('role', 'region');
      el.setAttribute('aria-label', el.matches('.clog') ? 'Conversation' : el.matches('.st-sidebody') ? 'Side panel' : (h ? (h.textContent || '').trim() + ': ' : '') + 'scrollable table');
    } else if (!over && el.dataset.sf) {
      el.removeAttribute('tabindex'); el.removeAttribute('aria-label'); if (el.getAttribute('role') === 'region') el.removeAttribute('role'); delete el.dataset.sf;
    }
  });
}

/** Stacked tables on small screens show each cell's column name, taken from the header row. */
function labelStackedCells(root: HTMLElement) {
  for (const c of root.querySelectorAll<HTMLTableCellElement>('.stack td:not([data-l]), .stack th[scope=row]:not([data-l])')) {
    let i = 0, p: Element | null = c;
    while ((p = p.previousElementSibling)) i += (p as HTMLTableCellElement).colSpan;
    c.dataset.l = c.closest('table')?.rows[0]?.cells[i]?.textContent || '';
  }
}

export function useGlobalHandlers({ go, route, ui, rerender }: Args) {
  useEffect(() => {
    const askInDrawer = (q: string) => { if (route !== 'mentor') ui.setDrawerOpen(true); engine.mentor.ask(q); };
    const onClick = (e: MouseEvent) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      const ask = t.closest<HTMLElement>('[data-ask]');
      if (ask) { askInDrawer(ask.dataset.ask || ''); return; }
      const ae = t.closest<HTMLElement>('[data-ask-el]');
      if (ae) {
        const el = engine.pid.BY[ae.dataset.askEl || '']; if (!el) return;
        engine.setCtx({ element: el.id });
        askInDrawer(`On the practice drawing PID-TRAIN-001, explain ${el.tag || ''} ${el.label}: what it does, why it is placed there, and what happens conceptually if it fails or is unavailable.`);
        return;
      }
      if (t.closest('[data-ask-tag]')) {
        const v = t.closest('.decoder')?.querySelector<HTMLInputElement>('.decin')?.value || '';
        ui.setDrawerOpen(true);
        engine.mentor.ask(`Explain the tag ${v}: each letter, what the device does, where I would typically find it on a P&ID, and anything ambiguous about it.`);
        return;
      }
      if (t.closest('[data-mclose]')) { ui.setDrawerOpen(false); document.getElementById('mentorbtn')?.focus(); return; }
      if (t.closest('[data-search]')) { ui.closeMenus(); ui.setSearchOpen(true); }
      const gq = t.closest<HTMLElement>('[data-goquiz]');
      if (gq) { e.preventDefault(); const m = gq.dataset.goquiz || ''; site.goAnchor = m + '-quiz'; if (route === m) rerender(); else go(m); return; }
      const ls = t.closest<HTMLElement>('[data-lesson]');
      if (ls) { const [mid, lid] = (ls.dataset.lesson || '').split(':'); site.goAnchor = `${mid}-${lid}`; }
      const sec = t.closest<HTMLElement>('[data-sec]');
      if (sec) {
        const el = document.getElementById(sec.dataset.sec || '');
        if (el) { el.scrollIntoView({ behavior: engine.reducedMotion() ? 'auto' : 'smooth', block: 'start' }); const h = el.querySelector<HTMLElement>('h2,h3') || el; h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
        return;
      }
      /* hand-offs: prefill the tag decoder or the line number decoder on the page being opened */
      const ho = t.closest<HTMLAnchorElement>('a[data-dectag],a[data-lineno]');
      if (ho && !ho.closest('#search')) { if (ho.dataset.dectag) site.decodeTag = ho.dataset.dectag; if (ho.dataset.lineno) site.lineNo = ho.dataset.lineno; }
      /* internal links inside engine-rendered HTML: navigate inside the app instead of reloading the page */
      const a = t.closest<HTMLAnchorElement>('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const href = a.getAttribute('href') || '';
      if (href.startsWith('#')) { // an anchor on this page (or a '#route' link not rewritten yet)
        const id = decodeURIComponent(href.slice(1)); if (!id) return;
        if (isRoute(id)) { e.preventDefault(); if (id === route && !a.dataset.anchor) rerender(); else go(id, a.dataset.anchor || null); return; }
        const owner = sectionOwner(id);
        if (owner && owner !== route) { e.preventDefault(); go(owner, id); return; }
        const target = document.getElementById(id);
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: engine.reducedMotion() ? 'auto' : 'smooth', block: 'start' }); }
        return;
      }
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !(url.pathname + '/').startsWith(BASE)) return;
      const id = routeIdOf(url.pathname.slice(BASE.length - 1));
      if (!isRoute(id)) return; // a file such as licenses/third-party.txt
      e.preventDefault();
      const anchor = url.hash ? decodeURIComponent(url.hash.slice(1)) : null;
      if (id === route && !anchor && url.search === location.search) rerender(); else go(id, anchor, url.search);
    };
    const onKey = (e: KeyboardEvent) => {
      const ae = document.activeElement as HTMLElement | null;
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(ae?.tagName || '') && !ae?.isContentEditable)) {
        e.preventDefault(); ui.closeMenus(); ui.setSearchOpen(true);
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, [go, route, ui, rerender]);

  useEffect(() => {
    const view = document.getElementById('view'); if (!view) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const later = () => { clearTimeout(t); t = setTimeout(markScrollables, 250); };
    const obs = new MutationObserver(recs => {
      for (const r of recs) r.addedNodes.forEach(nd => { if (nd instanceof Element) linkify(nd); });
      labelStackedCells(view); later();
    });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('resize', later);
    linkify(document); labelStackedCells(view); later();
    return () => { obs.disconnect(); window.removeEventListener('resize', later); clearTimeout(t); };
  }, []);
}
