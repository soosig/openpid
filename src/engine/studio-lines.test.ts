import { describe, expect, test } from 'vitest';
import { engine } from './index.ts';

/* eslint-disable @typescript-eslint/no-explicit-any */
const S = (engine as unknown as { studio: any }).studio;
type End = { id: string; px: number; py: number };

/** A small drawing: a tank, a valve with an actuator, an orifice plate and the usual instruments. */
function drawing() {
  const d = S.newProject('LINE TYPES');
  const it = (id: string, key: string, x: number, y: number, extra = {}) => { const o = { id, key, x, y, rot: 0, s: 1, flip: false, tag: '', desc: '', ...extra }; d.items.push(o); return o; };
  const inst = (id: string, x: number, y: number, letters: string, shape = 'discrete', loc = 'field') => it(id, 'inst', x, y, { inst: { letters, loop: '1', suffix: '', shape, loc } });
  const items = {
    tank: it('tank', 'tank', 200, 300, { tag: 'TK-1' }), pump: it('pump', 'eq_pump', 400, 400, { tag: 'P-1' }), fv: it('fv', 'v_globe_diaph_fFC', 600, 300, { letters: 'FV', loop: '1' }),
    fe: it('fe', 'x_orifice', 500, 300, { letters: 'FE', loop: '1' }), lt: inst('lt', 320, 200, 'LT'), ft: inst('ft', 500, 200, 'FT'), lic: inst('lic', 320, 100, 'LIC', 'shared', 'primary'),
    fic: inst('fic', 600, 100, 'FIC', 'shared', 'primary'), hs: inst('hs', 400, 200, 'HS'), il: inst('il', 700, 100, 'I', 'interlock', 'primary'), feb: inst('feb', 700, 300, 'FE'),
  };
  const end = (id: string, n: string): End => { const o = d.items.find((i: any) => i.id === id), p = S.ports(o).find((q: any) => q.n === n); return { id, px: p.px, py: p.py }; };
  const line = (type: string, a: End, b: End, id = `${type}-${d.lines.length}`) => { d.lines.push({ id, type, pts: [S.endPoint(d, a), S.endPoint(d, b)], a, b, arrow: S.LT[type].cat === 'signal' ? 'end' : 'none', des: {}, showLabel: false, cable: '', props: {} }); return id; };
  return { d, items, end, line };
}

describe('what a line joins', () => {
  test('each end is classified by what it is attached to', () => {
    const { d, end } = drawing(), k = (id: string, n: string) => S.endKind(d, end(id, n));
    expect([k('lt', 'W'), k('lic', 'S'), k('hs', 'S'), k('il', 'W'), k('feb', 'W')]).toEqual(['sensor', 'function', 'device', 'logic', 'element']);
    expect([k('tank', 'E'), k('pump', 'W'), k('fe', 'W'), k('fv', 'W'), k('fv', 'A')]).toEqual(['equipment', 'equipment', 'element', 'process', 'actuator']);
  });
  test('the line type follows from the two ends', () => {
    const { d, end } = drawing(), t = (type: string, a: End, b: End) => S.lineTypeFor(d, type, a, b)?.type ?? null;
    expect(t('electric', end('lt', 'W'), end('tank', 'E'))).toBe('procconn');    // transmitter to vessel: a process connection
    expect(t('electric', end('ft', 'S'), end('fe', 'W'))).toBe('procconn');      // transmitter to orifice plate
    expect(t('process', end('tank', 'E'), end('lt', 'W'))).toBe('procconn');     // a pipe does not run into an instrument
    expect(t('procconn', end('lt', 'N'), end('lic', 'S'))).toBe('electric');     // transmitter to controller: a signal
    expect(t('electric', end('lic', 'E'), end('fic', 'W'))).toBe('data');       // controller to controller in the DCS: software link
    expect(t('electric', end('fic', 'S'), end('fv', 'A'))).toBeNull();           // controller to actuator: a wired signal
    expect(t('electric', end('lt', 'N'), end('lic', 'S'))).toBeNull();
    expect(t('electric', end('hs', 'S'), end('pump', 'W'))).toBeNull();          // a hand switch may start a pump
    expect(t('data', end('lic', 'E'), end('fic', 'W'))).toBeNull();
    expect(t('procconn', end('tank', 'E'), end('lt', 'W'))).toBeNull();
  });
});

describe('rule checks on line types', () => {
  test('wrong line types are reported, right ones are not', () => {
    const { d, end, line } = drawing();
    const bad = [line('electric', end('lt', 'W'), end('tank', 'E')), line('procconn', end('ft', 'N'), end('fic', 'W')), line('electric', end('lic', 'E'), end('fic', 'N')), line('electric', end('fic', 'E'), end('fv', 'W'))];
    const good = [line('procconn', end('fe', 'W'), end('ft', 'S')), line('electric', end('lt', 'N'), end('lic', 'S')), line('electric', end('fic', 'S'), end('fv', 'A')), line('data', end('lic', 'W'), end('il', 'W')), line('electric', end('hs', 'S'), end('pump', 'W'))];
    const codes = (id: string) => S.check(d).filter((c: any) => c.ref.id === id).map((c: any) => c.code);
    expect(codes(bad[0])).toContain('line-type');
    expect(codes(bad[1])).toContain('line-type');
    expect(codes(bad[2])).toContain('line-type');
    expect(codes(bad[3])).toContain('sig-to-process');
    for (const id of good) expect(codes(id).filter((c: string) => ['line-type', 'sig-to-process', 'sig-to-pipe', 'conn-no-inst'].includes(c))).toEqual([]);
  });
  test('a signal without an arrow is noted', () => {
    const { d, end, line } = drawing(), id = line('electric', end('lt', 'N'), end('lic', 'S'));
    d.lines.find((l: any) => l.id === id).arrow = 'none';
    expect(S.check(d).filter((c: any) => c.ref.id === id).map((c: any) => c.code)).toContain('sig-arrow');
  });
  test('new drawings use the ISA-style signal conventions, and the sample drawing passes the line-type checks', () => {
    const d = S.newProject();
    expect(d.config.convention).toBe('isa');
    expect(d.config.lines.data.marks).toBe('o');
    expect(d.config.lines.pneumatic.marks).toBe('slash');
    const s = S.ui.sample(), c = S.check(s);
    expect(c.filter((x: any) => ['line-type', 'sig-to-process', 'sig-to-pipe', 'conn-no-inst', 'sig-arrow', 'cv-nosignal'].includes(x.code))).toEqual([]);
    expect(s.lines.filter((l: any) => l.type === 'data').length).toBe(1);
    expect(s.lines.filter((l: any) => S.LT[l.type].cat === 'signal').every((l: any) => l.arrow === 'end')).toBe(true);
  });
});
