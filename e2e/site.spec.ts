/* The site shell: home page, configuration, menus, breadcrumbs, "On this page", search with hand-offs to the
   decoders, the line number decoder, the studio's full-window layout and the phone layout. */
import { test, expect, type Page } from '@playwright/test';
import { BASE_PATH, go, href, openSite, routeOf } from './helpers.ts';

test.describe.configure({ mode: 'serial' });
let page: Page, errors: string[], close: () => Promise<void>;
test.beforeAll(async ({ browser }) => { ({ page, errors, close } = await openSite(browser, { width: 1366, height: 860 })); });
test.afterAll(() => close());
const E = <T>(fn: () => T) => page.evaluate(fn);

/* ---------- home and configuration ---------- */
test('Home page is the default route', async () => { await expect(page.locator('#view h1')).toContainText('toolkit'); });
test('Site name comes from the site configuration', async () => {
  expect(await E(() => document.querySelector('.brandmark span')!.textContent === A.config.site.name)).toBe(true);
  expect(await page.title()).toContain('OpenPID');
});
test('Home shows tool screenshots that load', async () => {
  expect(await count('.shot img')).toBe(3);
  expect(await E(() => Promise.all([...document.querySelectorAll<HTMLImageElement>('.shot img')].map(i => i.complete && i.naturalWidth ? true : new Promise<boolean>(r => { i.onload = () => r(i.naturalWidth > 0); i.onerror = () => r(false); }))).then(a => a.every(Boolean)))).toBe(true);
});
test('Links left empty in the configuration are not shown', async () => {
  const cfg = await E(() => A.config.author);
  expect(await count('a[href=""]')).toBe(0);
  const names = await E(() => [...document.querySelectorAll('#sitefoot .foot-links a')].map(a => a.textContent));
  for (const [k, name] of [['github', 'GitHub profile'], ['linkedin', 'LinkedIn'], ['website', 'Website'], ['email', 'Email']] as const) expect(names.includes(name)).toBe(!!cfg[k]);
});
test('Hero tag explains itself (decoder letters)', async () => {
  await page.click('.hz[data-tag="FIC-101"]'); await expect(page.locator('.hero-panel')).toContainText('Flow');
});
test('Hero tags work from the keyboard', async () => {
  await page.focus('.hz[data-tag="V-101"]'); await page.keyboard.press('Enter'); await expect(page.locator('.hero-panel')).toContainText('Feed drum');
});
const count = (sel: string) => page.evaluate(s => document.querySelectorAll(s).length, sel);

/* ---------- menus and breadcrumbs ---------- */
test('Libraries menu opens', async () => {
  await page.click('[data-mega="libraries"]');
  expect(await E(() => !document.querySelector<HTMLElement>('#mega-libraries')!.hidden && document.querySelector('[data-mega=libraries]')!.getAttribute('aria-expanded') === 'true')).toBe(true);
});
test('Opening another menu closes the first', async () => {
  await page.click('[data-mega="tools"]');
  expect(await E(() => document.querySelector<HTMLElement>('#mega-libraries')!.hidden && !document.querySelector<HTMLElement>('#mega-tools')!.hidden)).toBe(true);
});
test('Escape closes menus', async () => {
  await page.keyboard.press('Escape');
  expect(await E(() => [...document.querySelectorAll<HTMLElement>('.mega')].every(m => m.hidden))).toBe(true);
});
test('Menu link navigates and closes', async () => {
  await page.click('[data-mega="libraries"]'); await page.click(`#mega-libraries a[href="${href('valves')}"]`); await page.waitForTimeout(400);
  await expect.poll(() => routeOf(page)).toBe('valves');
  expect(await E(() => document.querySelector<HTMLElement>('#mega-libraries')!.hidden)).toBe(true);
});
test('Current section marked in header', async () => {
  await expect(page.locator('[data-mega=libraries]')).toHaveClass(/\bcur\b/);
});
test('Breadcrumb on a section page', async () => { await expect(page.locator('.crumbs-bar')).toContainText('Libraries'); });
test('Breadcrumb on a detail page: Home / Libraries / Valve library / item', async () => {
  await go(page, 'vtype-psv-pilot', 400);
  const crumbs = await E(() => [...document.querySelectorAll('.crumbs-bar li')].map(l => l.textContent!.trim()));
  expect(crumbs.slice(0, 3)).toEqual(['Home', 'Libraries', 'Valve library']); expect(crumbs[3].toLowerCase()).toContain('pilot');
});
test('"On this page" rail on long pages', async () => {
  await go(page, 'piping', 700);
  expect(await E(() => document.body.classList.contains('has-rail') && document.querySelectorAll('#onpage [data-op]').length > 10)).toBe(true);
});
test('Rail link scrolls to its section', async () => {
  await page.click('#onpage [data-op="pblind"]'); await page.waitForTimeout(900);
  expect(Math.abs(await E(() => document.getElementById('pblind')!.getBoundingClientRect().top))).toBeLessThan(140);
});

/* ---------- search ---------- */
test('Ctrl+K opens search', async () => {
  await page.keyboard.press('Control+k'); await page.waitForTimeout(150);
  expect(await E(() => !document.querySelector<HTMLElement>('#search')!.hidden && document.activeElement!.id === 'sr-in')).toBe(true);
});
test('Search finds the trunnion ball valve', async () => {
  await page.keyboard.type('trunnion'); await page.waitForTimeout(150);
  expect(await E(() => [...document.querySelectorAll('.sr-item')].some(a => /trunnion/i.test(a.textContent!)))).toBe(true);
});
test('Enter opens the top result', async () => {
  await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  await expect.poll(() => routeOf(page)).toMatch(/^vtype-ball-trunnion/);
  expect(await E(() => document.querySelector<HTMLElement>('#search')!.hidden)).toBe(true);
});
test('Search result with an anchor opens and reveals the item', async () => {
  await page.keyboard.press('/'); await page.waitForTimeout(100); await page.keyboard.type('weldolet'); await page.waitForTimeout(150);
  await page.keyboard.press('Enter'); await page.waitForTimeout(900);
  await expect.poll(() => routeOf(page)).toBe('piping');
  expect(await E(() => document.querySelector<HTMLDetailsElement>('#pf-wol')?.open)).toBe(true);
});
test('Tag-shaped query offers the tag decoder', async () => {
  await page.keyboard.press('Control+k'); await page.keyboard.type('LSHH-305'); await page.waitForTimeout(150);
  await expect(page.locator('.sr-item.tagrow')).toBeAttached();
});
test('Decoder opens with the tag filled in', async () => {
  await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  await expect.poll(() => routeOf(page)).toBe('decoder'); await expect(page.locator('.decin')).toHaveValue('LSHH-305');
});
test('No-result search offers to ask the mentor', async () => {
  await page.keyboard.press('Control+k'); await page.keyboard.type('zzzqqq'); await page.waitForTimeout(150);
  await expect(page.locator('[data-askq]')).toBeAttached(); await page.keyboard.press('Escape');
});
test('Escape closes search', async () => { expect(await E(() => document.querySelector<HTMLElement>('#search')!.hidden)).toBe(true); });

/* ---------- every menu and footer link ---------- */
let links: string[] = [];
test('All menu and footer links open real pages', async () => {
  links = await E(() => [...new Set([...document.querySelectorAll<HTMLAnchorElement>('.mega a, #sitefoot a, #mnav a')].map(a => a.getAttribute('href')!))]);
  const internal = links.filter(h => h.startsWith(BASE_PATH.replace(/\/$/, '')));
  const bad: string[] = [];
  for (const h of internal) {
    const r = decodeURIComponent(h.slice(BASE_PATH.length).replace(/[?#].*$/, '')) || 'home';
    await go(page, r, 150);
    const h1 = await E(() => document.querySelector('#view h1')?.textContent || '');
    if (!h1 || h1 === 'Page not found' || (r !== 'home' && h1.includes('toolkit'))) bad.push(h);
  }
  expect(internal.length).toBeGreaterThanOrEqual(30);
  expect(bad).toEqual([]);
});
test('Footer site map present', async () => { expect(await count('#sitefoot a')).toBeGreaterThanOrEqual(25); });
test('About the project page: why, features, build, sources, author', async () => {
  await go(page, 'project', 400);
  expect(await E(() => ['pj-why', 'pj-what', 'pj-how', 'pj-src', 'pj-author'].every(i => document.getElementById(i)))).toBe(true);
  await expect(page.locator('#pj-author')).toContainText('Talha');
});
test('About link is current in the header', async () => { await expect(page.locator('.tnl')).toHaveClass(/\bcur\b/); });
test('Filled-in links appear in header, hero and footer', async () => {
  const repo = await E(() => A.config.site.repo as string);
  expect(repo).toMatch(/^https:\/\/github\.com\//);
  await go(page, 'home', 300);
  await expect(page.locator(`.ghbtn[href="${repo}"]`)).toBeAttached();
  await expect(page.locator(`.ghlink[href="${repo}"]`)).toBeAttached();
  await expect(page.locator(`#sitefoot a[href="${repo}"]`).first()).toBeAttached();
});

/* ---------- line number decoder ---------- */
const lnRows = () => E(() => [...document.querySelectorAll('.lntab tbody tr')].map(r => r.children[2].textContent!));
test('Line number decoder page: anatomy, decoder, fields, rules, examples, quiz', async () => {
  await go(page, 'line-numbers', 600);
  expect(await E(() => ['ln-anat', 'ln-dec', 'ln-fields', 'ln-rules', 'ln-where', 'ln-ex', 'ln-quiz'].every(i => document.getElementById(i)))).toBe(true);
});
test('Decoder detects the area-in-sequence format and reads each field', async () => {
  await page.fill('#ln-in', '24-PG-30123-D1A-P1'); await page.waitForTimeout(150);
  const rows = await lnRows();
  expect(rows).toContain('Area or system 30, line 123'); expect(rows).toContain('Process gas');
  expect(rows.some(r => r.includes('Personnel protection, thickness 1 in'))).toBe(true);
});
test('Fractional sizes and PIP-style class codes decode', async () => {
  await page.fill('#ln-in', '1-1/2"-LPS-2004-3CS1S01-H-ST'); await page.waitForTimeout(150);
  const rows = await lnRows();
  expect(rows[0].startsWith('NPS 1-1/2')).toBe(true); expect(rows[3]).toContain('Class 300'); expect(rows.at(-1)).toContain('Steam traced');
});
test('Unknown codes are flagged, not guessed', async () => {
  await page.fill('#ln-in', '8"-XYZ-12'); await page.waitForTimeout(150);
  expect(await count('.lntab tr.warnrow')).toBeGreaterThanOrEqual(1);
});
test('Custom format builder appears', async () => {
  await page.selectOption('#ln-fmt', 'custom'); await page.waitForTimeout(100);
  expect(await E(() => !document.querySelector<HTMLElement>('.lncustom')!.hidden)).toBe(true);
});
test('Worked example loads into the decoder', async () => {
  await page.selectOption('#ln-fmt', 'auto'); await page.click('.lnexb[data-ex="20-6\\"-HC-1001-BC1-H"]'); await page.waitForTimeout(200);
  await expect(page.locator('#ln-in')).toHaveValue('20-6"-HC-1001-BC1-H'); await expect(page.locator('.lntab')).toContainText('Area / unit 20');
});
test('Service code search', async () => {
  await page.fill('#ln-sq', 'steam'); await page.waitForTimeout(100);
  expect(await count('.lnsvc tbody tr')).toBeGreaterThanOrEqual(3);
  expect(await E(() => [...document.querySelectorAll('.lnsvc tbody tr')].every(r => /steam/i.test(r.textContent!)))).toBe(true);
});
test('Search recognises a line number and offers the decoder', async () => {
  await page.keyboard.press('Control+k'); await page.keyboard.type('3"-CWS-1201-B1A'); await page.waitForTimeout(150);
  await expect(page.locator(`.sr-item.tagrow[href^="${href('line-numbers')}"]`)).toBeAttached();
});
test('Line number from search is filled in and decoded', async () => {
  await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  await expect(page.locator('#ln-in')).toHaveValue('3"-CWS-1201-B1A'); await expect(page.locator('.lntab')).toContainText('Cooling water supply');
});
test('Drawing explorer line opens in the decoder', async () => {
  await go(page, 'drawing', 1000);
  await E(() => document.querySelector<any>('.vhost')._viewer.pick('L-1008')); await page.waitForTimeout(300);
  await page.click('.vinfo a[data-lineno]'); await page.waitForTimeout(600);
  await expect.poll(() => routeOf(page)).toBe('line-numbers'); await expect(page.locator('#ln-in')).toHaveValue('4"-P-1008-A1A');
});

/* ---------- studio layout ---------- */
test('Studio uses the full window under the header', async () => {
  await go(page, 'studio', 1000);
  expect(await E(() => getComputedStyle(document.querySelector('#sitefoot')!).display === 'none' && document.querySelector('.studio')!.getBoundingClientRect().top < 70)).toBe(true);
});
test('Leaving the studio restores the footer', async () => {
  await go(page, 'home', 500);
  expect(await E(() => getComputedStyle(document.querySelector('#sitefoot')!).display !== 'none')).toBe(true);
});

/* ---------- phone ---------- */
test('Phone: menu button shown, desktop menus hidden', async () => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(300);
  expect(await E(() => getComputedStyle(document.querySelector('#menubtn')!).display !== 'none' && getComputedStyle(document.querySelector('.topnav')!).display === 'none')).toBe(true);
});
test('Phone: menu opens full screen', async () => {
  await page.click('#menubtn'); await page.waitForTimeout(150);
  expect(await E(() => document.body.classList.contains('navopen') && getComputedStyle(document.querySelector('#mnav')!).display === 'block')).toBe(true);
});
test('Phone: menu link navigates and closes the menu', async () => {
  await page.click('#mnav details:nth-of-type(2) summary'); await page.click(`#mnav a[href="${href('abbreviations')}"]`); await page.waitForTimeout(400);
  await expect.poll(() => routeOf(page)).toBe('abbreviations');
  expect(await E(() => document.body.classList.contains('navopen'))).toBe(false);
});
test('Phone: no sideways scrolling on main pages', async () => {
  const wide: string[] = [];
  for (const r of ['home', 'modules', 'equipment', 'valves', 'piping', 'field-guide', 'legend', 'dashboard', 'module-1', 'vtype-gate', 'decoder', 'identify', 'glossary', 'line-numbers', 'project']) {
    await go(page, r, 300);
    if (await E(() => document.documentElement.scrollWidth > innerWidth + 1)) wide.push(r);
  }
  expect(wide).toEqual([]);
});
test('No page errors', () => { expect(errors).toEqual([]); });
