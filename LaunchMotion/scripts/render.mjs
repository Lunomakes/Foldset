// Render the film: 4 subframes per 60 fps frame, piped as PNG into ffmpeg, blended with tmix for motion blur.
// Workers each take a contiguous range of frames and write one segment; segments are concatenated and muxed.
// Usage: CHROME=<headless shell> node scripts/render.mjs [out.mp4] [--draft]
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';
import { DUR } from '../film.js';

const args = process.argv.slice(2);
const draft = args.includes('--draft');
const OUT = args.find((a) => !a.startsWith('--')) ?? 'out/Foldset-launch-motion-1080p60.mp4';
const FPS = draft ? 30 : 60;
const SUB = draft ? 1 : 4;
const SCALE = draft ? 0.5 : 1;
const WORKERS = 3;
const FRAMES = Math.round(DUR * FPS);
const OUTDIR = fileURLToPath(new URL('../out/', import.meta.url));
mkdirSync(OUTDIR, { recursive: true });

const subT = (i) => Math.floor(i / SUB) / FPS + (SUB > 1 ? ((i % SUB) - (SUB - 1) / 2) / (FPS * SUB) : 0);

function encoder(file) {
  const vf = SUB > 1
    ? `tmix=frames=${SUB}:weights='${Array(SUB).fill(1).join(' ')}',select='eq(mod(n\\,${SUB})\\,${SUB - 1})',setpts=N/(${FPS}*TB),scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`
    : 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p';
  const p = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS * SUB), '-i', '-', '-vf', vf, '-r', String(FPS),
    '-c:v', 'libx264', '-preset', draft ? 'veryfast' : 'slow', '-crf', draft ? '23' : '15', '-tune', 'film',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => p.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))));
  return { p, done };
}

async function openPage(browser, url) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: SCALE });
  page.on('pageerror', (e) => console.error('pageerror', e.message));
  await page.goto(url + '/index.html');
  await page.waitForFunction(() => window.READY === true, null, { timeout: 30000 });
  return page;
}

async function worker(w, url) {
  const f0 = Math.floor((FRAMES * w) / WORKERS), f1 = Math.floor((FRAMES * (w + 1)) / WORKERS);
  const seg = `${OUTDIR}seg${w}.mp4`;
  const enc = encoder(seg);
  let browser = await chromium.launch({ executablePath: process.env.CHROME });
  let page = await openPage(browser, url);
  for (let i = f0 * SUB; i < f1 * SUB; i++) {
    for (let attempt = 0; ; attempt++) {
      try {
        if (!browser.isConnected()) {
          browser = await chromium.launch({ executablePath: process.env.CHROME });
          page = await openPage(browser, url);
        }
        await page.evaluate((t) => window.seek(t), Math.max(0, subT(i)));
        const png = await page.screenshot({ type: 'png' });
        if (!enc.p.stdin.write(png)) await new Promise((r) => enc.p.stdin.once('drain', r));
        break;
      } catch (e) {
        if (attempt >= 3) throw e;
        console.error(`worker ${w} retry subframe ${i}: ${e.message}`);
        try { await page.close(); } catch {}
        page = await openPage(browser, url).catch(async () => {
          browser = await chromium.launch({ executablePath: process.env.CHROME });
          return openPage(browser, url);
        });
      }
    }
    if (i % (SUB * 120) === 0) console.log(`worker ${w}: frame ${i / SUB} / ${f1}`);
  }
  enc.p.stdin.end();
  await enc.done;
  await browser.close().catch(() => {});
  return seg;
}

const { url, close } = await serve();
const segs = await Promise.all([...Array(WORKERS).keys()].map((w) => worker(w, url)));
close();
writeFileSync(`${OUTDIR}segs.txt`, segs.map((s) => `file '${s}'`).join('\n'));
const audio = fileURLToPath(new URL('../audio/score.wav', import.meta.url));
const mux = ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${OUTDIR}segs.txt`];
if (existsSync(audio)) mux.push('-i', audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '320k', '-shortest');
mux.push('-c:v', 'copy', '-movflags', '+faststart', OUT);
await new Promise((res, rej) => spawn('ffmpeg', mux, { stdio: 'inherit' }).on('close', (c) => (c === 0 ? res() : rej(new Error('mux failed')))));
console.log('wrote', OUT);
process.exit(0);
