/* Real page addresses: every page is served as its own HTML file, old '#route' links still work, internal links carry
   real addresses, hand-offs can be shared as URLs, nothing is requested from third parties, and PDF.js loads on demand. */
import { test, expect, type Page } from '@playwright/test';
import { go, href, openSite, routeOf } from './helpers.ts';

/** Every page address, from the sitemap the build writes. */
async function sitemapRoutes(request: import('@playwright/test').APIRequestContext) {
  const xml = await (await request.get('sitemap.xml')).text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
  return paths.map(p => p.slice(paths[0].length) || 'home'); // the first entry is the home page
}

test('Every page is served at its own address with its own title', async ({ request }) => {
  const routes = await sitemapRoutes(request);
  expect(routes.length).toBeGreaterThan(450);
  const bad: string[] = [];
  for (const r of routes) {
    const res = await request.get(r === 'home' ? './' : r);
    const title = /<title>([^<]*)<\/title>/.exec(await res.text())?.[1] ?? '';
    if (res.status() !== 200 || !title.endsWith('OpenPID') && r !== 'home' || r === 'home' && !title.startsWith('OpenPID')) bad.push(`${r} ${res.status()} ${title}`);
  }
  expect(bad).toEqual([]);
});

test('Unknown addresses get the 404 page, marked noindex, and the app shows "Page not found"', async ({ page, request }) => {
  const res = await request.get('no-such-page');
  expect(res.status()).toBe(404);
  expect(await res.text()).toContain('noindex');
  await page.goto('no-such-page');
  await expect(page.locator('#view h1')).toHaveText('Page not found');
  await expect(page).toHaveTitle(/Page not found/);
});

test.describe('in the browser', () => {
  test.describe.configure({ mode: 'serial' });
  let page: Page, errors: string[], close: () => Promise<void>;
  test.beforeAll(async ({ browser }) => { ({ page, errors, close } = await openSite(browser)); });
  test.afterAll(() => close());

  for (const r of ['piping', 'module-3', 'eqtype-core-eq_pump', 'vtype-gate', 'field-guide', 'studio', 'decoder', 'credits']) {
    test(`Direct load of /${r} renders that page`, async () => {
      await page.goto(r); await page.waitForFunction(() => !!document.querySelector('#view h1'));
      await expect.poll(() => routeOf(page)).toBe(r);
      expect(await page.evaluate(() => document.body.dataset.route)).toBe(r);
      expect(await page.title()).toMatch(/· OpenPID$/);
    });
  }
  test('Old #route addresses open the page at its real address', async () => {
    await page.goto('./#valves'); await page.waitForFunction(() => document.body.dataset.route === 'valves');
    expect(await page.evaluate(() => location.pathname + location.hash)).toBe(href('valves'));
    await page.goto('./#module-3'); await page.waitForFunction(() => document.body.dataset.route === 'module-3');
    await expect.poll(() => routeOf(page)).toBe('module-3');
  });
  test('Links inside pages carry real addresses', async () => {
    for (const r of ['eqtype-core-eq_pump', 'modules', 'piping', 'field-guide']) {
      await go(page, r, 300);
      const left = await page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('#view a[href^="#"]')].map(a => a.getAttribute('href')!).filter(h => document.body.dataset.route && !document.getElementById(h.slice(1))));
      expect(left, r).toEqual([]);
    }
    await go(page, 'vtype-dbb-valve', 300);
    expect(await page.getAttribute('.fglink a[data-anchor=topic-dbb]', 'href')).toBe(href('field-guide') + '#topic-dbb');
  });
  test('Following a link inside a page navigates without reloading', async () => {
    await go(page, 'eqtype-core-eq_pump', 300);
    await page.evaluate(() => { (window as any).__stay = 1; });
    await page.click(`#view a[href="${href('equipment-centrifugal-pump')}"]`);
    await page.waitForFunction(() => document.body.dataset.route === 'equipment-centrifugal-pump');
    expect(await page.evaluate(() => (window as any).__stay)).toBe(1);
  });
  test('Back and forward move through visited pages', async () => {
    await go(page, 'glossary', 200); await go(page, 'legend', 200);
    await page.goBack(); await page.waitForFunction(() => document.body.dataset.route === 'glossary');
    await page.goForward(); await page.waitForFunction(() => document.body.dataset.route === 'legend');
    await expect.poll(() => routeOf(page)).toBe('legend');
  });
  test('A section link opens its page scrolled to the section', async () => {
    await go(page, 'vtype-dbb-valve', 300);
    await page.click('.fglink a[data-anchor=topic-dbb]'); await page.waitForTimeout(600);
    await expect.poll(() => routeOf(page)).toBe('field-guide');
    expect(Math.abs(await page.evaluate(() => document.getElementById('topic-dbb')!.getBoundingClientRect().top))).toBeLessThan(400);
  });
  test('A shared tag decoder address fills in the tag', async () => {
    await page.goto('decoder?tag=PDT-110'); await page.waitForFunction(() => !!document.querySelector('.decout'));
    await expect(page.locator('.decin')).toHaveValue('PDT-110');
    await expect(page.locator('.decout')).toContainText('Differential pressure transmitter');
  });
  test('A shared line number address fills in the line number', async () => {
    await page.goto('line-numbers?line=' + encodeURIComponent('3"-CWS-1201-B1A')); await page.waitForFunction(() => !!document.querySelector('.lntab'));
    await expect(page.locator('#ln-in')).toHaveValue('3"-CWS-1201-B1A');
    await expect(page.locator('.lntab')).toContainText('Cooling water supply');
  });
  test('Hand-off links carry their value in the address', async () => {
    await go(page, 'drawing', 600);
    await page.evaluate(() => document.querySelector<any>('.vhost')._viewer.pick('L-1008')); await page.waitForTimeout(200);
    expect(await page.getAttribute('.vinfo a[data-lineno]', 'href')).toBe(href('line-numbers') + '?line=' + encodeURIComponent('4"-P-1008-A1A'));
  });
  test('No page errors', () => { expect(errors).toEqual([]); });
});

test('Pages make no requests to third-party hosts', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin, outside: string[] = [];
  page.on('request', r => { if (!r.url().startsWith(origin) && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) outside.push(r.url()); });
  for (const r of ['./', 'studio', 'piping', 'field-guide', 'credits']) { await page.goto(r); await page.waitForLoadState('networkidle'); }
  expect(outside).toEqual([]);
});

test('Typefaces are served from the site', async ({ page }) => {
  await page.goto('./'); await page.waitForLoadState('networkidle');
  expect(await page.evaluate(async () => { await document.fonts.ready; return ['IBM Plex Sans', 'IBM Plex Sans Condensed', 'IBM Plex Mono'].map(f => document.fonts.check(`600 16px "${f}"`)); })).toEqual([true, true, true]);
});

test('The third-party licence file lists the bundled libraries', async ({ request }) => {
  const res = await request.get('licenses/third-party.txt');
  expect(res.status()).toBe(200);
  const txt = await res.text();
  for (const p of ['react ', 'react-dom ', 'react-router ', 'pdfjs-dist ', '@fontsource/ibm-plex-sans ']) expect(txt).toContain('\n' + p);
});

/** A one-page PDF with a line and a label. */
function samplePdf() {
  const content = 'BT /F1 24 Tf 72 720 Td (P-101) Tj ET 72 700 m 400 700 l S';
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let out = '%PDF-1.4\n'; const offs: number[] = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}
test('PDF.js loads only when a PDF is opened, and renders it', async ({ page }) => {
  const loaded: string[] = [];
  page.on('request', r => { if (/\/assets\/pdf[.-]/.test(r.url())) loaded.push(r.url()); });
  await page.goto('upload'); await page.waitForLoadState('networkidle');
  expect(loaded).toEqual([]);
  await page.setInputFiles('#upfile', { name: 'sample.pdf', mimeType: 'application/pdf', buffer: samplePdf() });
  await expect(page.locator('[data-usel]')).toBeEnabled({ timeout: 20_000 });
  await expect(page.locator('.upempty')).toBeHidden();
  expect(loaded.length).toBeGreaterThan(0);
});
