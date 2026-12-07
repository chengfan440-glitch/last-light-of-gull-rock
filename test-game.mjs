// The Last Light of Gull Rock — headless checks, run with Playwright.
// Serves game/ over a tiny http server (file:// blocks ES modules), then
// plays the whole night with real mouse clicks and checks every rule.
//
// Run: node test-game.mjs   (from the repository root)

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '/home/hatch/workspace/makefun/pwtest/node_modules/playwright-core/index.mjs';

const GAME_DIR = new URL('./game/', import.meta.url).pathname;
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
};

let passed = 0;
let failed = 0;
const failures = [];

function check(name, ok, detail = '') {
  if (ok) {
    passed += 1;
    console.log(`  ok ${name}`);
  } else {
    failed += 1;
    failures.push(name);
    console.log(`  FAIL ${name} ${detail}`);
  }
}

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
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('pageerror', (err) => errors.push(String(err)));

const game = () => page.evaluate(() => window.__game.world);
const flag = (name) => page.evaluate((n) => window.__game.world.flags[n], name);
const inv = () => page.evaluate(() => window.__game.world.inventory.slice());
const screen = () => page.evaluate(() => window.__game.world.screen);

async function waitFor(fn, timeout = 9000) {
  await page.waitForFunction(fn, null, { timeout });
}

// --- live playthrough -------------------------------------------------
await page.goto(`http://127.0.0.1:${port}/`);
await page.waitForFunction(() => window.__game);
check('boots to the title screen', (await screen()) === 'title');

await page.mouse.click(640, 400);
await page.waitForFunction(() => window.__game.world.screen === 'play');
check('click starts the night', (await screen()) === 'play');
check('Wren starts with the sardines', (await inv()).includes('sardines'));

// Walk: click the floor and watch Wren move.
const x0 = await page.evaluate(() => window.__game.world.wren.x);
await page.mouse.click(300, 620);
await page.waitForFunction((from) => Math.abs(window.__game.world.wren.x - from) > 40, x0, { timeout: 5000 });
check('click-to-walk moves Wren at once', true);

// Hover promises what answers back.
await page.mouse.move(385, 480);
await page.waitForFunction(() => window.__game.world.hover && window.__game.world.hover.label.includes('Marlow'));
check('hovering Marlow promises talk', true);

// Talk to Marlow, ask about the fuse.
await page.mouse.click(385, 480);
await waitFor(() => window.__game.world.dialogue);
check('talking opens Marlow’s lines', true);
const stage0 = await page.evaluate(() => window.__game.world.dialogue.lines[0]);
check('stage-0 line is the dark-lamp line', stage0.includes('Three nights dark'));
await page.mouse.click(640, 500); // finish line 1
await page.mouse.click(640, 500); // line 2
await page.mouse.click(640, 500); // finish line 2
await page.mouse.click(640, 500); // choices appear
await waitFor(() => window.__game.world.dialogue && window.__game.world.dialogue.choices);
await page.mouse.click(290, 488); // choice 1: ask about the fuse
await page.mouse.click(640, 500); // finish the reply
await page.mouse.click(640, 500); // close the dialogue
await waitFor(() => !window.__game.world.dialogue);
check('Marlow gives the spare fuse', (await inv()).includes('fuse'));

// Feed the cat.
await page.mouse.click(78, 686); // select the sardines (slot 0)
check('sardines selected in hand', await page.evaluate(() => window.__game.world.selected === 'sardines'));
await page.mouse.click(1050, 430); // the cat
await waitFor(() => window.__game.world.flags.catFed);
check('the cat takes the fish and leaves the fuse box', await flag('catFed'));
check('sardines are gone from the pockets', !(await inv()).includes('sardines'));

// The fuse box: open it, then fit the fuse.
await page.mouse.click(1076, 520);
await waitFor(() => window.__game.world.flags.fuseboxOpen);
check('the fuse box opens once the cat is gone', await flag('fuseboxOpen'));
await page.mouse.click(78, 686); // select the fuse (now slot 0)
await page.mouse.click(1076, 520);
await waitFor(() => window.__game.world.flags.fuseFitted);
check('the fuse seats and power returns', await flag('fuseFitted'));

// Marlow remembers: his lines changed after the fuse.
await page.mouse.click(385, 480);
await waitFor(() => window.__game.world.dialogue);
const stage2 = await page.evaluate(() => window.__game.world.dialogue.lines[0]);
check('Marlow remembers the fuse (stage-2 lines)', stage2.includes('Power is back'));
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await waitFor(() => !window.__game.world.dialogue);

// The tool chest: open, then take the crank.
await page.mouse.click(175, 570);
await waitFor(() => window.__game.world.flags.chestOpen);
await page.mouse.click(175, 570);
await waitFor(() => window.__game.world.inventory.includes('crank'));
check('the crank handle comes out of the chest', (await inv()).includes('crank'));

// Wind the gear with the crank.
await page.mouse.click(78, 686); // select the crank (slot 0)
await page.mouse.click(640, 170); // the great lamp
await waitFor(() => window.__game.world.flags.crankWound);
check('the winding gear turns', await flag('crankWound'));

// The oil shelf, then light the lamp.
await page.mouse.click(1205, 440);
await waitFor(() => window.__game.world.inventory.includes('oilcan'));
check('the oil can comes off the shelf', (await inv()).includes('oilcan'));
await page.mouse.click(196, 686); // select the oil can (slot 1)
await page.mouse.click(640, 170);
await waitFor(() => window.__game.world.flags.lampLit);
check('the lamp catches and burns', await flag('lampLit'));
await page.waitForFunction(() => window.__game.world.screen === 'won', null, { timeout: 8000 });
check('dawn breaks: the night is won', (await screen()) === 'won');
const steps = await page.evaluate(() => window.__game.world.steps);
check('the win took a sensible number of moves', steps >= 8 && steps <= 20, `steps=${steps}`);

// The logbook is worth re-reading: entries grow with progress.
await page.keyboard.press('r');
await page.waitForFunction(() => window.__game.world.screen === 'play');
await page.mouse.click(565, 540);
await waitFor(() => window.__game.world.logbookOpen);
const entries = await page.evaluate(() => window.__game.world.logReads);
check('the logbook opens and counts its readings', entries >= 1);
await page.mouse.click(640, 360);
await waitFor(() => !window.__game.world.logbookOpen);

// --- staged screenshots ----------------------------------------------
for (const name of ['cover', 'puzzle', 'talk', 'ending']) {
  await page.goto(`http://127.0.0.1:${port}/?shot=${name}&seed=1`);
  await page.waitForFunction(() => window.__shotReady, null, { timeout: 10000 });
  const shotScreen = await page.evaluate(() => window.__game.world.screen);
  check(`shot ${name} stages and paints`, shotScreen === 'play' || shotScreen === 'won');
}
check('no console errors anywhere', errors.length === 0, errors.slice(0, 3).join(' | '));

await browser.close();
server.close();

console.log(`\ntest-game: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log(`failed: ${failures.join(', ')}`);
  process.exitCode = 1;
}
