// The Last Light of Gull Rock — take the four screenshots with Playwright.
// Serves game/ over a tiny http server (file:// blocks ES modules), stages
// each ?shot= scene, and writes JPEGs into screenshots/. Each shot must stay
// under the 256 KiB gate; quality steps down if one comes out too big.
// A second run must produce byte-identical files.
//
// Run: node shoot-game.mjs   (from the repository root)

import { createServer } from 'node:http';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { chromium } from '/home/hatch/workspace/makefun/pwtest/node_modules/playwright-core/index.mjs';

const GAME_DIR = new URL('./game/', import.meta.url).pathname;
const OUT_DIR = new URL('./screenshots/', import.meta.url).pathname;
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const MAX_BYTES = 262144;

const SHOTS = [
  { name: '1-cover.jpg', query: '?shot=cover&seed=1' },
  { name: '2-puzzle.jpg', query: '?shot=puzzle&seed=1' },
  { name: '3-talk.jpg', query: '?shot=talk&seed=1' },
  { name: '4-ending.jpg', query: '?shot=ending&seed=1' },
];

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const path = url.pathname === '/' ? '/index.html' : url.pathname;
  try {
    const data = await readFile(join(GAME_DIR, path));
    const ext = path.slice(path.lastIndexOf('.'));
    res.writeHead(200, { 'content-type': TYPES[ext] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('pageerror', (err) => errors.push(String(err)));

for (const shot of SHOTS) {
  await page.goto(`http://127.0.0.1:${port}/${shot.query}`);
  await page.waitForFunction(() => window.__shotReady, null, { timeout: 10000 });
  let quality = 88;
  let buf = Buffer.alloc(0);
  while (quality >= 40) {
    buf = await page.screenshot({ type: 'jpeg', quality });
    if (buf.length <= MAX_BYTES) break;
    quality -= 8;
  }
  await writeFile(join(OUT_DIR, shot.name), buf);
  const hash = createHash('sha256').update(buf).digest('hex').slice(0, 12);
  console.log(`${shot.name}: ${buf.length} bytes (q${quality}) sha256 ${hash}`);
  if (buf.length > MAX_BYTES) {
    console.error(`${shot.name} is over the 256 KiB gate even at q40`);
    process.exitCode = 1;
  }
}
if (errors.length > 0) {
  console.error(`console errors while shooting: ${errors.join(' | ')}`);
  process.exitCode = 1;
}
await browser.close();
server.close();
console.log('shoot-game: done');
