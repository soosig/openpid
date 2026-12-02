/* Precompute the symbol identifier's reference shapes: draws every symbol in a real browser (the same code the page
   runs) and writes public/identify/shapes.json, so visitors do not wait for ~800 symbols to be drawn.
   Run after changing symbols:  npm run identify:shapes   (builds, writes the file, and copies it into dist/). */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const server = await preview({ preview: { port: 4174, strictPort: true } });
const url = server.resolvedUrls?.local[0];
if (!url) throw new Error('vite preview did not start');
const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {});
try {
  const page = await browser.newPage();
  await page.goto(url + 'identify');
  await page.waitForFunction(() => !!(window as unknown as { A?: { identify?: unknown } }).A?.identify);
  const file = await page.evaluate(() => (window as unknown as { A: { identify: { buildShapeFile(): Promise<unknown> } } }).A.identify.buildShapeFile());
  const json = JSON.stringify(file);
  for (const dir of ['public/identify', 'dist/identify']) { mkdirSync(dir, { recursive: true }); writeFileSync(`${dir}/shapes.json`, json + '\n'); }
  console.log(`identify shapes: ${Object.keys((file as { shapes: object }).shapes).length} symbols, ${(json.length / 1024).toFixed(0)} KB`);
} finally {
  await browser.close();
  await new Promise<void>(r => server.httpServer.close(() => r()));
}
