/* Drawing explorer, walkthrough, find-it drills, simulator, tag decoder, the learning path (lessons, quizzes,
   exercises, final assessment), progress, libraries, assistant fallback, drawing review and responsive layout. */
import { deflateSync } from 'node:zlib';
import { test, expect, type Page } from '@playwright/test';
import { go, openSite } from './helpers.ts';

test.describe.configure({ mode: 'serial' });
let page: Page, errors: string[], close: () => Promise<void>;
test.beforeAll(async ({ browser }) => {
  ({ page, errors, close } = await openSite(browser, { width: 1440, height: 900, route: 'dashboard' }));
  await page.evaluate(() => localStorage.clear());
  await page.reload(); await page.waitForFunction(() => !!document.querySelector('#view h1'));
});
test.afterAll(() => close());

/* ---------- engineering consistency ---------- */
test('Engineering consistency checks', async () => {
  const cons = await page.evaluate(() => {
    const D = A.data, BY = A.pid.BY, SYM = A.symbols.SYM, out: string[] = [];
    const ids = new Set(A.pid.ELS.map(e => e.id));
    const ref = (e, k) => { const v = e[k]; if (!v) return; (Array.isArray(v) ? v : [v]).forEach(x => { if (typeof x === 'string' && /^[A-Z]{1,5}-[A-Z0-9-]+$/.test(x) && !ids.has(x)) out.push(`${e.id}.${k} -> ${x} missing`); }); };
    D.elements.forEach(e => {
      ['from', 'to', 'via', 'on', 'signalFrom', 'signalTo', 'connects', 'source', 'protects'].forEach(k => ref(e, k));
      if (!e.layers.length) out.push(e.id + ' has no layer');
      e.layers.forEach(l => { if (!D.layers.find(x => x[0] === l)) out.push(e.id + ' bad layer ' + l); });
      if (e.libRef && !D.equipment.find(x => x.id === e.libRef) && !D.valves.find(x => x.id === e.libRef)) out.push(e.id + ' libRef ' + e.libRef);
    });
    Object.entries(D.loops).forEach(([k, L]: [string, any]) => {
      L.tags.forEach(t => { if (!BY[t]) out.push('loop ' + k + ' tag ' + t + ' missing'); else if (BY[t].loop !== k) out.push(t + ' loop mismatch ' + BY[t].loop + ' vs ' + k); });
      for (let i = 0; i < L.tags.length - 1; i++) {
        const a = BY[L.tags[i]]; if (a.signalTo !== L.tags[i + 1]) out.push(`${a.id}.signalTo ${a.signalTo} != ${L.tags[i + 1]}`);
        const sig = D.elements.find(e => e.type === 'signal' && e.from === L.tags[i] && e.to === L.tags[i + 1]); if (!sig) out.push('no signal line ' + L.tags[i] + '->' + L.tags[i + 1]);
      }
      const nums = new Set(L.tags.map(t => t.split('-')[1])); if (k !== 'trip' && nums.size !== 1) out.push('loop ' + k + ' numbers inconsistent');
    });
    D.elements.filter(e => e.type === 'controlvalve').forEach(e => { if (BY[e.signalFrom]?.signalTo !== e.id) out.push(e.id + ' controller mismatch'); if (!['FO', 'FC'].includes(e.fail)) out.push(e.id + ' fail'); });
    D.elements.filter(e => e.type === 'line').forEach(l => (l.via || []).forEach(v => { if (BY[v] && BY[v].on !== l.id) out.push(`${v}.on=${BY[v].on} but listed on ${l.id}`); }));
    D.walkthrough.forEach((w, i) => [...w.hl, ...w.related].forEach(x => { if (!ids.has(x)) out.push('walk step ' + (i + 1) + ' id ' + x); }));
    D.drill.forEach(d => d.a.forEach(x => { if (!ids.has(x)) out.push('drill id ' + x); }));
    D.finalAssessment.tasks.forEach(d => d.a.forEach(x => { if (!ids.has(x)) out.push('task id ' + x); }));
    if (D.walkthrough.length !== 11) out.push('walkthrough steps ' + D.walkthrough.length);
    if (D.equipment.length < 14) out.push('equipment ' + D.equipment.length); if (D.valves.length < 12) out.push('valves ' + D.valves.length);
    D.modules.forEach(m => {
      if (m.quiz.length < 5) out.push(m.id + ' quiz');
      ['objectives', 'terms', 'lessons', 'mistakes'].forEach(k => { if (!m[k] || !m[k].length) out.push(m.id + ' missing ' + k); });
      if (!m.exercise) out.push(m.id + ' exercise'); m.quiz.forEach(q => { if (q.a >= q.o.length) out.push(m.id + ' bad answer'); });
    });
    D.equipment.forEach(e => { ['name', 'abbr', 'tag', 'sym', 'function', 'principle', 'application', 'connections', 'instruments', 'valves', 'onPid', 'recognize', 'mistake', 'example'].forEach(k => { if (!e[k]) out.push(e.id + ' missing ' + k); }); if (!SYM[e.sym]) out.push(e.id + ' sym'); });
    D.valves.forEach(v => { ['name', 'sym', 'tag', 'mechanism', 'opens', 'function', 'application', 'flowChar', 'clues', 'comparison', 'actuation', 'context', 'mistake', 'example'].forEach(k => { if (!v[k]) out.push(v.id + ' missing ' + k); }); if (!SYM[v.sym]) out.push(v.id + ' sym'); });
    D.glossary.forEach(g => {
      const r = g[2];
      const okr = D.modules.find(m => m.id === r) || r.startsWith('equipment-') && D.equipment.find(e => 'equipment-' + e.id === r) || r.startsWith('valve-') && D.valves.find(v => 'valve-' + v.id === r) || ['legend', 'glossary'].includes(r);
      if (!okr) out.push('glossary link ' + g[0] + ' ' + r);
    });
    return out;
  });
  expect(cons).toEqual([]);
});

/* ---------- drawing explorer ---------- */
test('All drawing elements render and explain', async () => {
  await go(page, 'drawing', 600);
  const res = await page.evaluate(() => {
    const host = document.querySelector<any>('.vhost'), bad: string[] = [];
    const gs = [...host.querySelectorAll('g.el')] as HTMLElement[]; const ids = [...new Set(gs.map(g => g.dataset.id))];
    for (const id of ids) {
      const g = host.querySelector(`g.el[data-id="${CSS.escape(id!)}"]`); const t = g.querySelector('.hit') || g;
      t.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const info = host.querySelector('.vinfo'); const txt = info.hidden ? '' : info.textContent;
      if (!txt || /undefined|null|\[object/.test(txt)) bad.push(id + ': ' + txt.slice(0, 80));
    }
    return { n: ids.length, bad, expected: A.pid.ELS.length };
  });
  expect(res.bad).toEqual([]);
  expect(res.n).toBe(res.expected);
});

const explain = (id: string) => page.evaluate(i => { const host = document.querySelector<any>('.vhost'); host._viewer.pick(i); return host.querySelector('.vinfo').textContent as string; }, id);

test('P-101A explanation has suction, discharge, valves, instruments, role, unavailable', async () => {
  const t = await explain('P-101A');
  for (const k of ['Suction connection', 'Discharge connection', 'Associated valves', 'Associated instruments', 'Process role', 'unavailable']) expect(t).toContain(k);
});
test('LT-101 explanation has variable, location, loop, destination, controller, valve', async () => {
  const t = await explain('LT-101');
  for (const k of ['Measured variable', 'Measurement location', 'Associated loop', 'Signal destination', 'LIC-101', 'LCV-101']) expect(t).toContain(k);
});
test('Line explanation has id, flow direction, service, equipment', async () => {
  const t = await explain('L-1008');
  for (const k of ['4"-P-1008-A1A', 'Flow direction', 'Service', 'E-101']) expect(t).toContain(k);
});
test('Each layer toggles independently; show-all restores', async () => {
  const lay = await page.evaluate(async () => {
    const host = document.querySelector<any>('.vhost'); const out: Record<string, any> = {};
    for (const l of ['process', 'valves', 'control', 'safety']) { host.querySelector(`[data-layer="${l}"]`).click(); await new Promise(r => setTimeout(r, 30)); out['off_' + l] = host.querySelectorAll('g.el.ghost').length; host.querySelector(`[data-layer="${l}"]`).click(); }
    ['process', 'valves', 'control'].forEach(l => host.querySelector(`[data-layer="${l}"]`).click());
    out.onlySafety = ([...host.querySelectorAll('g.el:not(.ghost)')] as HTMLElement[]).map(g => g.dataset.id).filter(id => !['TB', 'NOTES', 'LEGEND', 'REVS', 'CALLOUTS'].includes(id!)).every(id => A.pid.BY[id!].layers.includes('safety'));
    host.querySelector('[data-all]').click(); out.afterAll = host.querySelectorAll('g.el.ghost').length; return out;
  });
  for (const l of ['process', 'valves', 'control', 'safety']) expect(lay['off_' + l]).toBeGreaterThan(0);
  expect(lay.onlySafety).toBe(true);
  expect(lay.afterAll).toBe(0);
});
test('Zoom in / whole sheet / reset change the view', async () => {
  const z = await page.evaluate(() => {
    const host = document.querySelector<any>('.vhost'), s = host.querySelector('svg'); const a = s.getAttribute('viewBox');
    host.querySelector('[data-z="in"]').click(); const b = s.getAttribute('viewBox');
    host.querySelector('[data-z="out"]').click(); host.querySelector('[data-z="sheet"]').click(); const c = s.getAttribute('viewBox');
    host.querySelector('[data-z="reset"]').click(); const d = s.getAttribute('viewBox'); return { a, b, c, d };
  });
  expect(z.a).not.toBe(z.b); expect(z.c).not.toBe(z.b); expect(z.d).toBe(z.a);
});
test('Tag search finds TCV-101 (lower case)', async () => {
  await page.fill('.vsearch input', 'tcv-101'); await page.press('.vsearch input', 'Enter'); await page.waitForTimeout(200);
  await expect(page.locator('.vinfo h3')).toContainText('TCV-101');
});
test('Legend panel opens', async () => {
  await page.click('.legbtn'); await expect(page.locator('.vlegend')).toBeVisible();
});
test('Keyboard: focus a symbol and press Enter', async () => {
  await page.click('[data-z="reset"]'); await page.focus('g.el[data-id="PSV-101"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  await expect(page.locator('.vinfo h3')).toContainText('PSV-101');
});
test('Drag pans the drawing', async () => {
  const vb0 = await page.getAttribute('.pidsvg', 'viewBox'); const box = (await page.locator('.vcanvas').boundingBox())!;
  await page.click('[data-close]'); await page.click('.legbtn');
  await page.mouse.move(box.x + 400, box.y + 120); await page.mouse.down(); await page.mouse.move(box.x + 300, box.y + 70, { steps: 5 }); await page.mouse.up();
  expect(await page.getAttribute('.pidsvg', 'viewBox')).not.toBe(vb0);
});

/* ---------- walkthrough ---------- */
const steps: { t: string; hl: number }[] = [];
const step = async () => {
  steps.push(await page.evaluate(() => ({ t: document.querySelector('.vtask h2')!.textContent!, hl: document.querySelectorAll('.hlLayer rect, g.el.hl').length })));
};
test('Walkthrough: element selectable mid-walk without exiting', async () => {
  await go(page, 'walkthrough', 600);
  for (let i = 0; i < 3; i++) { await step(); await page.click('[data-wstep="1"]'); await page.waitForTimeout(120); }
  await step();
  await page.evaluate(() => document.querySelector<any>('.vhost')._viewer.pick('PT-101')); await page.waitForTimeout(100);
  await expect(page.locator('.vinfo')).toBeVisible(); await expect(page.locator('.vtask')).toContainText('Step 4');
});
test('Walkthrough: 11 steps, each highlights (except final summary)', async () => {
  await page.click('[data-wstep="1"]'); await page.waitForTimeout(120);
  for (let i = 4; i < 11; i++) { await step(); await page.click('[data-wstep="1"]'); await page.waitForTimeout(120); }
  expect(steps.map(s => s.t)).toHaveLength(11);
  expect(steps.slice(0, 10).every(s => s.hl > 0)).toBe(true);
});
test('Walkthrough completion stored', async () => { expect(await page.evaluate(() => A.store.state.walkthrough.done)).toBeTruthy(); });
test('Walkthrough restart', async () => { await page.click('[data-wrestart]'); await expect(page.locator('.vtask')).toContainText('Step 1 of 11'); });
test('Walkthrough jump to step', async () => { await page.click('[data-wgo="5"]'); await expect(page.locator('.vtask')).toContainText('Step 6 of 11'); });

/* ---------- find-it drills ---------- */
let firstWrong = '';
test('Find-it: wrong answer explains without revealing answer', async () => {
  await go(page, 'findit', 600);
  for (let i = 0; i < 14; i++) {
    const q = await page.innerText('.vtask h2');
    const ans: string[] = await page.evaluate(q => A.data.drill.find(d => d.q === q).a, q);
    if (i === 0) {
      const wrong = ans[0] !== 'V-101' ? 'V-101' : 'P-101A';
      await page.evaluate(w => document.querySelector<any>('.vhost')._viewer.pick(w), wrong); firstWrong = await page.innerText('.dfb');
      await page.evaluate(a => document.querySelector<any>('.vhost')._viewer.pick(a), ans[0]);
    } else await page.locator(`g.el[data-id="${ans[0]}"]`).first().dispatchEvent('click');
    await page.waitForTimeout(60);
    await page.click('[data-dnext]'); await page.waitForTimeout(80);
  }
  expect(firstWrong).toContain('Not this one'); expect(firstWrong).toContain('Hint');
});
test('Find-it: results with category table', async () => {
  const fin = await page.innerText('.vtask'); expect(fin).toContain('13 of 14'); expect(fin).toContain('Category');
});
test('Find-it run stored', async () => {
  expect(await page.evaluate(() => A.store.state.drill.runs.length === 1 && A.store.state.drill.best === 93)).toBe(true);
});

/* ---------- simulator ---------- */
test('Simulator scenarios A–D all reachable and tracked', async () => {
  await go(page, 'simulator', 500);
  for (const [k, n] of [['A', 260], ['B', 700], ['C', 900], ['D', 900]] as const) {
    await page.click(`[data-scen="${k}"]`); await page.waitForTimeout(50);
    await page.evaluate(n => { const r = document.querySelector<any>('.simhost')._sim; for (let i = 0; i < n; i++) r.step(); }, n);
  }
  const simst = await page.evaluate(() => A.store.state.sim);
  for (const k of 'ABCD') expect(simst).toHaveProperty(k);
});
test('Scenario D shows labelled teaching trip', async () => {
  await page.waitForTimeout(250); await expect(page.locator('.simmsg')).toContainText('Teaching trip');
});
test('Simulator deterministic', async () => {
  const [a, b] = await page.evaluate(() => { const r = document.querySelector<any>('.simhost')._sim; r.reset(); for (let i = 0; i < 300; i++) r.step(); const a = r.pv(); r.reset(); for (let i = 0; i < 300; i++) r.step(); return [a, r.pv()]; });
  expect(Math.abs(a - b)).toBeLessThan(1e-9);
});
test('Manual mode enables output slider', async () => { await page.click('[data-mode="man"]'); await expect(page.locator('#s-op')).toBeEnabled(); });
test('Pause control', async () => { await page.click('[data-run]'); await expect(page.locator('[data-run]')).toContainText('Start'); });
test('Trend draws 4 series', async () => { expect(await page.evaluate(() => document.querySelectorAll('.trendsvg path').length)).toBeGreaterThanOrEqual(4); });

/* ---------- tag decoder ---------- */
test('Decoder: recognised, company, partial and unknown handling', async () => {
  await go(page, 'decoder', 400);
  const exp: Record<string, string> = { 'LT-101': 'ok', 'LIC-101': 'ok', 'lshh-305': 'ok', 'PDT-110': 'ok', 'PT-101': 'ok', 'PIC-101': 'ok', 'TT-101': 'ok', 'FIC-101': 'ok', 'PSV-101': 'ok', 'ESDV-101': 'company', 'BDV-101': 'company', 'LZT-5': 'ok', 'FICC-5': 'partial', 'TXQ-7': 'partial', '123': 'unknown', 'B-#': 'unknown' };
  const bad: unknown[] = [];
  for (const [t, e] of Object.entries(exp)) {
    await page.fill('.decin', t); await page.waitForTimeout(30);
    const txt = await page.innerText('.decout');
    const got = txt.includes('Tag not confidently recognized') ? 'unknown' : txt.includes('Company-specific') ? 'company' : txt.includes('Partly recognised') ? 'partial' : txt.includes('Recognised') ? 'ok' : '?';
    if (got !== e) bad.push([t, e, got, txt.slice(0, 80)]);
  }
  expect(bad).toEqual([]);
});
test('Decoder names', async () => {
  const names = await page.evaluate(() => ['LSHH-305', 'PDT-110', 'PSV-101', 'LIC-101', 'LCV-101', 'PCV-101'].map(t => A.decoder.decode(t).name));
  expect(names).toEqual(['Level switch, high-high', 'Differential pressure transmitter', 'Pressure safety valve', 'Level indicating controller', 'Level control valve', 'Pressure control valve']);
});

/* ---------- lessons, quizzes and exercises in all eight modules ---------- */
for (let mi = 1; mi <= 8; mi++) {
  test(`M${mi}: answers hidden before submit`, async () => {
    await go(page, `module-${mi}`, 500);
    await page.evaluate(() => document.querySelectorAll<HTMLElement>('[data-lessondone]').forEach(b => b.click()));
    const qs: number[] = await page.evaluate(i => A.data.modules[i].quiz.map(q => q.a), mi - 1);
    for (const [i, a] of qs.entries()) await page.click(`.quizhost .qq[data-i="${i}"] .qo[data-j="${mi === 1 && i === 0 ? (a + 1) % 4 : a}"]`);
    expect(await page.locator('.quizhost .qe').count()).toBe(0);
  });
  if (mi === 1) {
    test('M1 quiz: score and review of incorrect answers', async () => {
      await page.click('.quizhost [data-submit]'); await page.waitForTimeout(100);
      await expect(page.locator('.quizhost .score')).toContainText('5 of 6');
    });
    test('Review shows only incorrect', async () => {
      await page.click('.quizhost [data-review]'); expect(await page.locator('.quizhost .qq').count()).toBe(1);
    });
  } else {
    test(`M${mi} quiz full score`, async () => {
      const n: number = await page.evaluate(i => A.data.modules[i].quiz.length, mi - 1);
      await page.click('.quizhost [data-submit]'); await page.waitForTimeout(100);
      await expect(page.locator('.quizhost .score')).toContainText(`${n} of ${n}`);
    });
  }
  test(`M${mi} exercise`, async () => {
    const ex = await page.evaluate(i => A.data.modules[i].exercise, mi - 1);
    if (ex.type === 'match' || ex.type === 'symbol') {
      for (const [i, it] of (ex.items as string[][]).entries()) await page.selectOption(`#${ex.id}-${i}`, it[1]);
      await page.click('.exhost [data-check]');
      await expect(page.locator('.exhost .exres')).toContainText(`${ex.items.length} of ${ex.items.length}`);
    } else if (ex.type === 'order') {
      for (let n = 0; n < 40; n++) {
        const order: number[] = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.olist li')].map(l => +l.dataset.k!));
        if (order.every((k, i) => k === i)) break;
        const p = order.findIndex((k, i) => k !== i), j = order.indexOf(p);
        for (let q = j; q > p; q--) await page.click(`[data-up="${q}"]`);
      }
      await page.click('.exhost [data-check]'); await expect(page.locator('.exhost .exres')).toContainText('6 of 6');
    } else {
      await page.fill('.exhost textarea', ex.model); await page.click('.exhost [data-check]');
      await expect(page.locator('.exhost .exres')).toContainText('9 of 9');
    }
  });
  test(`M${mi} module complete`, async () => {
    const st = await page.evaluate(i => A.progress.module(A.data.modules[i]), mi - 1);
    expect(st.complete).toBe(true);
  });
}

/* ---------- libraries ---------- */
test('Equipment search narrows the list', async () => {
  await go(page, 'equipment', 400);
  await page.fill('#eqsearch', 'pump'); const c1 = await page.innerText('.libcount');
  expect(c1.startsWith('14') || c1.startsWith('0')).toBe(false);
});
test('Equipment category filter', async () => {
  await page.fill('#eqsearch', ''); await page.click('[data-cat="heat"]');
  expect((await page.innerText('.libcount')).startsWith('2 of')).toBe(true);
});
test('Equipment A–Z', async () => {
  await page.click('[data-cat=""]'); await page.click('[data-sort="az"]');
  expect((await page.innerText('.libcard b')).startsWith('Air')).toBe(true);
});
test('All equipment and valve detail pages open and are tracked', async () => {
  for (const e of await page.evaluate(() => A.data.equipment.map(e => e.id) as string[])) await go(page, 'equipment-' + e, 40);
  for (const v of await page.evaluate(() => A.data.valves.map(v => v.id) as string[])) await go(page, 'valve-' + v, 40);
  expect(await page.evaluate(() => Object.keys(A.store.state.viewed.equipment).length === A.data.equipment.length && Object.keys(A.store.state.viewed.valves).length === A.data.valves.length)).toBe(true);
});
test('Valve side-by-side compare', async () => {
  await go(page, 'valves', 400); await page.selectOption('#cmp1', 'globe'); await page.selectOption('#cmp2', 'ball');
  const cmp = await page.innerText('.cmpout'); expect(cmp).toContain('Globe valve'); expect(cmp).toContain('Ball valve');
});
test('Glossary search', async () => {
  await go(page, 'glossary', 400); await page.fill('#gsearch', 'trip');
  expect((await page.innerText('.gcount')).startsWith('0 of')).toBe(false);
});

/* ---------- assistant fallback ---------- */
test('Assistant falls back to searching the site when no AI is connected', async () => {
  await page.click('#mentorbtn'); await page.fill('#drawer textarea', 'Why is there a bypass around the control valve?'); await page.keyboard.press('Enter');
  await expect(page.locator('#drawer .clog')).toContainText('OpenPID says', { timeout: 20_000 });
  const m = await page.innerText('#drawer .clog');
  expect(m.includes('Practice drawing') || m.includes('Valves')).toBe(true);
  await page.click('[data-mclose]');
});

/* ---------- final assessment ---------- */
test('Final assessment: all three parts, 100% and passed', async () => {
  await go(page, 'final', 700);
  const mcq: number[] = await page.evaluate(() => A.data.finalAssessment.mcq.map(q => q.a));
  for (const [i, a] of mcq.entries()) await page.click(`.fa .qq[data-i="${i}"] .qo[data-j="${a}"]`);
  await page.click('.fa [data-submit]'); await page.waitForTimeout(100);
  for (const t of await page.evaluate(() => A.data.finalAssessment.tasks.map(t => t.a[0]) as string[])) {
    await page.locator(`.fb g.el[data-id="${t}"]`).first().dispatchEvent('click'); await page.waitForTimeout(420);
  }
  await page.fill('#fin-c', await page.evaluate(() => A.data.modules[7].exercise.model)); await page.click('[data-fc]'); await page.waitForTimeout(150);
  const fr = await page.innerText('.fres'); expect(fr).toContain('100%'); expect(fr).toContain('Passed');
});
test('Final result stored', async () => {
  expect(await page.evaluate(() => A.store.state.final.passed && A.store.state.final.best === 100)).toBe(true);
});

/* ---------- persistence ---------- */
test('Progress persists across reload', async () => {
  const before = await page.evaluate(() => JSON.stringify(A.progress.summary().lessonsDone));
  await page.reload(); await page.waitForFunction(() => !!document.querySelector('#view h1'));
  const after = await page.evaluate(() => JSON.stringify(A.progress.summary().lessonsDone));
  expect(after).toBe(before); expect(Number(after)).toBeGreaterThan(0);
});
test('Dashboard reflects progress', async () => {
  await go(page, 'dashboard', 400); const d = await page.innerText('#view');
  expect(d).toContain('8 / 8'); expect(d).toContain('Resume learning');
});
test('Progress page lists achievements', async () => {
  await go(page, 'progress', 400); await expect(page.locator('#view')).toContainText('Plant-ready reader');
});

/* ---------- drawing review ---------- */
function png(w: number, h: number) {
  const raw = Buffer.concat(Array.from({ length: h }, () => Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 255)])));
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t: string, d: Buffer) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
test('Upload: image opens locally', async () => {
  await go(page, 'upload', 500);
  await page.setInputFiles('#upfile', { name: 't.png', mimeType: 'image/png', buffer: png(400, 300) }); await page.waitForTimeout(400);
  await expect(page.locator('[data-usel]')).toBeEnabled(); await expect(page.locator('.upempty')).toBeHidden();
});
test('Upload: without an image AI service, nothing is sent and it says so', async () => {
  await page.click('[data-usel]'); const bx = (await page.locator('.upcanvas').boundingBox())!;
  await page.mouse.move(bx.x + 100, bx.y + 100); await page.mouse.down(); await page.mouse.move(bx.x + 300, bx.y + 250, { steps: 4 }); await page.mouse.up();
  await page.click('[data-uask]');
  await expect(page.locator('.upout')).toContainText('not available', { timeout: 20_000 });
});
test('Upload: delete clears the drawing', async () => { await page.click('[data-udel]'); await expect(page.locator('.upempty')).toBeVisible(); });

/* ---------- settings ---------- */
test('Settings: reset clears progress', async () => {
  await go(page, 'preferences', 400); await page.click('[data-reset1]'); await page.click('[data-reset2]'); await page.waitForTimeout(100);
  expect(await page.evaluate(() => A.progress.summary().lessonsDone === 0 && !A.store.state.final.passed)).toBe(true);
});
test('No page errors in the whole run', async () => { expect(errors).toEqual([]); });

/* ---------- responsive layout ---------- */
const RESPONSIVE = ['studio', 'drafting-reference', 'dashboard', 'module-2', 'module-4', 'module-6', 'equipment', 'equipment-centrifugal-pump', 'valves', 'drawing', 'walkthrough', 'findit', 'simulator', 'decoder', 'mentor', 'assessments', 'final', 'progress', 'glossary', 'legend', 'upload', 'preferences', 'architecture'];
for (const [w, h, name] of [[390, 844, 'phone'], [360, 740, 'narrow'], [768, 1024, 'tablet'], [1024, 768, 'laptop']] as const) {
  test(`No horizontal page scroll at ${w}px (${name})`, async ({ browser }) => {
    const s = await openSite(browser, { width: w, height: h, route: 'dashboard' });
    const wide: [string, number][] = [];
    for (const r of RESPONSIVE) {
      await go(s.page, r, 200);
      const sw = await s.page.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w + 1) wide.push([r, sw]);
    }
    await s.close();
    expect(wide).toEqual([]);
  });
}
