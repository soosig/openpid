/* Every line on every drawing on the site ends on something that is drawn: a nozzle, a valve body, an instrument bubble,
   a vessel wall or another line, unless the drawing marks that end as a deliberate open end (data-open: a feed arriving,
   a product leaving, a capped drain). The test reads what a visitor sees: each line end must lie on visible ink of another
   shape. White fills (paper, bubble backgrounds), arrowheads and annotation rings do not count as something to end on,
   and a signal is checked at its arrow tip (data-tip), not where the dashes stop behind the arrowhead. */
import { test, expect, type Page } from '@playwright/test';
import { go, openSite } from './helpers.ts';

/** Ends of the lines matched by `lineSel` inside each `rootSel` drawing that touch no visible ink within `tol` units. */
function looseEnds(page: Page, rootSel: string, lineSel: string, skip = '', tol = 0.75) {
  return page.evaluate(([rootSel, lineSel, skip, tol]) => {
    const out: string[] = [];
    const luminance = (c: string) => {
      const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null;
      const v = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); if ((v[3] ?? 1) < 0.3) return null;
      return (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255;
    };
    for (const root of document.querySelectorAll<SVGSVGElement>(rootSel)) {
      const rootM = root.getScreenCTM()!.inverse();
      const targets = [...root.querySelectorAll<SVGGeometryElement>('path,line,polyline,polygon,rect,circle,ellipse')].filter(e => {
        if (e.closest('defs,clipPath,mask,[data-head]') || (skip && e.closest(skip))) return false;
        const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden';
      }).map(e => {
        const cs = getComputedStyle(e), sl = luminance(cs.stroke), fl = luminance(cs.fill);
        return { e, stroke: cs.stroke !== 'none' && sl !== null && sl < 0.75 && parseFloat(cs.strokeWidth) > 0, fill: cs.fill !== 'none' && fl !== null && fl < 0.75, sw: parseFloat(cs.strokeWidth) || 0 };
      }).filter(t => t.stroke || t.fill);
      const around = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]];
      const touches = (line: Element, x: number, y: number) => targets.some(t => {
        if (t.e === line) return false;
        const m = rootM.multiply(t.e.getScreenCTM()!), k = Math.hypot(m.a, m.b) || 1, inv = m.inverse(), at = (px: number, py: number) => new DOMPoint(px, py).matrixTransform(inv);
        if (t.stroke) { const keep = t.e.style.strokeWidth; t.e.style.strokeWidth = String(t.sw + 2 * tol / k); const hit = t.e.isPointInStroke(at(x, y)); t.e.style.strokeWidth = keep; if (hit) return true; }
        return t.fill && around.some(([dx, dy]) => t.e.isPointInFill(at(x + dx * tol, y + dy * tol)));
      });
      for (const line of root.querySelectorAll<SVGGeometryElement>(lineSel)) {
        const m = rootM.multiply(line.getScreenCTM()!), L = line.getTotalLength(), open = (line.getAttribute('data-open') ?? '').split(' ');
        const tips = Object.fromEntries((line.getAttribute('data-tip') ?? '').split(' ').filter(Boolean).map(t => { const [w, xy] = t.split(':'); return [w, xy.split(',').map(Number)]; }));
        (['start', 'end'] as const).forEach((w, i) => {
          if (open.includes(w)) return;
          const q = tips[w] ? { x: tips[w][0], y: tips[w][1] } : line.getPointAtLength(i ? L : 0), p = new DOMPoint(q.x, q.y).matrixTransform(m);
          if (!touches(line, p.x, p.y)) out.push(`${root.getAttribute('aria-label')}: ${line.getAttribute('data-line') ?? line.getAttribute('class')} ${w} at ${p.x.toFixed(1)},${p.y.toFixed(1)}`);
        });
      }
    }
    return out;
  }, [rootSel, lineSel, skip, tol] as const);
}
/** Line types on a kit-drawn figure: process connections and tag ties are solid, wired signals are dashed, and every
    signal (wired, pneumatic, software link) carries an arrowhead. */
const lineStyles = (page: Page, rootSel: string) => page.evaluate(rootSel => [...document.querySelectorAll<SVGPathElement>(`${rootSel} [data-line]`)].map(l => ({
  type: l.dataset.line!, dash: getComputedStyle(l).strokeDasharray, tip: !!l.dataset.tip,
})), rootSel);
const count = (page: Page, sel: string) => page.locator(sel).count();

test('Home page drawing: every line meets its equipment or instrument, with the right line type', async ({ browser }) => {
  const { page, errors, close } = await openSite(browser);
  await page.waitForSelector('.herosvg');
  expect(await looseEnds(page, '.herosvg', '[data-line]', '.key')).toEqual([]);
  /* only the feed arriving and the product leaving for the column are open */
  expect(await count(page, '.herosvg [data-open]')).toBe(2);
  const st = await lineStyles(page, '.herosvg');
  for (const l of st) {
    if (['conn', 'tag', 'soft', 'pipe'].includes(l.type)) expect(l.dash, l.type).toBe('none');
    if (l.type === 'elec') expect(l.dash, l.type).not.toBe('none');
    expect(l.tip, l.type).toBe(['elec', 'soft', 'pneu'].includes(l.type));
  }
  expect(st.filter(l => l.type === 'soft')).toHaveLength(1);   // LIC-101 sets the FIC-101 setpoint over a software link
  expect(await count(page, '.herosvg .sm circle')).toBeGreaterThan(4);
  expect(errors).toEqual([]); await close();
});

test('Practice drawing: every pipe, instrument connection and signal meets what it joins', async ({ browser }) => {
  const { page, errors, close } = await openSite(browser, { route: 'drawing', width: 1600, height: 1000 });
  await page.waitForFunction(() => !!document.querySelector('.vhost g.el'));
  const skip = '.hit,.under,.frame1,.frame2,.zl,.box,.rule,.t-sheet';
  expect(await looseEnds(page, '.vhost svg.pidsvg', 'g.el .pipe', skip)).toEqual([]);
  expect(await looseEnds(page, '.vhost svg.pidsvg', 'g.el .sigl', skip)).toEqual([]);
  /* every signal ends in an arrowhead, and valve bodies are filled so the pipe does not show through them */
  expect(await count(page, '.vhost g.el.t-signal')).toBe(await count(page, '.vhost g.el.t-signal .sarrow'));
  expect(await count(page, '.vhost .vfill')).toBe(await count(page, '.vhost g.el.t-valve, .vhost g.el.t-controlvalve') + 1); // + ESDV-101
  expect(errors).toEqual([]); await close();
});

test('Drafting studio sample: every pipe and signal meets its equipment, valve or instrument', async ({ browser }) => {
  const { page, errors, close } = await openSite(browser, { route: 'studio', width: 1600, height: 1000 });
  await page.waitForFunction(() => !!A.studio?.ui?.state?.svg); await page.waitForTimeout(300);
  const skip = '.st-hit,.st-grid,.st-paper,.st-frame,.st-gminor,.st-gmajor,.st-arrow,.st-lbl';
  expect(await looseEnds(page, '.st-svg', '.st-draw-g .st-pipe', skip)).toEqual([]);
  expect(await looseEnds(page, '.st-svg', '.st-draw-g .st-sig', skip)).toEqual([]);
  expect(await count(page, '.st-draw-g .t-data .st-marks circle')).toBeGreaterThan(4);   // the cascade's software link
  expect(errors).toEqual([]); await close();
});

test('Lesson loops, the control valve station and the simulator: every line meets what it joins', async ({ browser }) => {
  const { page, errors, close } = await openSite(browser, { route: 'module-6' });
  expect(await count(page, 'svg.loopsvg')).toBe(4);
  expect(await looseEnds(page, 'svg.loopsvg', '[data-line]')).toEqual([]);
  /* the flow transmitter reads the orifice plate, not a bare piece of pipe */
  expect(await page.locator('svg.loopsvg').first().locator('[data-line="conn"]').getAttribute('d')).toBe('M200 104 V58');
  await go(page, 'module-4');
  expect(await looseEnds(page, 'figure.cvs svg', '[data-line]')).toEqual([]);
  expect(await count(page, 'figure.cvs [data-line="elec"]')).toBe(1);   // the control valve has its signal
  await go(page, 'simulator');
  expect(await looseEnds(page, 'svg.simsvg', '[data-line]')).toEqual([]);
  expect(errors).toEqual([]); await close();
});

test('Field guide incident drawings: every line meets what it joins, as found and corrected', async ({ browser }) => {
  const { page, errors, close } = await openSite(browser, { route: 'field-guide', width: 1400, height: 900 });
  const skip = '.fbad,.fgood,.fzone,.fghost,.fhose,.fbr';
  const ids = await page.locator('.fgfig').evaluateAll(els => els.map(e => (e as HTMLElement).dataset.fig!));
  expect(ids).toHaveLength(6);
  for (const on of ['0', '1']) {
    for (const id of ids) await page.click(`[data-case="${id}"][data-on="${on}"]`);
    expect(await looseEnds(page, '.fgfig svg', '[data-line]', skip)).toEqual([]);
  }
  expect(errors).toEqual([]); await close();
});

test('Piping configuration sketches: every line meets what it joins', async ({ browser }) => {
  const { page, errors, close } = await openSite(browser, { route: 'piping' });
  expect(await count(page, 'svg.cfgsvg')).toBe(18);
  expect(await looseEnds(page, 'svg.cfgsvg', '[data-line]')).toEqual([]);
  expect(errors).toEqual([]); await close();
});

test('Studio equipment connects on its outline, and older saved drawings are moved onto it', async ({ browser }) => {
  const { page, close } = await openSite(browser, { route: 'studio' });
  await page.waitForFunction(() => !!A.studio?.ui?.state?.svg);
  const r = await page.evaluate(() => {
    const S = A.studio, tank = { id: 't1', key: 'tank', x: 200, y: 200, rot: 0, s: 1 }, valve = { id: 'v1', key: 'v_gate_none', x: 400, y: 300, rot: 0, s: 1 };
    const W = (n: string) => S.ports(tank).find((p: any) => p.n === n);
    /* a drawing saved before the fix: the pipe end sits on the bottom edge of the tank's box (60, 110) */
    const old = { meta: { title: 'OLD' }, items: [tank, valve], lines: [{ id: 'l1', type: 'process', pts: [[0, 0], [1, 1]], a: { id: 't1', px: 60, py: 110 }, b: { id: 'v1', px: 5, py: 36 } }] };
    const doc = S.migrate(JSON.parse(JSON.stringify(old)));
    return { south: W('S'), end: doc.lines[0].a, valveEnd: doc.lines[0].b };
  });
  expect(r.south).toMatchObject({ px: 60, py: 104 });
  expect(r.end).toMatchObject({ px: 60, py: 104 });
  expect(r.valveEnd).toMatchObject({ px: 5, py: 36 }); // ends that were already on a port are left alone
  await close();
});
