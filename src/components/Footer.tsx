import { Link } from 'react-router';
import { config } from '../config.ts';
import { ABOUT, pathOf, sections } from '../app/site.ts';
import { BrandMark } from './Marks.tsx';

/** Author and project links that are set in config.ts (empty ones are hidden). */
export const profileLinks = (): [string, string][] => {
  const au = config.author, si = config.site;
  return ([['GitHub repository', si.repo], ['GitHub profile', au.github], ['LinkedIn', au.linkedin], ['Website', au.website], ['Email', au.email ? 'mailto:' + au.email : '']] as [string, string][])
    .filter(l => l[1]);
};

export function Footer({ hidden }: { hidden?: boolean }) {
  const links = profileLinks();
  return (
    <footer id="sitefoot" className="sitefoot" hidden={hidden}>
      <div className="foot-in">
        <div className="foot-brand">
          <BrandMark />
          <p>{config.site.tagline}.</p>
          {config.author.name && <p>Designed and built by <Link to="/project">{config.author.name}</Link>.</p>}
          {links.length > 0 && <p className="foot-links">{links.map(l => <a key={l[0]} href={l[1]} {...(l[1].startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>{l[0]}</a>)}</p>}
        </div>
        {sections().map(s => (
          <div key={s.id}><p className="foot-h">{s.label}</p><ul>{s.items.map(i => <li key={i[0]}><Link to={pathOf(i[0])}>{i[1]}</Link></li>)}</ul></div>
        ))}
        <div><p className="foot-h">Project</p><ul>{ABOUT.map(a => <li key={a[0]}><Link to={pathOf(a[0])}>{a[1]}</Link></li>)}</ul></div>
      </div>
      <div className="foot-base"><p>Reference and educational use only. Sample drawings are not for construction or operation; your project's standards and legend always govern. Third-party symbols: draw.io P&amp;ID stencils (Apache-2.0), Equinor engineering symbols (MIT).</p></div>
    </footer>
  );
}
