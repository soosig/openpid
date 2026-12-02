import type { Browser, Page } from '@playwright/test';

export const BASE_PATH = process.env.BASE_PATH ?? '/openpid/';

/** Open a page on the site and record page errors and console errors. */
export async function openSite(browser: Browser, opts: { width?: number; height?: number; route?: string; downloads?: boolean } = {}) {
  const ctx = await browser.newContext({ viewport: { width: opts.width ?? 1366, height: opts.height ?? 860 }, acceptDownloads: !!opts.downloads });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(opts.route && opts.route !== 'home' ? opts.route : './');
  await page.waitForFunction(() => !!document.querySelector('#view h1'));
  return { page, errors, close: () => ctx.close() };
}

/** Navigate inside the app (no reload), as a visitor following a link would, and wait for the page to render. */
export async function go(page: Page, route: string, settle = 250) {
  await page.evaluate(r => A.navigate(r), route);
  await page.waitForFunction(r => document.body.dataset.route === r && !document.querySelector('#view .loading'), route); // lazily loaded pages show "Loading…" first
  await page.waitForTimeout(settle);
}

/** The route id of the current address: '/openpid/piping' is 'piping', '/openpid/' is 'home'. */
export const routeOf = (page: Page) =>
  page.evaluate(base => decodeURIComponent(location.pathname.slice(base.length).replace(/\/+$/, '')) || 'home', BASE_PATH);

/** Address of a route, for href selectors: 'piping' is '/openpid/piping'. */
export const href = (route: string) => BASE_PATH + (route === 'home' ? '' : route);
