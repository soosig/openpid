/* Writes the static HTML around the single-page app, so every page has a real address:
   - one <route>.html per page (GitHub Pages serves /openpid/piping from piping.html with status 200), each with its
     own title, description and canonical link, for search engines and link previews;
   - 404.html for any other address (the app then shows its "Page not found" page);
   - sitemap.xml listing every page, when config.site.liveUrl is set.
   Run by the Vite build (vite.config.ts): node scripts/prerender.ts <outDir> <base> */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { allRoutes, routeDescription, routeTitle } from '../src/app/routes.ts';
import { config } from '../src/config.ts';

const [outDir = 'dist'] = process.argv.slice(2);
const template = readFileSync(path.join(outDir, 'index.html'), 'utf8');
const site = config.site;
const live = site.liveUrl ? site.liveUrl.replace(/\/?$/, '/') : '';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const setMeta = (html: string, attr: 'name' | 'property', key: string, value: string) =>
  html.replace(new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`), (_m, a: string, b: string) => a + esc(value) + b);

function page(title: string, desc: string | null, url: string | null, extraHead = '') {
  let h = template.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  h = setMeta(h, 'property', 'og:title', title);
  if (desc) { h = setMeta(h, 'name', 'description', desc); h = setMeta(h, 'property', 'og:description', desc); }
  const head = [url && `<link rel="canonical" href="${esc(url)}" />`, url && `<meta property="og:url" content="${esc(url)}" />`, extraHead].filter(Boolean).join('\n    ');
  return head ? h.replace('</head>', `  ${head}\n  </head>`) : h;
}

const routes = allRoutes();
let written = 0;
for (const r of routes) {
  const title = r === 'home' ? `${site.name}: ${site.tagline}` : `${routeTitle(r)} · ${site.name}`;
  const url = live ? live + (r === 'home' ? '' : r) : null;
  writeFileSync(path.join(outDir, r === 'home' ? 'index.html' : `${r}.html`), page(title, routeDescription(r), url));
  written++;
}
writeFileSync(path.join(outDir, '404.html'), page(`Page not found · ${site.name}`, null, null, '<meta name="robots" content="noindex" />'));

if (live) {
  const urls = routes.map(r => `  <url><loc>${esc(live + (r === 'home' ? '' : r))}</loc></url>`).join('\n');
  writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}
console.log(`static pages: ${written} pages, 404.html${live ? ', sitemap.xml' : ''}`);
