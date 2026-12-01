/* Regression checks for the accuracy and accessibility audit: each check pins down something that was once wrong. */
import { test, expect, type Page } from '@playwright/test';
import { go, openSite, routeOf } from './helpers.ts';

test.describe.configure({ mode: 'serial' });
let page: Page, errors: string[], close: () => Promise<void>;
test.beforeAll(async ({ browser }) => { ({ page, errors, close } = await openSite(browser, { width: 1366, height: 860 })); });
test.afterAll(() => close());
/** The offline assistant's answer to a question, as text. */
const ask = (q: string) => page.evaluate(q => { const d = document.createElement('div'); d.innerHTML = A.mentor.offline(q); return d.textContent!; }, q);

/* section addresses open their page instead of falling back to the home page */
for (const [sec, owner] of [['pcodes', 'piping'], ['fg-edge', 'field-guide'], ['ln-dec', 'line-numbers'], ['vact', 'valves'], ['allsym', 'legend']]) {
  test(`Section address #${sec} opens the ${owner} page at that section`, async () => {
    await page.evaluate(s => { location.hash = s; }, sec); await page.waitForTimeout(900);
    await expect.poll(() => routeOf(page)).toBe(owner);
    expect(await page.evaluate(() => location.hash)).toBe('#' + sec);
    expect(Math.abs(await page.evaluate(s => document.getElementById(s)!.getBoundingClientRect().top, sec))).toBeLessThan(400);
  });
}

/* ISA-5.1 readings fixed in the audit */
let dec: Record<string, [string, string]>;
test('TJR reads as a temperature scanning recorder', async () => {
  dec = await page.evaluate(() => Object.fromEntries(['TJR', 'LZT-101', 'VXT', 'FICC-101', 'TZ'].map(t => { const d = A.decoder.decode(t); return [t, [d.status, d.name]]; })));
  expect(dec.TJR).toEqual(['ok', 'Temperature scanning recorder']);
});
test('LZT reads as a level transmitter in a safety instrumented system', () => {
  expect(dec['LZT-101'][0]).toBe('ok'); expect(dec['LZT-101'][1]).toContain('safety instrumented system');
});
test('VXT reads as a vibration X-axis transmitter', () => { expect(dec.VXT).toEqual(['ok', 'Vibration X-axis transmitter']); });
test('A repeated function letter is flagged, not read twice (FICC)', () => { expect(dec['FICC-101']).toEqual(['partial', 'Flow indicating controller']); });
test('A bare TZ still reads as a temperature actuator', () => { expect(dec.TZ).toEqual(['ok', 'Temperature actuator']); });
test("User's choice letters B and N read as user-defined, with a legend note", async () => {
  const uc = await page.evaluate(() => ['LBI-2', 'FNC-4'].map(t => { const d = A.decoder.decode(t); return [d.status, d.name, d.ambiguity.join(' ')]; }));
  expect(uc.map(u => u.slice(0, 2))).toEqual([['ok', 'Level user-defined indicator'], ['ok', 'Flow user-defined controller']]);
  for (const u of uc) expect(u[2]).toContain('project legend');
});
test('Decoder names are clean for every letter combination (no gaps or "undefined")', async () => {
  const bad = await page.evaluate(() => {
    const L = A.data.letters, F: string[] = L.first.map(r => r[0]), S: string[] = L.succ.map(r => r[0]).concat(['H', 'L', 'HH', 'LL']), bad: string[] = [];
    F.forEach(f => S.forEach(a => ['', ...S].forEach(c => { const t = f + a + c, d = A.decoder.decode(t); if (d.name && (/ {2}|undefined|NaN/.test(d.name) || d.name !== d.name.trim())) bad.push(t + ': ' + d.name); })));
    return bad;
  });
  expect(bad).toEqual([]);
});

/* catalogue accuracy */
test('Stop-check valve isolates when screwed down', async () => {
  const sc = await page.evaluate(() => A.data.valveCatalog.find(v => v.id === 'check-stop'));
  expect(sc.flow.startsWith('Isolation: yes')).toBe(true); expect(sc.cmp[0].startsWith('Yes')).toBe(true);
});
test('Every equipment entry has a full description', async () => {
  expect(await page.evaluate(() => A.data.eqCatalog.filter(e => (e.desc || '').length < 52).map(e => e.id))).toEqual([]);
});
test('Equipment filter lists no empty groups', async () => {
  await go(page, 'equipment', 600);
  const opts = await page.evaluate(() => [...document.querySelectorAll('#view .libsel option')].map(o => o.textContent!));
  expect(opts.filter(o => o.endsWith('(0)'))).toEqual([]);
});
test('PN (EN 1092 pressure rating) is in the abbreviations', async () => {
  const pn = await page.evaluate(() => A.data.abbr.find(a => a[0] === 'PN'));
  expect(pn?.[1]).toContain('EN 1092');
});

/* field-guide incident facts corrected against the CSB reports */
let fg: Record<string, string>;
test('Kuraray: lower design pressure, as CSB recommended (not a set-pressure claim)', async () => {
  fg = await page.evaluate(() => Object.fromEntries(A.data.fieldGuide.cases.map(c => [c.id, c.what])));
  expect(fg.kuraray).toContain('design pressure'); expect(fg.kuraray).not.toContain('set pressure');
});
test('BP Texas City: transmitter calibrated for SG 0.8 from a 1975 data sheet', () => {
  expect(fg.bp).toContain('0.8'); expect(fg.bp).toContain('1975'); expect(fg.bp).not.toContain('6.5 ft');
});
test('Formosa: reactors D306 and D310, earlier Baton Rouge release in 2003', () => {
  for (const k of ['D306', 'D310', '2003']) expect(fg.formosa).toContain(k);
});
test('Loy-Lange: four deaths, one employee and three members of the public', () => { expect(fg.loylange).toContain('three members of the public'); });

/* offline assistant: line numbers and tag look-alikes */
test('Assistant decodes a line number field by field', async () => {
  const a = await ask('What does 6"-P-1001-B1A-H mean?');
  for (const k of ['reads as a line number', 'Piping class', 'Heat conservation']) expect(a).toContain(k);
});
test('Assistant does not read B31.3 as an instrument tag', async () => {
  const a = await ask('What is ASME B31.3?'); expect(a).not.toContain('Burner'); expect(a).toContain('B31.3');
});
test('Assistant does not read PN16 as a pressure instrument', async () => {
  const a = await ask('What does PN16 mean?'); expect(a).not.toContain('PN-16'); expect(a).toContain('Pression nominale');
});
test('Assistant treats P-101 as an equipment tag', async () => {
  const a = await ask('What is P-101?'); expect(a).toContain('equipment tag'); expect(a).not.toContain('P-101: Pressure');
});
test('Assistant reads bare tag letters (TJR)', async () => { expect(await ask('What does TJR mean?')).toContain('Temperature scanning recorder'); });
test('Assistant prefers the abbreviation when letters are not a clean tag (ESD)', async () => {
  const a = await ask('What is ESD-101?'); expect(a).toContain('Emergency shutdown'); expect(a).not.toContain('Voltage switch');
});
test('Assistant link opens the line number decoder with the value filled in', async () => {
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'tmpans'; d.innerHTML = A.mentor.offline('What does 3"-CWS-1201-B1A mean?'); document.body.appendChild(d); });
  await page.click('#tmpans a[data-lineno]'); await page.waitForTimeout(700);
  await expect.poll(() => routeOf(page)).toBe('line-numbers'); await expect(page.locator('#ln-in')).toHaveValue('3"-CWS-1201-B1A');
  await page.evaluate(() => document.getElementById('tmpans')!.remove());
});

/* PDF export: exact ISO 216 page sizes */
test('PDF pages are exactly A1, A2 and A3', async () => {
  await go(page, 'studio', 900);
  const sizes: Record<string, number[]> = await page.evaluate(async () => {
    const out: Record<string, number[]> = {};
    for (const sz of ['A1', 'A2', 'A3']) { const d = A.studio.newProject('Size test', 'refdoc'); d.meta.size = sz; const t = await (await A.studio.pdfBytes(d)).text(); const m = t.match(/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/); out[sz] = [+m[1], +m[2]]; }
    return out;
  });
  const mm = Object.fromEntries(Object.entries(sizes).map(([k, v]) => [k, v.map(x => Math.round(x / 72 * 25.4))]));
  expect(mm).toEqual({ A1: [841, 594], A2: [594, 420], A3: [420, 297] });
});
test('An unknown sheet size in an imported file falls back to A1', async () => {
  expect(await page.evaluate(() => A.studio.migrate({ items: [], lines: [], meta: { size: 'A0' } }).meta.size)).toBe('A1');
});

/* accessibility fixes */
for (const [pg, sel] of [['piping', '#pf-g'], ['abbreviations', '#ab-c'], ['legend', '#lg-c'], ['field-guide', '#fg-g']]) {
  test(`Filter ${sel} on ${pg} has a label`, async () => {
    await go(page, pg, 600);
    await expect(page.locator(`label[for="${sel.slice(1)}"]`)).toBeAttached();
  });
}
test('Glossary letters are headings outside the definition lists', async () => {
  await go(page, 'glossary', 500);
  expect(await page.evaluate(() => document.querySelector('#g-A')!.tagName === 'H2' && !document.querySelector('.gloss dl > :not(dt):not(dd)'))).toBe(true);
});
test('Valve symbol opens from the keyboard', async () => {
  await go(page, 'vtype-gate', 600);
  await page.focus('.dsymb'); await page.keyboard.press('Enter'); await page.waitForTimeout(300);
  expect(await page.evaluate(() => !document.querySelector<HTMLElement>('#modal')!.hidden && !!document.querySelector('.symmodal'))).toBe(true);
  await page.keyboard.press('Escape');
});
test('No buttons nested in buttons on valve pages', async () => {
  expect(await page.evaluate(() => !document.querySelector('[role=button] [role=button], button [role=button], [role=button] button'))).toBe(true);
});
test('Drawing thumbnail in a link has no focus stops inside', async () => {
  await go(page, 'module-1', 600);
  expect(await page.evaluate(() => document.querySelectorAll('.thumb [tabindex]').length === 0 && document.querySelector('.thumb svg')!.getAttribute('aria-hidden') === 'true')).toBe(true);
});
test('Wide tables can be scrolled from the keyboard', async () => {
  await go(page, 'piping', 800);
  expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.scroll')].filter(s => s.scrollWidth > s.clientWidth + 1).every(s => s.tabIndex === 0 || s.querySelector('a[href],button,input,select')))).toBe(true);
});
test('Phone: header search button keeps an accessible name', async () => {
  await page.setViewportSize({ width: 390, height: 844 }); await go(page, 'home', 500);
  await expect(page.locator('.hdr-in .searchbtn')).toContainText('Search');
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.hdr-in .searchbtn span')!).display !== 'none')).toBe(true);
});
test('No page errors', () => { expect(errors).toEqual([]); });
