/* Which component renders each route. Pages written in React are listed in REACT_PAGES; every other route is
   rendered by its engine (EnginePage). */
import { lazy, Suspense, type ComponentType } from 'react';
import { useOutletContext } from 'react-router';
import { isRoute } from './site.ts';
import { Home } from '../pages/Home.tsx';
import { Project } from '../pages/Project.tsx';
import { NotFound } from '../pages/NotFound.tsx';
import { EnginePage } from '../pages/EnginePage.tsx';

const REACT_PAGES: Record<string, ComponentType> = {
  home: Home,
  project: Project,
  identify: lazy(() => import('../pages/Identify.tsx')), // loaded with its image processing only when opened
};

export function PageFor({ route }: { route: string }) {
  const { renderKey } = useOutletContext<{ renderKey: number }>();
  if (!isRoute(route)) return <NotFound />;
  const Page = REACT_PAGES[route];
  const key = `${route}:${renderKey}`;
  return Page ? <Suspense fallback={<p className="loading">Loading…</p>}><Page key={key} /></Suspense> : <EnginePage key={key} route={route} />;
}
