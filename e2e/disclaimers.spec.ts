/* Disclaimers: the terms page, page-specific cautions on tools and references, and the site-wide footer notice. */
import { test, expect } from '@playwright/test';
import { href } from './helpers.ts';

test('The disclaimer page covers safety systems, standards, warranty and liability', async ({ page }) => {
  await page.goto('about');
  await expect(page.locator('#view h1')).toHaveText('Disclaimer and terms of use');
  const headings = await page.locator('#view h2').allTextContents();
  for (const h of ['Not engineering advice', 'Safety-critical systems', 'Standards and trademarks', 'Incident case studies', 'Drafting studio and exports', 'No warranty and limitation of liability'])
    expect(headings).toContain(h);
  await expect(page.locator('#view')).toContainText('not affiliated with');
});

test('Tools and references show a caution that links to the disclaimer', async ({ page }) => {
  const expected: [string, string][] = [['decoder', 'ISA-5.1'], ['simulator', 'Teaching model'], ['mentor', 'incomplete or wrong'], ['upload', 'Automated readings'], ['identify', 'usually drawn'],
    ['equipment', 'Typical, not project-specific'], ['vtype-gate', 'Typical, not project-specific'], ['equipment-centrifugal-pump', 'Typical, not project-specific'],
    ['vtype-psv-pilot', 'Safety devices'], ['valve-srv', 'Safety devices'], ['modules', 'Learning, not certification'], ['glossary', 'Plain-language']];
  for (const [r, text] of expected) {
    await page.goto(r);
    const note = page.locator('#view .caution').first();
    await expect(note, r).toContainText(text);
    await expect(note.locator(`a[href="${href('about')}"]`), r).toBeAttached();
  }
  await page.goto('vtype-psv-pilot');
  await expect(page.locator('#view .caution')).toHaveClass(/danger/);
});

test('Every page footer carries the reference-use notice and the disclaimer link', async ({ page }) => {
  for (const r of ['./', 'piping', 'field-guide', 'credits']) {
    await page.goto(r);
    await expect(page.locator('#sitefoot .foot-base')).toContainText('without warranty');
    await expect(page.locator(`#sitefoot .foot-base a[href="${href('about')}"]`)).toBeAttached();
  }
});

test('The studio warns that its drawings are training drafts, and its disclaimer link closes the dialog', async ({ page }) => {
  await page.goto('studio');
  await expect(page.locator('.st-sidebody .caution')).toContainText('Drafts for training');
  await page.click('[data-menu="export"]');
  await expect(page.locator('#modal .caution')).toContainText('not proof of compliance');
  await page.click(`#modal a[href="${href('about')}"]`);
  await page.waitForFunction(() => document.body.dataset.route === 'about');
  expect(await page.evaluate(() => document.querySelector<HTMLElement>('#modal')!.hidden)).toBe(true);
});
