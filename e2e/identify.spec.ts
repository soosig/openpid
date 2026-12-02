/* Symbol identifier: examples, uploads, selection, tag reading, the precomputed reference shapes, and accuracy
   guards that fail if a change to the matcher makes it markedly worse. */
import { test, expect, type Page } from '@playwright/test';
import { href, openSite } from './helpers.ts';

test.describe.configure({ mode: 'serial' });
let page: Page, errors: string[], close: () => Promise<void>;
const outside: string[] = [];
test.beforeAll(async ({ browser, baseURL }) => {
  ({ page, errors, close } = await openSite(browser, { width: 1366, height: 900, route: 'identify' }));
  const origin = new URL(baseURL!).origin;
  page.on('request', r => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(origin)) outside.push(r.url()); });
  await page.waitForFunction(() => /\d{3} symbols/.test(document.querySelector('.lead')?.textContent ?? ''));
});
test.afterAll(() => close());

const names = () => page.$$eval('.idf-card h3', hs => hs.map(h => (h.textContent ?? '').replace(/^\d+\.\s*/, '')));
/** Do something that starts identifying, and wait for that run (not an earlier one) to finish. */
async function identified(action: () => Promise<unknown>) {
  const before = await page.evaluate(() => Number(document.querySelector('.idf-results')?.getAttribute('data-run') ?? 0));
  await action();
  await page.waitForFunction(n => {
    const s = document.querySelector('.idf-results');
    return !!s && Number(s.getAttribute('data-run')) > n && s.getAttribute('aria-busy') === 'false';
  }, before);
  return names();
}
const example = (id: string) => identified(() => page.click(`[data-example="${id}"]`));
/** Upload a PNG made in the page from one of the site's symbols (optionally turned, with pipes, small). */
async function uploadSymbol(key: string, opts: { turn?: boolean; pipes?: boolean; size?: number } = {}) {
  const b64 = await page.evaluate(async ([key, o]) => {
    const size = o.size ?? 140, c = document.createElement('canvas'); c.width = 320; c.height = 260;
    const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, 320, 260);
    const svg = A.symbols.symSVG(key, 48, 48).replace(/^<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ width="[^"]*" height="[^"]*"/, ` width="${size}" height="${size}"`);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), img = new Image(); img.src = url; await img.decode();
    g.translate(160, 130); if (o.turn) g.rotate(Math.PI / 2); g.drawImage(img, -size / 2, -size / 2, size, size); g.setTransform(1, 0, 0, 1, 0, 0);
    if (o.pipes) { g.lineWidth = 4; g.beginPath(); g.moveTo(0, 130 + size * 0.25); g.lineTo(160 - size / 2 + 4, 130 + size * 0.25); g.moveTo(160 + size / 2 - 4, 130 + size * 0.25); g.lineTo(320, 130 + size * 0.25); g.stroke(); }
    return c.toDataURL('image/png').split(',')[1];
  }, [key, opts] as const);
  return identified(() => page.setInputFiles('#idf-file', { name: `${key}.png`, mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') }));
}

test('The page states that pictures stay in the browser and links to the disclaimer', async () => {
  await expect(page.locator('.lead')).toContainText('nothing is uploaded');
  await expect(page.locator(`#view .caution a[href="${href('about')}"]`)).toBeAttached();
});
test('Example: a control valve on a line is identified as a control valve', async () => {
  expect((await example('control-valve'))[0]).toMatch(/control valve/i);
});
test('Example: a pump with its pipework is identified as a centrifugal pump', async () => {
  expect((await example('pump'))[0]).toMatch(/centrifugal pump/i);
});
test('Example: a photographed gate valve has a gate valve among the top three', async () => {
  expect((await example('photo')).slice(0, 3).some(n => /^gate valve/i.test(n))).toBe(true);
});
test('Example: an instrument bubble is identified by shape and location, and its tag is read and decoded', async () => {
  expect((await example('bubble'))[0]).toBe('Shared display or control (DCS), main control room, operator-accessible');
  await expect(page.locator('.idf-tag')).toHaveAttribute('data-tag-state', 'read', { timeout: 60_000 });
  await expect(page.locator('.idf-tag')).toContainText('Tag FIC-101: Flow indicating controller');
  await expect(page.locator(`.idf-tag a[href="${href('decoder')}?tag=FIC-101"]`)).toBeAttached();
});
test('An uploaded picture of a library symbol is matched', async () => {
  expect((await uploadSymbol('v_check_none', { pipes: true }))[0]).toMatch(/check valve/i);
});
test('A symbol turned a quarter is still matched', async () => {
  expect((await uploadSymbol('v_ball_hw', { turn: true })).slice(0, 3).some(n => /ball valve/i.test(n))).toBe(true);
});
test('Dragging a box around one of two symbols identifies that one', async () => {
  const b64 = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 900; c.height = 300; const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, 900, 300);
    for (const [k, x] of [['v_gate_none', 60], ['eq_pump', 560]] as const) {
      const svg = A.symbols.symSVG(k, 48, 48).replace(/^<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ width="[^"]*" height="[^"]*"/, ' width="240" height="240"');
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), img = new Image(); img.src = url; await img.decode(); g.drawImage(img, x, 30, 240, 240);
    }
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.setInputFiles('#idf-file', { name: 'two.png', mimeType: 'image/png', buffer: Buffer.from(b64, 'base64') });
  await expect(page.locator('.idf-pic')).toBeVisible();
  await expect(page.locator('.idf-card')).toHaveCount(0); // a larger picture waits for a selection
  const box = (await page.locator('.idf-pic').boundingBox())!, k = box.width / 900;
  const top = await identified(async () => {
    await page.mouse.move(box.x + 540 * k, box.y + 20 * k); await page.mouse.down();
    await page.mouse.move(box.x + 820 * k, box.y + 285 * k, { steps: 6 }); await page.mouse.up();
  });
  expect(top[0]).toMatch(/centrifugal pump/i);
});
test('"Use the whole picture" works from the keyboard', async () => {
  await page.focus('[data-whole]');
  await identified(() => page.keyboard.press('Enter'));
  await expect(page.locator('.idf-box')).toHaveAttribute('style', /left: 0%.*top: 0%.*width: 100%.*height: 100%/);
  await expect(page.locator('.idf-card').first()).toBeVisible();
});
test('Symbol details open the legend explanation', async () => {
  await page.click('.idf-card [data-sym]');
  await expect(page.locator('#modal .symmodal')).toBeVisible();
  await page.keyboard.press('Escape');
});
test('The first page of a PDF is opened as the picture', async () => {
  const b64 = await page.evaluate(async () => {
    /* A one-page PDF whose content stream draws a check valve body: a square with a diagonal and a filled half. */
    const stream = '4 w 100 100 m 300 100 l 300 300 l 100 300 l h S 100 100 m 300 300 l S 100 100 m 300 300 l 100 300 l h f 0 200 m 100 200 l S 300 200 m 400 200 l S';
    const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 400 400] /Contents 4 0 R >>', `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`];
    let pdf = '%PDF-1.4\n'; const at: number[] = [];
    objs.forEach((o, i) => { at.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + at.map(n => String(n).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    return btoa(pdf);
  });
  await page.setInputFiles('#idf-file', { name: 'sheet.pdf', mimeType: 'application/pdf', buffer: Buffer.from(b64, 'base64') });
  await expect(page.locator('.idf-pic')).toBeVisible();
  await expect(page.locator('[role=alert]')).toHaveCount(0);
  await identified(() => page.click('[data-whole]'));
  await expect(page.locator('.idf-card').first()).toBeVisible();
});
test('A file that is not a picture is refused with a message', async () => {
  await page.setInputFiles('#idf-file', { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await expect(page.locator('[role=alert]')).toContainText('not a picture');
});
test('The precomputed reference shapes cover every symbol and match a fresh drawing of them', async () => {
  const r = await page.evaluate(async () => {
    const fresh = await A.identify.buildShapeFile(), stored = await (await fetch(document.baseURI.replace(/identify.*$/, '') + 'identify/shapes.json')).json();
    const keys = Object.keys(fresh.shapes), missing = keys.filter(k => !stored.shapes[k]), extra = Object.keys(stored.shapes).filter(k => !fresh.shapes[k]);
    const dec = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0)), shape = (pts: Uint8Array) => {
      const G = stored.grid, grid = { w: G, h: G, d: new Uint8Array(G * G) }; for (let i = 0; i < pts.length; i += 2) grid.d[pts[i + 1] * G + pts[i]] = 1;
      return { pts, grid, dist: A.identify.distanceMap(grid) };
    };
    const far = keys.filter((_k, i) => i % 7 === 0).filter(k => stored.shapes[k] && A.identify.distance(shape(dec(fresh.shapes[k])), shape(dec(stored.shapes[k])), 0) > 0.35);
    return { n: keys.length, missing, extra, far, version: stored.version };
  });
  expect(r.n).toBeGreaterThan(700);
  expect(r.missing, 'symbols added since shapes.json was written: run npm run identify:shapes').toEqual([]);
  expect(r.extra).toEqual([]);
  expect(r.far, 'symbols changed since shapes.json was written: run npm run identify:shapes').toEqual([]);
});
test('Accuracy guard: library symbols drawn as rough photos are in the top five at least 90% of the time', async () => {
  const r = await page.evaluate(async () => {
    const I = A.identify, T = await I.loadTemplates(), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true })!;
    let n = 0, top5 = 0;
    for (let i = 0; i < T.length; i += 5) {
      const t = T[i]; if (t.bubble) continue;
      c.width = 260; c.height = 200; g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.fillStyle = '#fff'; g.fillRect(0, 0, 260, 200);
      const svg = t.svg.replace(/^<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/ width="[^"]*" height="[^"]*"/, ' width="120" height="120"');
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), img = new Image(); img.src = url; await img.decode(); URL.revokeObjectURL(url);
      g.translate(130, 100); g.rotate(0.03 + (i % 4) * Math.PI / 2); g.filter = 'blur(0.8px)'; g.drawImage(img, -60, -60, 120, 120); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none';
      const d = g.getImageData(0, 0, 260, 200);
      for (let p = 0; p < d.data.length; p += 4) { const x = (p / 4) % 260, shade = 0.78 + 0.22 * (x / 260); for (let k = 0; k < 3; k++) d.data[p + k] = d.data[p + k] * shade; }
      const pr = I.prepare(d); n++; if (!pr) continue;
      const seen: string[] = []; for (const x of I.rank(pr, T)) { if (!seen.includes(x.item.name)) seen.push(x.item.name); if (seen.length === 5) break; }
      if (seen.includes(t.name)) top5++;
    }
    return { n, rate: top5 / n };
  });
  expect(r.n).toBeGreaterThan(120);
  expect(r.rate).toBeGreaterThanOrEqual(0.9);
});
test('Accuracy guard: symbols cropped from the practice drawing are recognised', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1800, height: 1100 }, deviceScaleFactor: 4 }), d = await ctx.newPage();
  await d.goto('drawing'); await d.waitForFunction(() => !!document.querySelector('.vhost g.el')); await d.click('[data-z="sheet"]'); await d.waitForTimeout(400);
  const expected: [string, RegExp][] = [['P-101A', /centrifugal pump/i], ['BLK-1', /gate valve/i], ['CHK-A', /check valve/i], ['PI-102', /^discrete instrument, field-mounted/i], ['TCV-101', /control valve/i]];
  const wrong: string[] = [];
  for (const [id, want] of expected) {
    const r = await d.evaluate(i => {
      let u: { x: number; y: number; r: number; b: number } | null = null;
      for (const ch of document.querySelector(`g.el[data-id="${i}"]`)!.children) {
        if (ch.matches('text, .hit, .bg, title')) continue; const q = ch.getBoundingClientRect(); if (!q.width && !q.height) continue;
        u = u ? { x: Math.min(u.x, q.x), y: Math.min(u.y, q.y), r: Math.max(u.r, q.right), b: Math.max(u.b, q.bottom) } : { x: q.x, y: q.y, r: q.right, b: q.bottom };
      }
      return u!;
    }, id);
    const w = r.r - r.x, h = r.b - r.y;
    const png = await d.screenshot({ clip: { x: r.x - w * 0.2, y: r.y - h * 0.2, width: w * 1.4, height: h * 1.4 } });
    const top = (await identified(() => page.setInputFiles('#idf-file', { name: `${id}.png`, mimeType: 'image/png', buffer: png }))).slice(0, 2);
    if (!top.some(n => want.test(n))) wrong.push(`${id}: ${top.join(' | ')}`);
  }
  await ctx.close();
  expect(wrong).toEqual([]);
});
test('Nothing is requested from outside the site, and there are no page errors', () => {
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});
