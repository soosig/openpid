/* Shared UI state for the shell: menus, mobile navigation, search palette and the assistant drawer. */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';

export interface UiState {
  mega: string | null; setMega(id: string | null): void;
  navOpen: boolean; setNavOpen(o: boolean): void;
  searchOpen: boolean; setSearchOpen(o: boolean): void;
  drawerOpen: boolean; setDrawerOpen(o: boolean): void;
  closeMenus(): void;
}

const Ctx = createContext<UiState | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [mega, setMega] = useState<string | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const value = useMemo<UiState>(() => ({
    mega, setMega, navOpen, setNavOpen, searchOpen, setSearchOpen, drawerOpen, setDrawerOpen,
    closeMenus: () => { setMega(null); setNavOpen(false); },
  }), [mega, navOpen, searchOpen, drawerOpen]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUi() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useUi must be used inside UiProvider');
  return v;
}

/** The current route id: '' and '/' are 'home'; '/piping' is 'piping'. */
export function useRouteId() {
  const { pathname } = useLocation();
  return routeIdOf(pathname);
}
export const routeIdOf = (pathname: string) => decodeURIComponent(pathname.replace(/^\/+|\/+$/g, '')) || 'home';
