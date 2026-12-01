import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import { config } from '../config.ts';
import { locate, pathOf, sections } from '../app/site.ts';
import { useRouteId, useUi } from '../app/ui-state.tsx';
import { useProgressSummary } from '../hooks/useProgress.ts';
import { BrandMark, GitHubIcon, SearchIcon, SectionMark } from './Marks.tsx';

export function Header() {
  const r = useRouteId();
  const ui = useUi();
  const sum = useProgressSummary();
  const loc = locate(r);
  const secs = sections();
  const ref = useRef<HTMLElement>(null);

  /* close the open menu on a click outside it or on Escape (focus returns to its button) */
  useEffect(() => {
    if (!ui.mega) return;
    const onClick = (e: MouseEvent) => { const t = e.target as Element; if (!t.closest('.mega') && !t.closest('[data-mega]')) ui.setMega(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { const id = ui.mega; ui.setMega(null); ref.current?.querySelector<HTMLButtonElement>(`[data-mega="${id}"]`)?.focus(); } };
    document.addEventListener('click', onClick); document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, [ui]);

  const cur = (id: string) => (r === id ? { 'aria-current': 'page' as const } : {});
  return (
    <header id="hdr" className="hdr" ref={ref}>
      <div className="hdr-in">
        <BrandMark />
        <nav className="topnav" aria-label="Main">
          {secs.map(s => (
            <button key={s.id} type="button" className={`tn ${loc?.sec?.id === s.id ? 'cur' : ''}`} aria-expanded={ui.mega === s.id} aria-controls={`mega-${s.id}`} data-mega={s.id}
              onClick={() => ui.setMega(ui.mega === s.id ? null : s.id)}>
              {s.label}<svg viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" /></svg>
            </button>
          ))}
          <Link className={`tn tnl ${r === 'project' ? 'cur' : ''}`} to="/project">About</Link>
        </nav>
        <button type="button" className="searchbtn" data-search onClick={() => { ui.closeMenus(); ui.setSearchOpen(true); }}>
          <SearchIcon /><span>Search</span><kbd>Ctrl K</kbd>
        </button>
        {config.site.repo && <a className="ghbtn" href={config.site.repo} target="_blank" rel="noopener" aria-label="Source code on GitHub"><GitHubIcon /><span>GitHub</span></a>}
        <button id="mentorbtn" type="button" aria-controls="drawer" className="mentorbtn" onClick={() => ui.setDrawerOpen(!ui.drawerOpen)}>
          <span className="lg">Ask the assistant</span><span className="smv">Assistant</span>
        </button>
        <button id="menubtn" type="button" aria-controls="mnav" aria-expanded={ui.navOpen} className="menubtn" onClick={() => { ui.setMega(null); ui.setNavOpen(!ui.navOpen); }}>
          <span></span><span></span><span></span><b className="sr">Menu</b>
        </button>
      </div>
      {secs.map(s => (
        <div key={s.id} className="mega" id={`mega-${s.id}`} role="region" aria-label={s.label} hidden={ui.mega !== s.id}>
          <div className="mega-in">
            <div className="mega-lead"><SectionMark id={s.id} /><p className="mega-t">{s.label}</p><p>{s.intro}</p></div>
            <ul className="mega-list">
              {s.items.map(i => <li key={i[0]}><Link to={pathOf(i[0])} {...cur(i[0])} onClick={ui.closeMenus}><b>{i[1]}</b><span>{i[2]}</span></Link></li>)}
            </ul>
            {s.id === 'learn' && (
              <div className="mega-mods"><p className="mega-t">Modules</p>
                <ol>{sum.mods.map(x => (
                  <li key={x.m.id}><Link to={pathOf(x.m.id)} {...cur(x.m.id)} onClick={ui.closeMenus}>
                    <span className="mono">{String(x.m.no).padStart(2, '0')}</span>{x.m.title}{x.st.complete && <i className="ok" aria-label="complete">✓</i>}
                  </Link></li>
                ))}</ol>
              </div>
            )}
          </div>
        </div>
      ))}
    </header>
  );
}
