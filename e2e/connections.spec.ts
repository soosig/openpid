/* Pipes and signal lines meet the equipment, valves and instruments they connect to: no line on a sample drawing
   stops short of a symbol. Each end of every line is tested against the drawn geometry of everything else. */
import { test, expect, type Page } from '@playwright/test';
import { openSite } from './helpers.ts';

/** Ends of the lines matched by `lineSel` (inside `rootSel`) that touch no other drawn shape within `tol` units. */
function looseEnds(page: Page, rootSel: string, lineSel: string, skip: string, tol = 1) {
  return page.evaluate(([rootSel, lineSel, skip, tol]) => {
    const root = document.querySelector<SVGGraphicsElement>(rootSel)!, rootM = root.getScreenCTM()!.inverse();
    const shapes = [...root.querySelectorAll<SVGGeometryElement>('path,line,polyline,polygon,rect,circle,ellipse')]
      .filter(e => !e.closest('defs') && !e.matches(skip) && getComputedStyle(e).display !== 'none');
    const loose: string[] = [];
    for (const line of root.querySelectorAll<SVGGeometryElement>(lineSel)) {
      const m = rootM.multiply(line.getScreenCTM()!), L = line.getTotalLength();
      for (const at of [0, L]) {
        const q = line.getPointAtLength(at), pt = new DOMPoint(q.x, q.y).matrixTransform(m);
        const touches = shapes.some(g => {
          if (g === line) return false;
          const gm = rootM.multiply(g.getScreenCTM()!), lp = new DOMPoint(pt.x, pt.y).matrixTransform(gm.inverse());
          const keep = g.style.strokeWidth; g.style.strokeWidth = String(2 * tol / Math.hypot(gm.a, gm.b));
          const hit = g.isPointInStroke(lp) || (getComputedStyle(g).fill !== 'none' && g.isPointInFill(lp));
          g.style.strokeWidth = keep; return hit;
        });
        if (!touches) loose.push(`${line.closest('[data-id],[data-lid]')?.getAttribute('data-id') ?? ''} ${line.getAttribute('d') ?? line.getAttribute('points')} at ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
      }
    }
    return loose;
  }, [rootSel, lineSel, skip, tol] as const);
}

test('Home page drawing: every pipe and signal line meets its equipment or instrument', async ({ browser }) => {
  const { page, errors, close } = await openSite(browser);
  await page.waitForSelector('.herosvg');
  /* the only open ends are where the feed comes in and where the product leaves for the column */
  expect(await looseEnds(page, '.herosvg', '.ln', '.hit,.under,.bg')).toEqual([' M8 120 H93.2 at 8.0,120.0', ' M243.6 231 H258 V250 H580 at 580.0,250.0']);
  expect(await looseEnds(page, '.herosvg', '.sig', '.hit,.under,.bg')).toEqual([]);
  expect(errors).toEqual([]); await close();
});

test('Practice drawing: every pipe meets its equipment, valve or connector', async ({ browser }) => {
  const { page, errors, close } = await openSite(browser, { route: 'drawing', width: 1600, height: 1000 });
  await page.waitForFunction(() => !!document.querySelector('.vhost g.el'));
  expect(await looseEnds(page, '.vhost svg', '.pipe', '.hit,.under,.bg')).toEqual([]);
  expect(errors).toEqual([]); await close();
});

test('Drafting studio sample: every pipe and signal meets its equipment, valve or instrument', async ({ browser }) => {
  const { page, errors, close } = await openSite(browser, { route: 'studio', width: 1600, height: 1000 });
  await page.waitForFunction(() => !!A.studio?.ui?.state?.svg); await page.waitForTimeout(300);
  const skip = '.st-hit,.st-grid,.st-paper,.st-frame,.st-gminor,.st-gmajor';
  expect(await looseEnds(page, '.st-svg', '.st-draw-g .st-pipe', skip)).toEqual([]);
  expect(await looseEnds(page, '.st-svg', '.st-draw-g .st-sig', skip)).toEqual([]);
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
