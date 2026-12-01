/* "On this page" rail: built from the page's section headings once the page has rendered. */
import { useEffect, useState } from 'react';
import { engine } from '../engine/index.ts';
import { railItems } from '../app/rail.ts';

export function OnThisPage({ route, version }: { route: string; version: number }) {
  const [items, setItems] = useState<[string, string][]>([]);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    let obs: IntersectionObserver | null = null;
    const raf = requestAnimationFrame(() => {
      const list = railItems(document.getElementById('view'), route);
      if (!list.length) { setItems([]); return; }
      setItems(list);
      obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-90px 0px -70% 0px' });
      list.forEach(i => { const el = document.getElementById(i[0]); if (el) obs!.observe(el); });
    });
    return () => { cancelAnimationFrame(raf); obs?.disconnect(); };
  }, [route, version]);

  useEffect(() => { document.body.classList.toggle('has-rail', items.length > 0); }, [items]);

  const go = (id: string) => {
    if (id === 'top') { window.scrollTo({ top: 0, behavior: engine.reducedMotion() ? 'auto' : 'smooth' }); return; }
    const el = document.getElementById(id);
    if (el) { const far = Math.abs(el.getBoundingClientRect().top) > 2500; el.scrollIntoView({ behavior: engine.reducedMotion() || far ? 'auto' : 'smooth', block: 'start' }); }
  };
  return (
    <aside id="onpage" className="onpage" aria-label="On this page">
      {items.length > 0 && <>
        <p className="op-h">On this page</p>
        <ol>{items.map(i => <li key={i[0]}><a href={'#' + i[0]} data-op={i[0]} className={active === i[0] ? 'on' : undefined} onClick={e => { e.preventDefault(); go(i[0]); }}>{i[1]}</a></li>)}</ol>
        <a href="#top" data-op="top" className="op-top" onClick={e => { e.preventDefault(); go('top'); }}>Back to top</a>
      </>}
    </aside>
  );
}
