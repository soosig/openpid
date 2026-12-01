/* Which component renders each route. Pages written in React are listed in REACT_PAGES; every other route is
   rendered by its engine (EnginePage). */
import type { ComponentType } from 'react';
import { useOutletContext } from 'react-router';
import { isRoute } from './site.ts';
import { Home } from '../pages/Home.tsx';
import { Project } from '../pages/Project.tsx';
import { NotFound } from '../pages/NotFound.tsx';
import { EnginePage } from '../pages/EnginePage.tsx';

const REACT_PAGES: Record<string, ComponentType> = {
  home: Home,
  project: Project,
};

export function PageFor({ route }: { route: string }) {
  const { renderKey } = useOutletContext<{ renderKey: number }>();
  if (!isRoute(route)) return <NotFound />;
  const Page = REACT_PAGES[route];
  const key = `${route}:${renderKey}`;
  return Page ? <Page key={key} /> : <EnginePage key={key} route={route} />;
}
