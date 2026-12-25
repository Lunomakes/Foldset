// Snapshot frames: node scripts/snap.mjs <outdir> t1 t2 ...
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { serve } from './serve.mjs';

const [out, ...ts] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const { url, close } = await serve();
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', (e) => console.error('pageerror', e.message));
await page.goto(url + '/index.html');
await page.waitForFunction(() => window.READY === true);
for (const t of ts) {
  await page.evaluate((t) => window.seek(t), +t);
  await page.screenshot({ path: `${out}/t${(+t).toFixed(2).padStart(5, '0')}.png` });
}
await browser.close();
close();
process.exit(0);
