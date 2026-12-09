/* Drafting studio: palette, placement, ports and attached lines, line numbers, tag schemes, rule checks,
   registers, conventions, exports (SVG, PNG, PDF, DXF, JSON), saving, import and leaving the studio. */
import { readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test, expect, type Page } from '@playwright/test';
import { go, openSite } from './helpers.ts';

test.describe.configure({ mode: 'serial' });
let page: Page, errors: string[], close: () => Promise<void>;
test.beforeAll(async ({ browser }) => {
  ({ page, errors, close } = await openSite(browser, { width: 1600, height: 1000, route: 'studio', downloads: true }));
  await page.waitForFunction(() => !!A.studio?.ui?.state?.svg); await page.waitForTimeout(500);
});
test.afterAll(() => close());

const TMP = tmpdir();
/** Screen position of a point in drawing coordinates. */
const scr = (x: number, y: number) => page.evaluate(([x, y]) => { const m = A.studio.ui.state.svg.getScreenCTM(); return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] as [number, number]; }, [x, y]);
const S = <T = any>(fn: (st: any) => T) => page.evaluate(`(${fn.toString()})(A.studio.ui.state)`) as Promise<T>;

/* ---------- palette ---------- */
test('Palette lists symbols with categories', async () => {
  expect(await page.evaluate(() => document.querySelectorAll('.st-ptile').length)).toBeGreaterThan(200);
});
test('Palette search filters', async () => {
  await page.fill('#st-psearch', 'check'); await page.waitForTimeout(100);
  const n = await page.evaluate(() => document.querySelectorAll('.st-ptile').length);
  expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(40);
});
test('Category filter', async () => {
  await page.fill('#st-psearch', ''); await page.selectOption('#st-pcat', 'Pressure relief and safety'); await page.waitForTimeout(100);
  const cats = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.st-ptile')].map(b => b.dataset.key));
  expect(cats.length).toBeGreaterThanOrEqual(8);
  await page.selectOption('#st-pcat', '');
});

/* ---------- placement ---------- */
let placed: any;
test('Click-to-place adds an instrument with generated loop number', async () => {
  const n0 = await S(s => s.doc.items.length);
  await page.fill('#st-psearch', 'PIC'); await page.waitForTimeout(100); await page.click('.st-ptile[data-key="inst:PIC"]');
  const [x, y] = await scr(600, 800); await page.mouse.click(x, y); await page.waitForTimeout(200);
  placed = await S(s => s.doc.items[s.doc.items.length - 1]);
  expect(await S(s => s.doc.items.length)).toBe(n0 + 1);
  expect(placed.inst.letters).toBe('PIC'); expect(placed.inst.loop).toBe('105');
});
test('Placed symbol snaps to grid', async () => { expect(placed.x % 10).toBe(0); expect(placed.y % 10).toBe(0); });
let g: any;
test('Drag-and-drop placement', async () => {
  await page.fill('#st-psearch', 'gate valve'); await page.waitForTimeout(100);
  const [x2, y2] = await scr(400, 800);
  await page.evaluate(([x, y]) => {
    const dt = new DataTransfer(); const t = document.querySelector('.st-ptile[data-key="v_gate_none"]')!;
    t.dispatchEvent(new DragEvent('dragstart', { dataTransfer: dt, bubbles: true }));
    const c = document.querySelector('.st-canvas')!;
    c.dispatchEvent(new DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true, clientX: x, clientY: y }));
    c.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true, clientX: x, clientY: y }));
  }, [x2, y2]);
  await page.waitForTimeout(200); g = await S(s => s.doc.items.at(-1));
  expect(g.key).toBe('v_gate_none'); expect(Math.abs(g.x - 400)).toBeLessThanOrEqual(10);
});

/* ---------- lines ---------- */
test('Line tool: starts attached to a port, orthogonal bends, line number generated', async () => {
  await page.click('[data-tool="line"]');
  const pw: number[][] = await S(s => { const v = s.doc.items.at(-1); return A.studio.ports(v).map(p => A.studio.toWorld(v, p.px, p.py)); });
  const a = await scr(pw[1][0], pw[1][1]); await page.mouse.click(...a); await page.waitForTimeout(80);
  const b = await scr(520, 760); await page.mouse.click(...b); await page.waitForTimeout(80);
  const c = await scr(pw[1][0] + 200, 760); await page.mouse.dblclick(...c); await page.waitForTimeout(250);
  const L = await S(s => s.doc.lines.at(-1));
  expect(L.a?.id).toBe(g.id);
  const pts: number[][] = L.pts;
  expect(pts.slice(0, -1).every((p, i) => Math.abs(p[0] - pts[i + 1][0]) < 0.6 || Math.abs(p[1] - pts[i + 1][1]) < 0.6)).toBe(true);
  expect(L.des.seq).toBe('1003');
});
test('Line designation follows the ISA-style course format [Size]-[Fluid]-[Seq]-[Class]-[Ins]', async () => {
  expect(await S(s => A.studio.lineNumber(s.doc, s.doc.lines.at(-1)))).toBe('2"-CS-1003-1501');
});
test('Validation: signal with missing destination', async () => {
  await page.selectOption('#st-ltype', 'electric');
  const pic: number[] = await S(s => { const v = s.doc.items.find(i => i.inst && i.inst.letters === 'PIC'); const p = A.studio.ports(v).find(q => q.n === 'E'); return A.studio.toWorld(v, p.px, p.py); });
  const a = await scr(pic[0], pic[1]); await page.mouse.click(...a);
  const e2 = await scr(pic[0] + 80, pic[1]); await page.mouse.dblclick(...e2); await page.waitForTimeout(500);
  expect(await S(s => s.checks.map(c => c.sev + '|' + c.code))).toContain('warning|sig-open');
  await page.keyboard.press('Escape'); await page.click('[data-tool="select"]');
});

/* ---------- editing ---------- */
let v: any;
test('Moving a symbol keeps the connected line attached', async () => {
  v = await page.evaluate(id => A.studio.ui.state.doc.items.find(i => i.id === id), g.id);
  const s0 = await scr(v.x, v.y), s1 = await scr(v.x + 60, v.y - 40);
  await page.mouse.move(...s0); await page.mouse.down(); await page.mouse.move(s0[0] + 10, s0[1]); await page.mouse.move(...s1, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(300);
  const res = await page.evaluate(id => { const s = A.studio.ui.state, v = s.doc.items.find(i => i.id === id), l = s.doc.lines.find(l => l.a && l.a.id === v.id); const p = A.studio.ports(v)[1]; const w = A.studio.toWorld(v, p.px, p.py); return { x: v.x, y: v.y, end: l.pts[0], port: w }; }, g.id);
  expect(Math.abs(res.x - (v.x + 60))).toBeLessThan(1);
  expect(Math.abs(res.end[0] - res.port[0])).toBeLessThan(0.5); expect(Math.abs(res.end[1] - res.port[1])).toBeLessThan(0.5);
});
const itemX = () => page.evaluate(id => A.studio.ui.state.doc.items.find(i => i.id === id).x, g.id);
test('Undo restores position', async () => { await page.keyboard.press('Control+z'); await page.waitForTimeout(150); expect(Math.abs(await itemX() - v.x)).toBeLessThan(1); });
test('Redo reapplies', async () => { await page.keyboard.press('Control+y'); await page.waitForTimeout(150); expect(Math.abs(await itemX() - (v.x + 60))).toBeLessThan(1); });
test('Rotate 90° with R', async () => {
  await page.keyboard.press('r'); await page.waitForTimeout(150);
  expect(await page.evaluate(id => A.studio.ui.state.doc.items.find(i => i.id === id).rot, g.id)).toBe(90);
});
test('Resize from properties', async () => {
  await page.evaluate(() => { const i = document.querySelector<HTMLInputElement>('.st-sidebody input[type=range]')!; i.value = '1.5'; i.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.waitForTimeout(150);
  expect(Math.abs(await page.evaluate(id => A.studio.ui.state.doc.items.find(i => i.id === id).s, g.id) - 1.5)).toBeLessThan(0.01);
});
const checksFor = (id: string) => page.evaluate(id => A.studio.ui.state.checks.filter(c => c.ref.id === id).map(c => c.code) as string[], id);
test('Validation: untagged valve flagged', async () => { await page.waitForTimeout(400); expect(await checksFor(g.id)).toContain('untagged-valve'); });
test('Marking untagged clears the warning', async () => {
  await page.check('.st-sidebody input[data-k="untagged"]'); await page.waitForTimeout(450);
  expect(await checksFor(g.id)).not.toContain('untagged-valve');
});
test('Copy/paste renumbers the loop (no duplicate)', async () => {
  const selectPic = () => S(s => { const v = s.doc.items.find(i => i.inst && i.inst.letters === 'PIC'); s.sel = new Set([v.id]); });
  await selectPic(); await page.click('.st-canvas'); await selectPic();
  await page.keyboard.press('Control+c'); await page.keyboard.press('Control+v'); await page.waitForTimeout(200);
  const pics: string[] = await S(s => s.doc.items.filter(i => i.inst && i.inst.letters === 'PIC').map(i => i.inst.loop));
  expect(pics).toHaveLength(2); expect(pics[0]).not.toBe(pics[1]);
});
test('Duplicate tag detection', async () => {
  await S(s => { const ps = s.doc.items.filter(i => i.inst && i.inst.letters === 'PIC'); ps[1].inst.loop = ps[0].inst.loop; });
  await page.evaluate(() => A.studio.ui.side());
  expect(await S(s => A.studio.check(s.doc).filter(c => c.code === 'dup-tag').length)).toBe(2);
});
let codes: string[] = [];
test('Incorrect classification (repeated function letter) is an error', async () => {
  await S(s => { const ps = s.doc.items.filter(i => i.inst && i.inst.letters === 'PIC'); ps[1].inst.letters = 'PIIC'; ps[0].inst.loop = ''; });
  codes = await S(s => A.studio.check(s.doc).map(c => c.code));
  expect(codes).toContain('bad-class');
});
test('Missing loop number flagged', async () => { expect(codes).toContain('no-loop'); });

/* ---------- tag schemes and line numbers ---------- */
test('Tag schemes: sequential, area-based, line-based', async () => {
  const res = await S(s => {
    const d = JSON.parse(JSON.stringify(s.doc)); const o: Record<string, string> = {};
    d.config.tag.scheme = 'sequential'; d.config.tag.digits = 3; o.seq = A.studio.nextLoop(d);
    d.config.tag.scheme = 'area'; d.config.tag.area = '2'; o.area = A.studio.nextLoop(d);
    d.config.tag.scheme = 'line'; d.config.tag.lineField = 'seq'; const ft = d.items.find(i => i.inst && i.inst.letters === 'FT'); o.line = A.studio.nextLoop(d, ft);
    d.config.tag.lineField = 'class'; o.lineClass = A.studio.nextLoop(d, ft); return o;
  });
  expect(res).toEqual({ seq: '001', area: '201', line: '1002', lineClass: '1501' });
});
/** Parse a line number with the reference document's designation format (the drawing itself uses the ISA-style preset). */
const parseRef = (no: string) => page.evaluate(no => { const d = JSON.parse(JSON.stringify(A.studio.ui.state.doc)); d.config.lineFormat = JSON.parse(JSON.stringify(A.data.studioConventions.refdoc.lineFormat)); return A.studio.parseLineNumber(d, no); }, no);
test('Parse reference example 4-CS-1501-I-A', async () => {
  const pr = await parseRef('4-CS-1501-I-A');
  expect(pr.ok).toBeTruthy(); expect(pr.des).toEqual({ size: '4', fluid: 'CS', class: '1501', ins: 'I', seq: 'A' });
});
test('Parse without the optional insulation field', async () => {
  const pr = await parseRef('4-CS-1501-A');
  expect(pr.ok).toBeTruthy(); expect(pr.des.seq).toBe('A'); expect(pr.des.class).toBe('1501');
});

/* ---------- registers ---------- */
test('Instrument index shows drawing instruments', async () => {
  await page.click('[data-act="registers"]'); await page.waitForTimeout(200);
  expect(await page.evaluate(() => document.querySelectorAll('.st-reg tbody tr').length)).toBeGreaterThanOrEqual(9);
});
test('Editing a description in the index updates the drawing item', async () => {
  await page.evaluate(() => { const i = document.querySelector<HTMLInputElement>('.st-reg input[data-desc]')!; i.value = 'EDITED DESC'; i.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.waitForTimeout(150);
  expect(await S(s => s.doc.items.some(i => i.desc === 'EDITED DESC'))).toBe(true);
});
test('Line list: one row per line number, from drawing lines', async () => {
  await page.click('[data-reg="lines"]'); await page.waitForTimeout(150);
  const rows = await page.evaluate(() => [...document.querySelectorAll('.st-reg tbody tr td:first-child')].map(t => t.textContent!));
  expect(rows.filter(t => t === '4"-CS-1001-1501-I')).toHaveLength(1);
  expect(rows.some(t => t.startsWith('2"-CS-1003-1501'))).toBe(true);
});
test('Legend register lists project symbols', async () => {
  await page.click('[data-reg="legend"]'); await page.waitForTimeout(150);
  expect(await page.evaluate(() => document.querySelectorAll('.st-reg tbody tr').length)).toBeGreaterThanOrEqual(10);
});
test('Symbol not in project legend is flagged', async () => {
  await page.evaluate(() => { const b = [...document.querySelectorAll<HTMLElement>('[data-legrm]')].find(b => b.dataset.legrm === 'v_gate_hw')!; b.click(); });
  await page.waitForTimeout(450);
  expect(await S(s => s.checks.map(c => c.code))).toContain('not-in-legend');
});
test('Adding a revision updates the title block revision', async () => {
  await page.click('[data-reg="revs"]'); await page.click('[data-revadd]'); await page.waitForTimeout(150);
  expect(await S(s => s.doc.meta.rev)).toBe('B');
});

/* ---------- conventions ---------- */
test('ISA-style preset (the default): pneumatic slashes, software links with circles, number format with inch mark', async () => {
  await page.click('[data-side="settings"]'); await page.selectOption('.st-sidebody select[data-k="convention"]', 'isa');
  await page.click('[data-set="apply"]'); await page.click('[data-ok]'); await page.waitForTimeout(250);
  const cfg = await S(s => s.doc.config);
  expect(cfg.lines.pneumatic.marks).toBe('slash'); expect(cfg.lines.data.marks).toBe('o'); expect(cfg.lineFormat.inchMark).toBeTruthy(); expect(cfg.lineFormat.fields[2]).toBe('seq');
  expect(await S(s => A.studio.lineNumber(s.doc, s.doc.lines[0]))).toBe('4"-CS-1001-1501-I');
});
test('Line numbers re-render in the format of another preset', async () => {
  await page.selectOption('.st-sidebody select[data-k="convention"]', 'refdoc');
  await page.click('[data-set="apply"]'); await page.click('[data-ok]'); await page.waitForTimeout(250);
  expect(await S(s => A.studio.lineNumber(s.doc, s.doc.lines[0]))).toBe('4-CS-1501-I-1001');
  expect(await S(s => s.doc.config.lines.pneumatic.dash)).toBe('8 4');
});
test('PLC symbol variant configurable', async () => {
  await page.selectOption('.st-sidebody select[data-k="plc"]', 'triangle'); await page.waitForTimeout(100);
  expect(await S(s => s.doc.config.plc)).toBe('triangle');
});
test('Location modifiers change the symbol geometry', async () => {
  const body: string[] = await page.evaluate(() => ['field', 'primary', 'aux', 'behind', 'auxbehind'].map(l => A.studio.instBody({ letters: 'FT', loop: '1', shape: 'discrete', loc: l }, 'diamond')));
  const count = (s: string, sub: string) => s.split(sub).length - 1;
  expect(count(body[0], '<path')).toBe(0); expect(body[1]).toContain('H42'); expect(count(body[2], 'M6')).toBe(2);
  expect(body[3]).toContain('stroke-dasharray'); expect(body[4]).toContain('stroke-dasharray');
});

/* ---------- exports ---------- */
const files: Record<string, string> = {}, sizes: Record<string, number> = {};
test('SVG export', async () => {
  await page.click('[data-menu="export"]'); await page.waitForTimeout(100);
  for (const [kind, ext] of [['svg', '.svg'], ['png', '.png'], ['pdf', '.pdf'], ['dxf', '.dxf'], ['json', '.json']]) {
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click(`[data-exp="${kind}"]`)]);
    const p = path.join(TMP, `openpid_exp_${kind}${ext}`); await dl.saveAs(p); files[kind] = p; sizes[kind] = statSync(p).size;
  }
  expect(sizes.svg).toBeGreaterThan(20000);
});
test('PNG export', () => { expect(sizes.png).toBeGreaterThan(50000); });
test('PDF export', () => { expect(sizes.pdf).toBeGreaterThan(50000); });
test('DXF export', () => { expect(sizes.dxf).toBeGreaterThan(20000); });
test('JSON export', () => { expect(sizes.json).toBeGreaterThan(3000); });
test('SVG contains tags, line numbers, title block and legend', () => {
  const svg = readFileSync(files.svg, 'utf8');
  expect(svg).toContain('FIC'); expect(svg).toContain('4-CS-1501-I-1001'); expect(svg).toContain('LEGEND');   // exported after switching to the reference preset
});
test('PDF is well-formed', () => {
  const pdf = readFileSync(files.pdf);
  expect(pdf.subarray(0, 8).toString('latin1')).toBe('%PDF-1.4'); expect(pdf.includes('startxref')).toBe(true); expect(pdf.includes('/DCTDecode')).toBe(true);
});
test('DXF has R12 header, layers, polylines and text', () => {
  const dxf = readFileSync(files.dxf, 'utf8');
  for (const k of ['AC1009', 'POLYLINE', 'TEXT', 'PROCESS', 'DASHED']) expect(dxf).toContain(k);
  expect(dxf.trimEnd().endsWith('EOF')).toBe(true);
});

/* ---------- saving and import ---------- */
let snap = '';
test('Project saved and reopened after reload', async () => {
  await page.keyboard.press('Escape');
  if (await page.isVisible('#modal .mclose')) await page.click('#modal .mclose');
  snap = await S(s => JSON.stringify({ n: s.doc.items.length, l: s.doc.lines.length, id: s.doc.id }));
  await page.waitForTimeout(600); await page.reload(); await page.waitForFunction(() => !!A.studio?.ui?.state?.svg); await page.waitForTimeout(500);
  expect(await S(s => JSON.stringify({ n: s.doc.items.length, l: s.doc.lines.length, id: s.doc.id }))).toBe(snap);
});
test('Import a project file (JSON) and keep editing', async () => {
  await page.click('[data-menu="project"]'); await page.waitForTimeout(100);
  await page.setInputFiles('.st-file', files.json); await page.waitForTimeout(400);
  const cnt = await S(s => Object.keys(s.all.projects).length), cur = await S(s => s.doc.items.length);
  expect(cnt).toBeGreaterThanOrEqual(2); expect(cur).toBe(JSON.parse(snap).n);
});
test('Invalid project files are rejected with a message', async () => {
  const bad = await page.evaluate(() => { try { A.studio.migrate({ foo: 1 }); return 'no'; } catch (e) { return (e as Error).message; } });
  expect(bad).toContain('Not a P&ID');
});

/* ---------- leaving the studio ---------- */
test('Existing routes still render after studio (no errors)', async () => {
  if (await page.isVisible('#modal .mclose')) await page.click('#modal .mclose');
  for (const r of ['dashboard', 'drawing', 'simulator', 'decoder', 'module-3', 'legend']) await go(page, r, 250);
  expect(errors).toEqual([]);
});
test('Studio mode class removed when leaving', async () => {
  expect(await page.evaluate(() => document.body.classList.contains('studio-mode'))).toBe(false);
});
test('Coming back to the studio keeps it working after a key press', async () => {
  await go(page, 'studio', 600); await go(page, 'home', 200); await go(page, 'studio', 600);
  await page.keyboard.press('Escape'); await page.keyboard.press('Shift');
  expect(await page.evaluate(() => !!A.studio.ui.state && A.studio.ui.state.root.isConnected && document.body.classList.contains('studio-mode'))).toBe(true);
});
