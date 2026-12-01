/* Keyboard-first site search (Ctrl K or /): pages, lessons, catalogue entries, standards and field-guide topics,
   with hand-offs to the tag and line-number decoders. The palette body mounts each time search opens, so the
   query and selection always start fresh. */
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { engine } from '../engine/index.ts';
import { SEARCH_GROUPS, findEntries, n, pathOf, queryKind, searchIndex, site } from '../app/site.ts';
import { useRouteId, useUi } from '../app/ui-state.tsx';
import { SearchIcon } from './Marks.tsx';
import type { SearchEntry } from '../engine/index.ts';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
const TRY = ['RTJ', 'spectacle blind', 'trunnion', 'tube rupture', 'LSHH'];

function highlight(t: string, q: string): ReactNode {
  const ws = q.toLowerCase().split(/\s+/).filter(w => w.length > 1);
  if (!ws.length) return t;
  const re = new RegExp('(' + ws.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'ig');
  return t.split(re).map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p));
}

interface Item { key: string; route: string; anchor: string | null; tag?: string; lineNo?: string; entry?: SearchEntry }
interface Group { name: string; items: { item: Item; i: number }[] }

/** Results for a query, in display order, each with its position for keyboard selection. */
function useResults(q: string) {
  return useMemo(() => {
    const kind = queryKind(q), found = q.trim() ? findEntries(q) : [];
    const items: Item[] = [];
    if (kind.lineNo) items.push({ key: 'ln', route: 'line-numbers', anchor: null, lineNo: kind.lineNo });
    if (kind.tag) items.push({ key: 'tag', route: 'decoder', anchor: null, tag: kind.tag });
    const lead = items.length;
    const groups: Group[] = [];
    for (const g of SEARCH_GROUPS) {
      const hits = found.filter(x => x.g === g);
      if (!hits.length) continue;
      groups.push({ name: g, items: hits.map(x => { const item: Item = { key: 'r' + items.length, route: x.h, anchor: x.a, entry: x }; items.push(item); return { item, i: items.length - 1 }; }) });
    }
    return { kind, items, lead, groups, found: found.length };
  }, [q]);
}

function Palette({ close }: { close(): void }) {
  const ui = useUi();
  const nav = useNavigate();
  const r = useRouteId();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inp = useRef<HTMLInputElement>(null);
  const out = useRef<HTMLDivElement>(null);
  const { kind, items, lead, groups, found } = useResults(q);

  useLayoutEffect(() => { inp.current?.focus(); }, []); // focus before the next key press, so fast typing is not lost
  useEffect(() => { out.current?.querySelector('.sr-item.sel')?.scrollIntoView({ block: 'nearest' }); }, [sel, q]);

  const choose = (it: Item) => {
    if (it.tag) site.decodeTag = it.tag;
    if (it.lineNo) site.lineNo = it.lineNo;
    close();
    if (it.route === r && !it.anchor) { engine.render(); return; }
    nav({ pathname: pathOf(it.route), hash: it.anchor ? '#' + it.anchor : '' });
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(s + 1, items.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(s - 1, 0)); }
    else if (e.key === 'Enter' && items[sel]) { e.preventDefault(); choose(items[sel]); }
    else if (e.key === 'Escape') close();
  };
  const link = (it: Item, i: number, body: ReactNode, cls = '') => (
    <a key={it.key} className={`sr-item ${cls} ${i === sel ? 'sel' : ''}`} href={BASE + pathOf(it.route) + (it.anchor ? '#' + it.anchor : '')}
      onClick={e => { e.preventDefault(); choose(it); }}>{body}</a>
  );
  const type = (t: string) => { setQ(t); setSel(0); };

  return (
    <div className="sr-box" role="dialog" aria-modal="true" aria-label="Search the site">
      <div className="sr-top">
        <SearchIcon />
        <label className="sr" htmlFor="sr-in">Search the site</label>
        <input id="sr-in" ref={inp} type="search" placeholder="Search equipment, valves, tags, standards, lessons…" autoComplete="off" spellCheck={false}
          value={q} onChange={e => type(e.target.value)} onKeyDown={onKey} />
        <button type="button" className="sr-x" data-srclose onClick={close}>Close<kbd>Esc</kbd></button>
      </div>
      <div className="sr-out" role="listbox" ref={out}>
        {!q.trim() ? (
          <p className="sr-hint">Search {n(searchIndex().length)} pages, lessons, equipment, valves, fittings, standards, abbreviations and field-guide topics. Try{' '}
            {TRY.map(t => <Fragment key={t}><button type="button" data-try={t} onClick={() => { type(t); inp.current?.focus(); }}>{t}</button>{' '}</Fragment>)}
          </p>
        ) : (
          <>
            {items.slice(0, lead).map((it, i) => link(it, i, it.lineNo
              ? <><span className="sr-g">Line number decoder</span><b>Decode line number {kind.lineNo}</b></>
              : <><span className="sr-g">Tag decoder</span><b>Decode {kind.tag}</b></>, 'tagrow'))}
            {found ? groups.map(g => (
              <Fragment key={g.name}>
                <p className="sr-gh">{g.name}</p>
                {g.items.map(({ item, i }) => link(item, i, highlight(item.entry?.t ?? '', q)))}
              </Fragment>
            )) : (
              <p className="sr-hint">Nothing matches “{q}”. Check the spelling, or ask the assistant:{' '}
                <button type="button" data-askq={q} onClick={() => { close(); ui.setDrawerOpen(true); engine.mentor.ask(q); }}>Ask about “{q}”</button>
              </p>
            )}
          </>
        )}
      </div>
      <p className="sr-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></p>
    </div>
  );
}

export function SearchPalette() {
  const ui = useUi();
  const open = ui.searchOpen;
  const close = () => ui.setSearchOpen(false);
  useEffect(() => { document.body.classList.toggle('searchopen', open); }, [open]);
  return (
    <div id="search" className="sitesearch" hidden={!open} onClick={e => { if (e.target === e.currentTarget) close(); }}>
      {open && <Palette close={close} />}
    </div>
  );
}
