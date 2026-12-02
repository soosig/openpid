/* The site shell: header, menus, breadcrumbs, page outlet, "On this page" rail, footer, search, assistant and modal.
   It also takes over the global behaviours of the original router: hand-offs between pages, links written as
   '#route' inside engine-rendered HTML, old '#route' addresses, and focus and scroll on navigation. */
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { engine } from '../engine/index.ts';
import { config } from '../config.ts';
import { Header } from '../components/Header.tsx';
import { MobileNav } from '../components/MobileNav.tsx';
import { Breadcrumbs } from '../components/Breadcrumbs.tsx';
import { Footer } from '../components/Footer.tsx';
import { SearchPalette } from '../components/SearchPalette.tsx';
import { OnThisPage } from '../components/OnThisPage.tsx';
import { AssistantDrawer } from '../components/AssistantDrawer.tsx';
import { isRoute, pathOf, routeTitle, sectionOwner, setUiHooks, site } from './site.ts';
import { routeIdOf, useUi } from './ui-state.tsx';
import { useGlobalHandlers } from './global-handlers.ts';

export function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const ui = useUi();
  const route = routeIdOf(location.pathname);
  const title = routeTitle(route) ?? 'Page not found';
  const [renderKey, setRenderKey] = useState(0);
  const rerender = useCallback(() => setRenderKey(k => k + 1), []);

  /* services the engines call */
  const go = useCallback((r: string, anchor?: string | null, search = '') => navigate({ pathname: pathOf(r), search, hash: anchor ? '#' + encodeURIComponent(anchor) : '' }), [navigate]);
  useEffect(() => {
    engine.render = rerender;
    engine.openMentor = () => ui.setDrawerOpen(true);
    (engine as unknown as { navigate: (r: string) => void }).navigate = r => go(r);
    setUiHooks({ closeMenus: ui.closeMenus, openSearch: () => { ui.closeMenus(); ui.setSearchOpen(true); } });
  }, [ui, go, rerender]);

  /* old addresses (#route, #section) and section links: open the right page, then scroll to the section */
  const resolveHash = useCallback((hash: string, replace: boolean) => {
    const id = decodeURIComponent(hash.replace(/^#/, '')); if (!id) return false;
    if (isRoute(id)) { navigate(pathOf(id), { replace }); return true; }
    const owner = sectionOwner(id);
    if (owner && owner !== routeIdOf(window.location.pathname.slice(import.meta.env.BASE_URL.length - 1))) { navigate({ pathname: pathOf(owner), hash: '#' + id }, { replace }); return true; }
    return false;
  }, [navigate]);
  useEffect(() => {
    resolveHash(window.location.hash, true);
    const onHash = () => resolveHash(window.location.hash, true);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [resolveHash]);

  useGlobalHandlers({ go, route, ui, rerender });

  /* after each navigation: title, context for the assistant, last visited page, scroll and focus */
  useLayoutEffect(() => {
    document.title = route === 'home' ? `${config.site.name}: ${config.site.tagline}` : `${title} · ${config.site.name}`;
    document.body.dataset.route = route;
    ui.closeMenus();
    if (document.getElementById('modal')?.hidden === false) engine.ui.closeModal(); // a link in a dialog opened another page
    engine.setCtx({ route, routeTitle: title, module: route.startsWith('module-') ? title.replace(/^Module \d+: /, '') : null, lesson: null, element: null, step: null, quiz: null, tag: route === 'decoder' ? 'LSHH-305' : null });
    if (!['home', 'dashboard', 'preferences', 'privacy', 'about', 'credits', 'architecture'].includes(route) && isRoute(route)) engine.store.update(s => { s.last = route; });
    const anchor = decodeURIComponent(location.hash.replace(/^#/, '')) || site.goAnchor;
    site.goAnchor = null;
    if (anchor) {
      setTimeout(() => {
        const el = document.getElementById(anchor);
        if (!el) return;
        if (el.tagName === 'DETAILS') (el as HTMLDetailsElement).open = true;
        const d = el.closest('details'); if (d) d.open = true;
        el.scrollIntoView({ block: 'start' }); el.classList.add('flash');
      }, 120);
      return;
    }
    window.scrollTo(0, 0);
    const h = document.querySelector<HTMLElement>('#view h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route, location.hash, location.search, renderKey]);

  useEffect(() => { document.documentElement.classList.toggle('rm', !!engine.store.state.settings.reduceMotion); }, []);
  useEffect(() => { document.body.classList.toggle('megaopen', !!ui.mega); document.body.classList.toggle('navopen', ui.navOpen); }, [ui.mega, ui.navOpen]);

  return (
    <>
      <a className="skip" href="#view" onClick={e => { e.preventDefault(); document.getElementById('view')?.focus(); }}>Skip to content</a>
      <Header />
      <MobileNav />
      <div className="site">
        <Breadcrumbs route={route} title={title} />
        <div className="frame">
          <main id="view" tabIndex={-1}><Outlet context={{ renderKey }} /></main>
          <OnThisPage route={route} version={renderKey} />
        </div>
      </div>
      <Footer />
      <SearchPalette />
      <AssistantDrawer />
      <div id="modal" className="modal" hidden />
    </>
  );
}
