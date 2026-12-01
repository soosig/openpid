import { describe, expect, test } from 'vitest';
import { A } from '../engine/kernel.js';
import './index.js';
import type { DataModel } from './types.ts';

const D = A.data as DataModel & Record<string, any>;
const ids = (xs: { id: string }[]) => xs.map(x => x.id);
const dupes = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);

describe('reference data', () => {
  test('catalogue ids are unique', () => {
    for (const [name, list] of [['eqCatalog', D.eqCatalog], ['valveCatalog', D.valveCatalog], ['equipment', D.equipment], ['valves', D.valves], ['modules', D.modules]] as const) expect(dupes(ids(list as { id: string }[])), name).toEqual([]);
    expect(dupes(D.abbr.map(a => a[0] + '|' + a[1]))).toEqual([]);
  });
  test('every equipment type belongs to a known family', () => {
    expect(D.eqCatalog.filter(e => !D.eqFamilies[e.fam]).map(e => e.id)).toEqual([]);
  });
  test('every valve design fills every field and comparison row', () => {
    const fields = (D.valveFields as [string][]).map(f => f[0]);
    expect(D.valveCatalog.filter(v => fields.some(k => !(v as any)[k]) || v.cmp.length !== D.valveCmpRows.length).map(v => v.id)).toEqual([]);
  });
  test('quiz answers point at an option', () => {
    for (const m of D.modules) for (const q of m.quiz) expect(Number(q.a), m.id).toBeLessThan(q.o!.length);
  });
  test('glossary links lead to pages', () => {
    const ok = (r: string) => D.modules.some(m => m.id === r) || D.equipment.some(e => 'equipment-' + e.id === r) || D.valves.some(v => 'valve-' + v.id === r) || ['legend', 'glossary'].includes(r);
    expect(D.glossary.filter(g => !ok(g[2])).map(g => g[0])).toEqual([]);
  });
  test('field-guide sources are https links to legal sources', () => {
    const urls = [...D.fieldGuide.cases.flatMap(c => c.src), ...D.fieldGuide.topics.flatMap(t => t.src)].map(s => s[1]);
    expect(urls.length).toBeGreaterThan(30);
    expect(urls.filter(u => !/^https:\/\//.test(u))).toEqual([]);
    expect(urls.filter(u => /pdfcoffee|scribd|epdf|kupdf|idoc\.pub|dokumen\.pub/i.test(u))).toEqual([]);
  });
  test('incident facts checked against the CSB reports stay corrected', () => {
    const what = Object.fromEntries(D.fieldGuide.cases.map(c => [c.id, c.what]));
    expect(what.bp).toContain('1975');
    expect(what.formosa).toContain('D310');
    expect(what.loylange).toContain('three members of the public');
  });
});
