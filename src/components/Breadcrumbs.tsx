import { Link } from 'react-router';
import { locate, pathOf } from '../app/site.ts';

export function Breadcrumbs({ route, title }: { route: string; title: string }) {
  if (route === 'home') return <div id="crumbs" />;
  const loc = locate(route);
  const parts: [string, string][] = [['home', 'Home']];
  if (loc?.sec) parts.push([loc.sec.items[0][0], loc.sec.label]);
  if (loc?.child) parts.push([loc.item[0], loc.item[1]]);
  return (
    <div id="crumbs">
      <nav className="crumbs-bar" aria-label="Breadcrumb">
        <ol>
          {parts.map(p => <li key={p[0] + p[1]}><Link to={pathOf(p[0])}>{p[1]}</Link></li>)}
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
    </div>
  );
}
