import { describe, expect, test } from 'vitest';
import { engine } from './index.ts';
import { arrowHead, audit, centreFor, fitDash, lenOf, placement, sheet, trimEnd } from './drawkit.js';
import { heroDrawing } from './hero.js';

describe('drawing kit', () => {
  test('a placed symbol maps its own points the way symAt draws them', () => {
    /* hdrum is 200 × 90; fitted into 170 × 77 it scales by 0.85 and stays centred */
    const p = placement('hdrum', 170, 130, 170, 77);
    expect(p.s).toBe(0.85);
    expect(p.at(100, 45)).toEqual([170, 130]);
    expect(p.at(100, 2)).toEqual([170, 93.45]);
    /* a quarter turn is exact */
    expect(placement('x_orifice', 0, 0, 48, 24, 90).at(46, 12)).toEqual([0, 22]);
  });
  test('a symbol can be pinned by one of its own points', () => {
    const [cx, cy] = centreFor('v_globe_diaph_fFC', 36, 36, 0, 24, 36, 470, 250);
    expect(placement('v_globe_diaph_fFC', cx, cy, 36, 36).at(24, 36)).toEqual([470, 250]);
  });
  test('dashes are fitted so a dashed line starts and ends on a dash', () => {
    for (const L of [21, 29, 36, 57.5, 140]) {
      const [d, g] = fitDash(L), n = Math.round((L + g) / (d + g));
      expect(n * d + (n - 1) * g).toBeCloseTo(L, 2);
      expect(d / g).toBeCloseTo(1.5, 2);
    }
  });
  test('an arrowhead sits with its tip on the end of the line', () => {
    expect(arrowHead([0, 0], [10, 0], 7, 3)).toBe('M10 0 L3 3 L3 -3 Z');
    expect(trimEnd([[0, 0], [0, 20], [30, 20]], 7)).toEqual([[0, 0], [0, 20], [23, 20]]);
    expect(lenOf([[0, 0], [0, 20], [30, 20]])).toBe(50);
  });
  test('lines are drawn between connection points and refuse sloping runs', () => {
    const S = sheet('test');
    const a = S.sym('A', 'eq_valve', 100, 100, 48, 24), b = S.sym('B', 'eq_valve', 200, 140, 48, 24);
    const l = S.line('pipe', a.p('E'), b.p('W'));
    expect(l.pts).toEqual([[119, 100], [181, 100], [181, 140]]);
    expect([a.p('E').x, b.p('W').x]).toEqual([119, 181]);
    expect(() => S.line('pipe', a.p('W'), b.p('E'), { via: [[10, 10]] })).toThrow(/sloping/);
  });
  test('the audit finds loose ends, unused nozzles and wrong line types', () => {
    const S = sheet('bad');
    const drum = S.sym('D', 'hdrum', 200, 200, 200, 90), v = S.sym('V', 'eq_valve', 400, 100, 48, 24);
    const lt = S.inst('LT', 300, 120, 15, 'field'), lic = S.inst('LIC', 360, 160, 15, 'dcs'), fic = S.inst('FIC', 420, 160, 15, 'dcs');
    S.line('pipe', drum.p('N'), v.p('W'), { steps: 'V60' });
    S.line('elec', drum.p('E'), lt.p('S'));                           // a signal to the process
    S.line('elec', lic.p('E'), fic.p('W'));                            // two DCS functions joined by a wire
    S.line('conn', lt.p('E'), lic.p('W'), { steps: 'H330' });          // a process connection between two instruments
    const issues = audit(S.net).join('\n');
    expect(issues).toMatch(/D \(hdrum\) port N2 is not connected/);
    expect(issues).toMatch(/D \(hdrum\) port S is not connected/);
    expect(issues).toMatch(/V \(eq_valve\) port E is not connected/);
    expect(issues).toMatch(/elec elec2 .*never to the process/);
    expect(issues).toMatch(/elec elec3 .*software link, not a wired signal/);
    expect(issues).toMatch(/conn conn4 .*joins one field instrument to the process/);
  });
});

describe('teaching drawings are built from connection points', () => {
  test('home page drawing', () => {
    const h = heroDrawing();
    expect(audit(h.net)).toEqual([]);
    const t = (type: string) => h.net.lines.filter((l: { type: string }) => l.type === type).length;
    expect([t('conn'), t('elec'), t('soft'), t('tag')]).toEqual([2, 3, 1, 1]);
  });
  test.each(['flow', 'pressure', 'temperature', 'level'])('lesson loop: %s', k => {
    const d = (engine.ui as unknown as { loopDrawing: (k: string) => { net: unknown } }).loopDrawing(k);
    expect(audit(d.net)).toEqual([]);
  });
  test('simulator', () => {
    const d = (engine as unknown as { sim: { drawing: () => { net: unknown } } }).sim.drawing();
    expect(audit(d.net)).toEqual([]);
  });
  test('field guide incident drawings, as found and corrected', () => {
    const F = (engine as unknown as { fieldGuide: { cases: string[]; drawing: (id: string, on: boolean) => { net: unknown } } }).fieldGuide;
    expect(F.cases.length).toBe(6);
    for (const id of F.cases) for (const on of [false, true]) expect(audit(F.drawing(id, on).net)).toEqual([]);
  });
  test('control valve station and piping configuration sketches', () => {
    const E = engine as unknown as { ui: { cvStation: () => { net: unknown } }; lib: { cfgDrawing: (k: string, id: string) => { net: unknown } }; data: { piping: { config: string[][] } } };
    expect(audit(E.ui.cvStation().net)).toEqual([]);
    expect(E.data.piping.config.length).toBe(18);
    for (const c of E.data.piping.config) expect(audit(E.lib.cfgDrawing(c[3], c[0]).net), c[0]).toEqual([]);
  });
});
