import { Link } from 'react-router';
import { config } from '../config.ts';
import { ABOUT, locate, pathOf, sections } from '../app/site.ts';
import { useRouteId, useUi } from '../app/ui-state.tsx';
import { useProgressSummary } from '../hooks/useProgress.ts';
import { SearchIcon, SectionMark } from './Marks.tsx';

export function MobileNav() {
  const r = useRouteId();
  const ui = useUi();
  const sum = useProgressSummary();
  const open = locate(r)?.sec?.id;
  const cur = (id: string) => (r === id ? { 'aria-current': 'page' as const } : {});
  return (
    <nav id="mnav" className="mnav" aria-label="Site menu">
      <div className="mnav-in">
        <button type="button" className="searchbtn wide" data-search onClick={() => { ui.closeMenus(); ui.setSearchOpen(true); }}>
          <SearchIcon /><span>Search the site</span>
        </button>
        {sections().map(s => (
          <details key={`${s.id}-${r}`} open={open === s.id}>
            <summary><SectionMark id={s.id} />{s.label}</summary>
            <ul>
              {s.items.map(i => <li key={i[0]}><Link to={pathOf(i[0])} {...cur(i[0])} onClick={ui.closeMenus}>{i[1]}<span>{i[2]}</span></Link></li>)}
              {s.id === 'learn' && sum.mods.map(x => (
                <li key={x.m.id} className="sub"><Link to={pathOf(x.m.id)} {...cur(x.m.id)} onClick={ui.closeMenus}><span className="mono">{String(x.m.no).padStart(2, '0')}</span> {x.m.title}</Link></li>
              ))}
            </ul>
          </details>
        ))}
        <p className="mnav-foot">
          {ABOUT.map(a => <Link key={a[0]} to={pathOf(a[0])} onClick={ui.closeMenus}>{a[1]}</Link>)}
          {config.site.repo && <a href={config.site.repo} target="_blank" rel="noopener">GitHub</a>}
        </p>
      </div>
    </nav>
  );
}
