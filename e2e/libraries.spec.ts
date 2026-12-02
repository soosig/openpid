/* Equipment and valve catalogues, piping reference, abbreviations, symbol legend, assistant search over the
   reference, studio catalogue and the field guide. */
import { test, expect, type Page } from '@playwright/test';
import { go, href, openSite, routeOf } from './helpers.ts';

test.describe.configure({ mode: 'serial' });
let page: Page, errors: string[], close: () => Promise<void>;
test.beforeAll(async ({ browser }) => { ({ page, errors, close } = await openSite(browser, { width: 1300, height: 900 })); });
test.afterAll(() => close());
const count = (sel: string) => page.evaluate(s => document.querySelectorAll(s).length, sel);

/* ---------- data integrity ---------- */
let d: any;
test('Every catalogue symbol renders', async () => {
  d = await page.evaluate(() => {
    const D = A.data, { symSVG, DRAWIO_STENCILS } = A.symbols, miss: string[] = [];
    D.eqCatalog.forEach(e => { if (!symSVG(e.key, 10, 10)) miss.push(e.key); });
    D.valveCatalog.forEach(v => { if (!symSVG(v.sym, 10, 10)) miss.push(v.sym); if (v.alt && !symSVG(v.alt, 10, 10)) miss.push(v.alt); });
    D.piping.fittings.forEach(f => { if (!symSVG(f.sym, 10, 10)) miss.push(f.sym); });
    [D.piping.specialties, D.piping.blinds, D.piping.flanges, D.piping.facings, D.piping.joints].forEach(a => a.forEach(x => { if (!symSVG(x[2], 10, 10)) miss.push(x[2]); }));
    D.actuators.forEach(a => { if (!symSVG(a[2], 10, 10)) miss.push(a[2]); });
    const vf = D.valveCatalog.filter(v => D.valveFields.some(([k]) => !v[k]) || v.cmp.length !== D.valveCmpRows.length).map(v => v.id);
    const ids = new Set(D.eqCatalog.map(e => e.id)), vids = new Set(D.valveCatalog.map(v => v.id));
    return {
      miss, vf, eq: D.eqCatalog.length, eqUnique: ids.size, v: D.valveCatalog.length, vUnique: vids.size, abbr: D.abbr.length, dio: Object.keys(DRAWIO_STENCILS).length,
      coreOk: D.eqCatalog.filter(e => e.core).every(e => D.equipment.some(x => x.id === e.core)), legacyOk: D.valveCatalog.filter(v => v.legacy).every(v => D.valves.some(x => x.id === v.legacy)),
    };
  });
  expect(d.miss).toEqual([]);
});
test('Every valve has all 17 fields and 8 comparison values', () => { expect(d.vf).toEqual([]); });
test('Equipment catalogue ≥ 300 unique entries', () => { expect(d.eq).toBeGreaterThanOrEqual(300); expect(d.eqUnique).toBe(d.eq); });
test('Valve catalogue ≥ 90 unique designs', () => { expect(d.v).toBeGreaterThanOrEqual(90); expect(d.vUnique).toBe(d.v); });
test('Abbreviations ≥ 280', () => { expect(d.abbr).toBeGreaterThanOrEqual(280); });
test('All 452 draw.io stencils loaded', () => { expect(d.dio).toBe(452); });
test('Catalogue links to core lessons resolve', () => { expect(d.coreOk && d.legacyOk).toBe(true); });

/* ---------- equipment ---------- */
test('Equipment page keeps 14 core lessons', async () => {
  await go(page, 'equipment', 500);
  expect(await count('.libgrid:not(.catgrid) .libcard')).toBe(14);
});
test('Equipment search "centrifuge" filters', async () => {
  await page.fill('#eqcat-q', 'centrifuge'); await page.waitForTimeout(150);
  const n = await count('#eqcat .libcard'); expect(n).toBeGreaterThanOrEqual(3); expect(n).toBeLessThanOrEqual(20);
});
test('Equipment family filter (crushers)', async () => {
  await page.fill('#eqcat-q', ''); await page.selectOption('#eqcat-g', 'crush'); await page.waitForTimeout(150);
  expect(await page.evaluate(() => [...document.querySelectorAll('#eqcat .libcard .mono')].every(x => x.textContent!.startsWith('Crushers')))).toBe(true);
});
test('Equipment detail opens from the catalogue', async () => {
  await page.click('#eqcat .libcard'); await page.waitForTimeout(400);
  await expect.poll(() => routeOf(page)).toMatch(/^eqtype-/);
  await expect(page.locator('.dsym svg').first()).toBeVisible();
});
test('Symbol details modal opens', async () => {
  await page.click('.dsym'); await page.waitForTimeout(300);
  expect(await page.evaluate(() => !document.querySelector<HTMLElement>('#modal')!.hidden && !!document.querySelector('.symmodal'))).toBe(true);
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
});
test('A modal closed straight after opening raises no error', async () => {
  const before = errors.length;
  await page.evaluate(() => { A.ui.modal('<p>Quick</p><button type="button">OK</button>'); A.ui.closeModal(); });
  await page.waitForTimeout(100); // longer than the modal's delayed focus
  expect(errors.slice(before)).toEqual([]);
});
test('Core equipment entry links to its full lesson', async () => {
  await go(page, 'eqtype-core-eq_pump', 400);
  await expect(page.locator(`a[href="${href('equipment-centrifugal-pump')}"]`).first()).toBeAttached();
});

/* ---------- valves ---------- */
test('Valve page keeps core lessons and 2-valve compare', async () => {
  await go(page, 'valves', 500);
  expect(await count('.libgrid:not(.catgrid) .libcard')).toBe(14); await expect(page.locator('#cmp1')).toBeAttached();
});
test('Valve family filter: check valves', async () => {
  await page.selectOption('#vcat-g', 'nonreturn'); await page.waitForTimeout(150);
  expect(await count('#vcat .libcard')).toBeGreaterThanOrEqual(10);
});
test('Valve search "trunnion"', async () => {
  await page.selectOption('#vcat-g', ''); await page.fill('#vcat-q', 'trunnion'); await page.waitForTimeout(150);
  expect(await page.evaluate(() => [...document.querySelectorAll('#vcat .libcard b')].some(b => /Trunnion/i.test(b.textContent!)))).toBe(true);
});
test('Four-valve comparison table', async () => { expect(await count('.vcmpout thead th')).toBe(5); });
test('Comparison works with two valves', async () => {
  await page.selectOption('.vcmp[data-n="3"]', ''); await page.selectOption('.vcmp[data-n="4"]', ''); await page.waitForTimeout(150);
  expect(await count('.vcmpout thead th')).toBe(3);
});
test('Actuation and fail-position table present', async () => { expect(await count('#vact tbody tr')).toBeGreaterThanOrEqual(12); });
test('Valve detail shows all populated fields', async () => {
  await go(page, 'vtype-psv-pilot', 400); expect(await count('.kv.wide dt')).toBeGreaterThanOrEqual(17);
});

/* ---------- piping ---------- */
test('Piping page: all sections present', async () => {
  await go(page, 'piping', 600);
  expect(await page.evaluate(() => ['pcodes', 'psize', 'pclass', 'pvs', 'pmat', 'ppms', 'pfit', 'pflg', 'pjoint', 'pspec', 'pblind', 'pins', 'pprot', 'psvc', 'pcfg', 'pfaq', 'pline'].every(i => document.getElementById(i)))).toBe(true);
});
test('Cross-section: NPS 4 Sch 40 ID = 4.026 in', async () => { await expect(page.locator('.xsout')).toContainText('4.026'); });
test('Cross-section: NPS 6 Sch 160 wall 0.719, ID 5.187', async () => {
  await page.selectOption('#xs-nps', '6'); await page.selectOption('#xs-sch', '160'); await page.waitForTimeout(150);
  const t = await page.innerText('.xsout'); expect(t).toContain('0.719'); expect(t).toContain('5.187');
});
test('Fitting search "olet"', async () => {
  await page.fill('#pf-q', 'olet'); await page.waitForTimeout(150);
  const n = await count('.fitcard'); expect(n).toBeGreaterThanOrEqual(3); expect(n).toBeLessThanOrEqual(10);
});
test('Fitting card expands with details', async () => {
  await page.click('.fitcard summary'); await expect(page.locator('.fitcard[open] .kv dt').first()).toBeAttached();
});
test('Line styles table renders', async () => { expect(await count('#pline tbody tr svg')).toBeGreaterThanOrEqual(15); });
test('Configurations drawn', async () => { expect(await count('.cfgsvg')).toBe(18); });
test('FAQ entries', async () => { expect(await count('#pfaq details')).toBeGreaterThanOrEqual(13); });

/* ---------- abbreviations ---------- */
test('Abbreviation search: RTJ = ring-type joint', async () => {
  await go(page, 'abbreviations', 400); await page.fill('#ab-q', 'RTJ'); await page.waitForTimeout(150);
  expect(await page.evaluate(() => /ring.type joint/i.test(document.querySelector('.abbrout')!.textContent!))).toBe(true);
});
test('Abbreviation topic filter', async () => {
  await page.fill('#ab-q', ''); await page.selectOption('#ab-c', 'safety'); await page.waitForTimeout(150);
  expect(await count('.abbrout h2')).toBe(1);
});

/* ---------- legend ---------- */
test('Legend keeps its original panels', async () => {
  await go(page, 'legend', 700); await expect(page.locator('.minis').first()).toBeAttached();
});
test('Complete symbol legend ≥ 600 symbols', async () => { expect(await count('.legcell')).toBeGreaterThanOrEqual(600); });
test('Legend search "spectacle"', async () => {
  await page.fill('#lg-q', 'spectacle'); await page.waitForTimeout(200);
  const n = await count('.legcell'); expect(n).toBeGreaterThanOrEqual(1); expect(n).toBeLessThanOrEqual(6);
});
const pipingLink = `.symmodal a[href^="${href('piping')}"]`;
test('Legend cell opens explanation with reference link', async () => {
  await page.click('.legcell'); await page.waitForTimeout(300);
  await expect(page.locator(pipingLink)).toBeAttached();
});
test('Reference link jumps to the piping entry', async () => {
  await page.click(pipingLink); await page.waitForTimeout(900);
  await expect.poll(() => routeOf(page)).toBe('piping');
  await expect(page.locator('[id^=pb-]').first()).toBeAttached();
});

/* ---------- assistant search over the reference ---------- */
test('Mentor answers Class 150 vs Schedule 40 from the course', async () => {
  await go(page, 'mentor', 500);
  expect(await page.evaluate(() => A.mentor.offline('What is the difference between Class 150 and Schedule 40?', false))).toContain('wall-thickness');
});
test('Mentor resolves abbreviation RO', async () => {
  expect((await page.evaluate(() => A.mentor.offline('What does RO mean?', false))).toLowerCase()).toContain('restriction orifice');
});
test('Mentor finds valve catalogue entries', async () => {
  expect((await page.evaluate(() => A.mentor.offline('swing check vs dual plate check', false))).toLowerCase()).toContain('check');
});

/* ---------- studio catalogue ---------- */
test('Studio offers draw.io stencils by family, no fixed-letter instruments', async () => {
  const sc = await page.evaluate(() => { const c = A.data.studioCatalog; return { inst: c.filter(x => x.key.startsWith('dio_instruments')).length, dio: c.filter(x => x.cls === 'drawio').length, cats: new Set(c.filter(x => x.cls === 'drawio').map(x => x.cat)).size }; });
  expect(sc.inst).toBe(0); expect(sc.dio).toBeGreaterThanOrEqual(400); expect(sc.cats).toBeGreaterThanOrEqual(20);
});

/* ---------- field guide ---------- */
test('Field guide: 10 incident cases, 6 drawn', async () => {
  await go(page, 'field-guide', 600);
  expect(await count('.fgcase')).toBe(10); expect(await count('.fgfig')).toBe(6);
});
test('Incident drawing switches to corrected state', async () => {
  await page.click('[data-case="williams"][data-on="1"]'); await page.waitForTimeout(100);
  await expect(page.locator('[data-fig=williams] .fgood').first()).toBeAttached();
});
test('Edge-case topics with source flags', async () => {
  expect(await count('.fgtopic')).toBeGreaterThanOrEqual(18); expect(await count('.fgtopic .pill')).toBeGreaterThanOrEqual(18);
});
test('Edge-case search "DIB"', async () => {
  await page.fill('#fg-q', 'DIB'); await page.waitForTimeout(150);
  const n = await count('.fgtopic'); expect(n).toBeGreaterThanOrEqual(1); expect(n).toBeLessThanOrEqual(3);
});
test('Terminology quiz scores an answer', async () => {
  await page.click('.fgq .qo[data-k="1"]'); await expect(page.locator('.fgscore')).toContainText('answered');
});
test('Package checklist ticks and counts', async () => {
  await page.click('#pack-pump summary'); await page.click('[data-ck="pump:0"]'); await page.waitForTimeout(100);
  expect((await page.innerText('[data-pc=pump]')).startsWith('1 /')).toBe(true);
});
test('Checklist ticks persist on this device', async () => {
  await page.reload(); await page.waitForFunction(() => !!document.querySelector('#view h1')); await page.waitForTimeout(400);
  await expect(page.locator('[data-ck="pump:0"]')).toBeChecked();
});
test('Free resources and books listed with links', async () => { expect(await count('#fg-lib a[href^=http]')).toBeGreaterThanOrEqual(18); });
test('No pirated-host links anywhere', async () => {
  expect(await page.evaluate(() => /pdfcoffee|scribd|epdf|kupdf|idoc\.pub/i.test(document.body.innerHTML))).toBe(false);
});
test('Valve entry links to its field notes', async () => {
  await go(page, 'vtype-dbb-valve', 400); await expect(page.locator('.fglink a[data-anchor=topic-dbb]')).toBeAttached();
});
test('Equipment entry links to its package checklist', async () => {
  await go(page, 'eqtype-core-eq_pump', 400); await expect(page.locator('.fglink a[data-anchor=pack-pump]')).toBeAttached();
});
test('Piping page links to field guide; codes table extended', async () => {
  await go(page, 'piping', 500);
  await expect(page.locator(`#pblind a[href^="${href('field-guide')}"]`).first()).toBeAttached();
  expect(await count('#pcodes tbody tr')).toBeGreaterThanOrEqual(55);
});
test('Mentor finds field-guide incidents', async () => {
  expect(await page.evaluate(() => A.mentor.offline('Williams reboiler car seal relief', false))).toContain('Field guide');
});

/* ---------- small screens ---------- */
for (const w of [390, 768]) {
  test(`No horizontal page scroll at ${w}px on new pages`, async () => {
    await page.setViewportSize({ width: w, height: 800 });
    const bad: string[] = [];
    for (const r of ['equipment', 'valves', 'piping', 'abbreviations', 'legend', 'vtype-gate', 'eqtype-core-eq_pump', 'field-guide']) {
      await go(page, r, 300);
      if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) bad.push(r);
    }
    expect(bad).toEqual([]);
  });
}
test('No page errors', () => { expect(errors).toEqual([]); });
