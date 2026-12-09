/* Drafting in the studio the way a user does (palette clicks, clicks on connection points, drags, keys), checking that
   lines attach, leave and enter connections in line, stay square, keep clear of symbols, and that tags and line
   numbers stay clear of lines. */
import { test, expect, type Page } from '@playwright/test';
import { openSite } from './helpers.ts';

test.describe.configure({ mode: 'serial' });
let page: Page, errors: string[], close: () => Promise<void>;
test.beforeAll(async ({ browser }) => {
  ({ page, errors, close } = await openSite(browser, { width: 1600, height: 1000, route: 'studio' }));
  await page.waitForFunction(() => !!A.studio?.ui?.state?.svg);
  await page.click('[data-menu="project"]'); await page.click('[data-pj="new"]'); await page.waitForTimeout(150);
  await view(100, 100, 1100);
});
test.afterAll(() => close());

type Pt = [number, number];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ev = (fn: (a: any) => any, arg: any): Promise<any> => page.evaluate(fn, arg);
const scr = (x: number, y: number): Promise<Pt> => ev(([x, y]: Pt) => { const m = A.studio.ui.state.svg.getScreenCTM(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] as Pt; }, [x, y] as Pt);
async function view(x: number, y: number, w: number) { await ev(([x, y, w]: number[]) => { const st = A.studio.ui.state, r = st.canvas.getBoundingClientRect(); st.vb = { x, y, w, h: w * r.height / r.width }; st.svg.setAttribute('viewBox', `${x} ${y} ${w} ${st.vb.h}`); }, [x, y, w]); }
async function click(x: number, y: number) { const [a, b] = await scr(x, y); await page.mouse.click(a, b); await page.waitForTimeout(30); }
async function drag(x0: number, y0: number, x1: number, y1: number) { const [a, b] = await scr(x0, y0), [c, d] = await scr(x1, y1); await page.mouse.move(a, b); await page.mouse.down(); await page.mouse.move(c, d, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(60); }
async function place(key: string, x: number, y: number) {
  await page.fill('#st-psearch', ''); await page.selectOption('#st-pcat', '');
  const tile = page.locator(`.st-ptile[data-key="${key}"]`); await tile.scrollIntoViewIfNeeded(); await tile.click(); await click(x, y);
  return ev(() => A.studio.ui.state.doc.items.at(-1).id, 0) as Promise<string>;
}
async function line(type: string, pts: Pt[]) {
  await page.selectOption('#st-ltype', type); for (const [x, y] of pts) await click(x, y);
  await page.keyboard.press('Escape'); await page.click('[data-tool="select"]');
  return ev(() => A.studio.ui.state.doc.lines.at(-1).id, 0) as Promise<string>;
}
const port = (id: string, n: string): Promise<Pt> => ev(([id, n]: string[]) => { const S = A.studio, it = S.ui.state.doc.items.find((i: any) => i.id === id); const p = S.ports(it).find((q: any) => q.n === n); return S.toWorld(it, p.px, p.py) as Pt; }, [id, n]);
const item = (id: string) => ev((id: string) => JSON.parse(JSON.stringify(A.studio.ui.state.doc.items.find((i: any) => i.id === id))), id);
const lineOf = (id: string) => ev((id: string) => JSON.parse(JSON.stringify(A.studio.ui.state.doc.lines.find((l: any) => l.id === id) || null)), id);
const select = (id: string) => ev((id: string) => { const st = A.studio.ui.state; st.sel = new Set([id]); A.studio.ui.side(); }, id);
async function key(k: string) { await page.locator('.st-canvas').focus(); await page.keyboard.press(k); await page.waitForTimeout(60); }

/** Problems on the drawing: loose or misplaced ends, diagonal or kinked lines, lines leaving or entering a connection
    sideways, lines crossing a symbol, labels on lines or symbols. Distances are measured to points sampled every quarter
    unit along each drawn shape (the browser's own hit test varies with zoom). */
const audit = () => page.evaluate(() => {
  const S = A.studio, st = S.ui.state, d = st.doc, svg = st.svg as SVGSVGElement, out: string[] = [], inv = svg.getScreenCTM()!.inverse();
  const shapes = [...svg.querySelectorAll<SVGGeometryElement>(['path', 'circle', 'rect', 'polyline', 'polygon', 'line', 'ellipse'].map(t => `.st-draw-g ${t}`).join(','))].filter(e => !e.matches('.st-hit') && !e.closest('.st-lbl'));
  const grid = new Map<string, number[][]>(), C = 2, key = (x: number, y: number) => `${Math.floor(x / C)},${Math.floor(y / C)}`, idx = new Map<Element, number>();
  shapes.forEach((g, gi) => {
    idx.set(g, gi); let L = 0; try { L = g.getTotalLength(); } catch { return; }
    const m = inv.multiply(g.getScreenCTM()!), n = Math.max(2, Math.min(8000, Math.ceil(L * Math.hypot(m.a, m.b) / .25)));
    for (let i = 0; i <= n; i++) { const q = g.getPointAtLength(L * i / n), x = m.a * q.x + m.c * q.y + m.e, y = m.b * q.x + m.d * q.y + m.f, k = key(x, y); if (!grid.has(k)) grid.set(k, []); grid.get(k)!.push([x, y, gi]); }
  });
  const on = (els: Element[], x: number, y: number, tol: number) => {
    const want = new Set(els.map(e => idx.get(e))), cx = Math.floor(x / C), cy = Math.floor(y / C), r = Math.ceil(tol / C);
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (const [px, py, gi] of grid.get(`${cx + i},${cy + j}`) || []) if (want.has(gi) && Math.hypot(px - x, py - y) <= tol) return true;
    return false;
  };
  const itemGeo = (id: string) => shapes.filter(e => e.closest('[data-iid]')?.getAttribute('data-iid') === id);
  const lineGeo = (id: string) => shapes.filter(e => e.closest('[data-lid]')?.getAttribute('data-lid') === id && (e.matches('.st-pipe') || e.matches('.st-sig')));
  const dir = (p: number[], q: number[]) => Math.abs(p[0] - q[0]) < .5 ? [0, Math.sign(q[1] - p[1])] : Math.abs(p[1] - q[1]) < .5 ? [Math.sign(q[0] - p[0]), 0] : null;
  for (const l of d.lines) {
    const n = l.pts.length, name = `${l.type} ${S.lineNumber(d, l) || l.id}`;
    (['a', 'b'] as const).forEach(w => {
      const e = l[w], p = l.pts[w === 'a' ? 0 : n - 1]; if (!e) return;
      const np = S.endPoint(d, e); if (!np || Math.hypot(np[0] - p[0], np[1] - p[1]) > .05) out.push(`END NOT ATTACHED: ${name} ${w}`);
      if (e.id && !on(itemGeo(e.id), p[0], p[1], 1.2)) out.push(`END OFF SYMBOL: ${name} ${w}`);
      if (e.line && !on(lineGeo(e.line), p[0], p[1], 1.2)) out.push(`TEE OFF LINE: ${name} ${w}`);
      if (e.id && d.config.ortho) { const want = S.endDir(d, e, null), got = w === 'a' ? dir(l.pts[0], l.pts[1]) : dir(l.pts[n - 1], l.pts[n - 2]); if (want && (!got || got[0] !== want[0] || got[1] !== want[1])) out.push(`SIDEWAYS AT CONNECTION: ${name} ${w}`); }
    });
    S.segs(l.pts).forEach(([a, b]: number[][], i: number) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (Math.abs(a[0] - b[0]) > .5 && Math.abs(a[1] - b[1]) > .5) out.push(`DIAGONAL: ${name} ${i}`); if (n > 2 && L > .2 && L < 9.5) out.push(`KINK ${L.toFixed(1)}: ${name} ${i}`); });
    const ends = [l.pts[0], l.pts[n - 1]];
    for (const it of d.items) {
      if (it.key === 'a_text' || it.key === 'a_cloud') continue; const g = itemGeo(it.id); let hit = 0;
      S.segs(l.pts).forEach(([a, b]: number[][]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s <= L; s += 1) { const x = a[0] + (b[0] - a[0]) * s / (L || 1), y = a[1] + (b[1] - a[1]) * s / (L || 1); if (!ends.some(e => Math.hypot(e[0] - x, e[1] - y) < 4) && on(g, x, y, .5)) hit++; } });
      if (hit) out.push(`THROUGH SYMBOL: ${name} crosses ${it.key} ${S.tag(d, it)}`);
    }
  }
  for (const t of [...svg.querySelectorAll<SVGTextElement>('.st-draw-g text')]) {
    if (t.closest('[data-iid]') && !t.closest('.st-lbl')) continue;
    const r = t.getBoundingClientRect(), p1 = new DOMPoint(r.left, r.top).matrixTransform(inv), p2 = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
    const x0 = Math.min(p1.x, p2.x) + 1.5, x1 = Math.max(p1.x, p2.x) - 1.5, y0 = Math.min(p1.y, p2.y) + 2, y1 = Math.max(p1.y, p2.y) - 1.5, own = t.closest('[data-iid]')?.getAttribute('data-iid');
    const pts: number[][] = []; for (let x = x0; x <= x1; x += .5) for (let y = y0; y <= y1; y += .5) pts.push([x, y]);
    for (const l of d.lines) { const g = lineGeo(l.id); if (pts.some(([x, y]) => on(g, x, y, .6))) { out.push(`LABEL ON LINE: "${t.textContent}"`); break; } }
    for (const it of d.items) { if (it.id === own) continue; const g = itemGeo(it.id); if (pts.some(([x, y]) => on(g, x, y, .6))) out.push(`LABEL ON SYMBOL: "${t.textContent}"`); }
  }
  return out;
});

let tank: string, gv: string, pump: string, ck: string, fv: string, op: string, fic: string;
test('Pipes drawn from connection to connection leave and enter each one in line, square and clear of the symbols', async () => {
  tank = await place('tank', 200, 300); gv = await place('v_gate_hw', 360, 440); pump = await place('eq_pump', 500, 447);
  ck = await place('v_check_none', 640, 340); fv = await place('v_globe_diaph_fFC', 800, 340); op = await place('l_offpage', 1000, 340);
  const pairs: [string, string, string, string][] = [[tank, 'S', gv, 'W'], [gv, 'E', pump, 'W'], [pump, 'E', ck, 'W'], [ck, 'E', fv, 'W'], [fv, 'E', op, 'W']];
  for (const [a, pa, b, pb] of pairs) await line('process', [await port(a, pa), await port(b, pb)]);
  const lines = await ev(() => A.studio.ui.state.doc.lines.map((l: any) => [l.a?.id, l.b?.id, l.auto]), 0);
  expect(lines).toEqual(pairs.map(([a, , b]) => [a, b, true]));
  expect(await audit()).toEqual([]);
});
test('Valves placed on the same row share one pipe line, whatever is drawn above them', async () => {
  const ys = await Promise.all([[ck, 'W'], [ck, 'E'], [fv, 'W'], [fv, 'E'], [op, 'W']].map(([id, n]) => port(id, n).then(p => p[1])));
  expect(new Set(ys.map(y => y.toFixed(2))).size).toBe(1);
  expect(ys[0] % 10).toBeCloseTo(0, 5);
  expect((await lineOf(await ev(() => A.studio.ui.state.doc.lines.at(-1).id, 0))).pts).toHaveLength(2); // straight
});
test('A controller signal attaches to the top of a control valve actuator, which clears the check', async () => {
  fic = await place('inst:FIC', 800, 180);
  const top = await port(fv, 'A'), sig = await line('electric', [await port(fic, 'S'), [top[0] + 2, top[1] - 3]]);
  const l = await lineOf(sig);
  expect(l.b).toMatchObject({ id: fv, px: 24, py: 9 });
  expect(l.pts).toHaveLength(2);
  await page.waitForTimeout(400);
  expect(await ev((id: string) => A.studio.ui.state.checks.filter((c: any) => c.ref.id === id).map((c: any) => c.code), fv)).not.toContain('cv-nosignal');
  expect(await audit()).toEqual([]);
});
test('Moving, rotating and mirroring symbols re-route their pipes cleanly', async () => {
  const p = await item(pump); await drag(p.x, p.y, p.x, p.y + 40);
  expect(await audit()).toEqual([]);
  await select(gv); await key('r');
  expect(await audit()).toEqual([]);
  await select(pump); await key('f');
  expect(await audit()).toEqual([]);
  await key('f'); await select(gv); await key('Shift+R');
  expect(await audit()).toEqual([]);
});
let tap: string, main: string;
test('A tapping stays where it is on its pipe when the pipe re-routes', async () => {
  main = await ev(([a, b]: string[]) => A.studio.ui.state.doc.lines.find((l: any) => l.a?.id === a && l.b?.id === b).id, [ck, fv]);
  const pi = await place('inst:PI', 720, 260), piS = await port(pi, 'S'), y = (await lineOf(main)).pts[0][1];
  tap = await line('procconn', [[piS[0], y], piS]);
  const before = await ev((id: string) => { const S = A.studio, d = S.ui.state.doc; return S.endPoint(d, d.lines.find((l: any) => l.id === id).a); }, tap);
  const f = await item(fv); await drag(f.x, f.y + 6, f.x, f.y + 66);
  const after = await ev((id: string) => { const S = A.studio, d = S.ui.state.doc; return S.endPoint(d, d.lines.find((l: any) => l.id === id).a); }, tap);
  expect(Math.hypot(after[0] - before[0], after[1] - before[1])).toBeLessThan(1);
  expect(await audit()).toEqual([]);
});
test('A valve dropped on a pipe goes into it; deleted, the pipe joins up again; undo puts it back', async () => {
  const pipes = () => ev(() => A.studio.ui.state.doc.lines.filter((l: any) => l.type === 'process').length, 0);
  const n0 = await pipes(), m = await lineOf(main), [a, b] = m.pts, q: Pt = [a[0] + (b[0] - a[0]) * .3, a[1]];
  const [cx, cy] = await scr(q[0], q[1]);
  await ev(([cx, cy]: number[]) => { const dt = new DataTransfer(); dt.setData('text/plain', 'pea-sym:v_ball_none'); const c = A.studio.ui.state.canvas; c.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, clientX: cx, clientY: cy, bubbles: true, cancelable: true })); c.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, clientX: cx, clientY: cy, bubbles: true, cancelable: true })); }, [cx, cy]);
  await page.waitForTimeout(100);
  const bv = await ev(() => A.studio.ui.state.doc.items.at(-1).id, 0);
  expect(await pipes()).toBe(n0 + 1);
  expect(await ev((id: string) => A.studio.ui.state.doc.lines.filter((l: any) => l.a?.id === id || l.b?.id === id).length, bv)).toBe(2);
  expect(await audit()).toEqual([]);
  await select(bv); await key('Delete');
  expect(await pipes()).toBe(n0);
  expect(await audit()).toEqual([]);
  await page.keyboard.press('Control+z'); await page.waitForTimeout(100);
  expect(await pipes()).toBe(n0 + 1);
  await page.keyboard.press('Control+y'); await page.waitForTimeout(100);
  expect(await pipes()).toBe(n0);
});
test('A pipe ended on the side of a vessel stops on its outline', async () => {
  const v = await place('eq_vessel', 600, 640), it = await item(v);
  const id = await line('process', [[420, 600], [it.x - 20, it.y + 10]]);
  const l = await lineOf(id);
  expect(l.b?.id).toBe(v);
  expect(await audit()).toEqual([]);
});
test('A properties button acts once per click, on the selected line only', async () => {
  for (let i = 0; i < 4; i++) { await select(main); await select(tap); }
  await select(main);
  const h0 = await ev(() => A.studio.ui.state.hist.length, 0), first = (await lineOf(main)).pts[0], tapLine = await lineOf(tap);
  await page.click('.st-sidebody [data-do="reverse"]'); await page.waitForTimeout(120);
  expect(await ev(() => A.studio.ui.state.hist.length, 0)).toBe(h0 + 1);
  expect((await lineOf(main)).pts.at(-1)).toEqual(first);
  expect((await lineOf(tap)).a).toEqual(expect.objectContaining({ line: main }));
  expect((await lineOf(tap)).pts).toEqual(tapLine.pts);
  await page.click('.st-sidebody [data-do="reverse"]'); await page.waitForTimeout(120);
});
test('A new line takes the type its two ends need: a process connection to an instrument, a software link between control-system functions', async () => {
  const ves = await place('eq_vessel', 980, 640), lt = await place('inst:LT', 860, 620), v = await item(ves), le = await port(lt, 'E');
  const conn = await lineOf(await line('electric', [le, [v.x - 20, le[1]]]));   // a "signal" drawn from the transmitter to the vessel wall
  expect(conn.type).toBe('procconn'); expect(conn.arrow).toBe('none'); expect(conn.b?.id).toBe(ves);
  expect(await page.locator('.st-hint').textContent()).toMatch(/instrument process connection/);
  const lic = await place('inst:shape:shared', 860, 480), fic2 = await place('inst:shape:shared', 1000, 480);
  const link = await lineOf(await line('electric', [await port(lic, 'E'), await port(fic2, 'W')]));
  expect(link.type).toBe('data'); expect(link.arrow).toBe('end');
  const sig = await lineOf(await line('electric', [await port(lt, 'N'), await port(lic, 'S')]));   // field transmitter to the DCS: wired
  expect(sig.type).toBe('electric'); expect(sig.arrow).toBe('end');
  await page.waitForTimeout(400);
  const codes = await ev(() => A.studio.ui.state.checks.map((c: any) => c.code), 0);
  expect(codes.filter((c: string) => ['line-type', 'sig-to-process', 'conn-no-inst'].includes(c))).toEqual([]);
  expect(await audit()).toEqual([]);
});
test('The sample drawing is clean: every end attached, lines square, labels clear', async () => {
  await page.click('[data-menu="project"]'); await page.click('[data-pj="sample"]'); await page.waitForTimeout(300);
  expect(await audit()).toEqual([]);
});
test('Every palette symbol has its connection points on the drawing, facing outward, in every orientation', async () => {
  const out = await page.evaluate(() => {
    const S = A.studio, st = S.ui.state, host = A.$('.st-draw-g', st.root) as SVGGElement, inv = (st.svg as SVGSVGElement).getScreenCTM()!.inverse(), found: string[] = [];
    /* open-mouthed symbols: a pipe meets the flume, the eductor outlet, a pump suction opening or an open hopper top
       in the middle of the opening */
    const known = new Set(['dio_flow_sensors_flume W', 'dio_flow_sensors_flume E', 'x_eductor E', 'dio_pumps_centrifugal_pump_1 W', 'dio_compressors_centrifugal_compressor W', 'dio_pumps_centrifugal_pump_3 E', 'dio_pumps_screw_pump W', 'dio_vessels_bunker_conical_bottom N']);
    const near = (x: number, y: number) => [...host.querySelectorAll<SVGGeometryElement>('[data-iid="probe"] path, [data-iid="probe"] circle, [data-iid="probe"] rect, [data-iid="probe"] polyline, [data-iid="probe"] polygon, [data-iid="probe"] line, [data-iid="probe"] ellipse')]
      .filter(e => !e.matches('.st-hit') && !e.closest('.st-lbl')).some(g => { let L = 0; try { L = g.getTotalLength(); } catch { return false; } const m = inv.multiply(g.getScreenCTM()!), n = Math.max(2, Math.min(8000, Math.ceil(L * Math.hypot(m.a, m.b) / .25)));
        for (let i = 0; i <= n; i++) { const q = g.getPointAtLength(L * i / n); if (Math.hypot(m.a * q.x + m.c * q.y + m.e - x, m.b * q.x + m.d * q.y + m.f - y) <= 1.2) return true; } return false; });
    const keys = Object.keys(S.CAT).filter(k => !k.startsWith('inst') && k !== 'a_text' && k !== 'a_cloud');
    keys.forEach((k, i) => {
      const orients = [{ rot: 0, flip: false, s: 1 }, ...(i % 20 === 0 ? [{ rot: 90, flip: false, s: 1 }, { rot: 180, flip: true, s: 1.6 }, { rot: 270, flip: false, s: .6 }] : [])];
      orients.forEach(o => {
        const it = { id: 'probe', key: k, x: 400, y: 400, tag: '', desc: '', ...o }, b = S.bbox(it);
        host.innerHTML = S.renderDrawing(Object.assign(S.clone(st.doc), { items: [it], lines: [] }));
        S.ports(it).forEach((p: any) => {
          const [x, y] = S.toWorld(it, p.px, p.py), d = S.dirAt(it, p.px, p.py), depth = (px: number, py: number) => Math.min(px - b.x, b.x + b.w - px, py - b.y, b.y + b.h - py);
          if (!known.has(`${k} ${p.n}`) && !near(x, y)) found.push(`off the symbol: ${k} ${p.n} rot ${o.rot}`);
          if (depth(x + d[0] * 3, y + d[1] * 3) > depth(x, y) + .01) found.push(`faces inward: ${k} ${p.n} rot ${o.rot}`);
        });
      });
    });
    host.innerHTML = S.renderDrawing(st.doc);
    return found;
  });
  expect(out).toEqual([]);
});
test('No page errors while drafting', () => { expect(errors).toEqual([]); });
