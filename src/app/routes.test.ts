import { describe, expect, test } from 'vitest';
import { ABOUT, allRoutes, counts, isRoute, pathOf, routeDescription, routeTitle, sections } from './routes.ts';
import { A } from '../engine/kernel.js';
import type { DataModel } from '../data/types.ts';

const D = A.data as DataModel;

describe('route catalogue', () => {
  const routes = allRoutes();
  test('every route is unique and has a title', () => {
    expect(new Set(routes).size).toBe(routes.length);
    expect(routes.filter(r => !routeTitle(r))).toEqual([]);
  });
  test('routes are safe as file names and URL paths', () => {
    expect(routes.filter(r => !/^[a-z0-9][a-z0-9_-]*$/.test(r))).toEqual([]);
  });
  test('every menu and "about" item is a real page', () => {
    const items = [...sections().flatMap(s => s.items.map(i => i[0])), ...ABOUT.map(a => a[0])];
    expect(items.filter(r => !isRoute(r))).toEqual([]);
  });
  test('descriptions fit a search result and read as sentences', () => {
    for (const r of routes) {
      const d = routeDescription(r);
      if (d === null) continue;
      expect(d.length, r).toBeLessThanOrEqual(160);
      expect(d, r).not.toMatch(/<|undefined|null|\s{2}/);
    }
  });
  test('unknown routes are rejected', () => {
    for (const r of ['', 'nope', 'equipment-nope', 'valve-', 'eqtype-x', 'vtype-x', 'toString', '__proto__', 'constructor']) expect(isRoute(r), r).toBe(false);
  });
  test('paths', () => {
    expect(pathOf('home')).toBe('/');
    expect(pathOf('piping')).toBe('/piping');
  });
  test('menu counts come from the data', () => {
    const lib = sections().find(s => s.id === 'libraries')!.items;
    expect(lib.find(i => i[0] === 'equipment')![2]).toMatch(/^\d{3} equipment types in \d+ families$/);
    expect(lib.find(i => i[0] === 'equipment')![2]).toContain(`in ${counts().fam} families`);
    expect(counts().fam).toBe(new Set(D.eqCatalog.map(e => e.fam)).size);
    expect(sections().find(s => s.id === 'learn')!.items[0][2]).toMatch(/^[A-Z][a-z]+ modules/);
  });
});
