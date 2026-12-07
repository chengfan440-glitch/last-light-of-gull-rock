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

// The stair to the gallery is not a way up while the lamp is dark.
await page.mouse.move(1220, 190);
await page.waitForFunction(() => window.__game.world.hover && window.__game.world.hover.label === 'Walk here');
check('the stair is not a way up while the lamp is dark', true);

// The oil shelf, then light the lamp.
await page.mouse.click(1205, 440);
await waitFor(() => window.__game.world.inventory.includes('oilcan'));
check('the oil can comes off the shelf', (await inv()).includes('oilcan'));
await page.mouse.click(196, 686); // select the oil can (slot 1)
await page.mouse.click(640, 170);
await waitFor(() => window.__game.world.flags.lampLit);
check('the lamp catches and burns', await flag('lampLit'));
check('the lamp alone does not win the night', (await screen()) === 'play');

// The gallery: climb the iron stair, now that the lamp burns.
await page.mouse.move(1220, 190);
await page.waitForFunction(() => window.__game.world.hover && window.__game.world.hover.label.includes('Climb the iron stair'));
check('the stair opens once the lamp burns', true);
await page.mouse.click(1220, 190);
await waitFor(() => window.__game.world.scene === 'gallery');
check('Wren climbs to the gallery, a second scene', await page.evaluate(() => window.__game.world.scene) === 'gallery');

// The stair back down works, and back up again.
await page.mouse.click(260, 540);
await waitFor(() => window.__game.world.scene === 'room');
check('the stair leads back down to the lamp room', true);
await page.mouse.click(1220, 190);
await waitFor(() => window.__game.world.scene === 'gallery');

// The gallery door opens to the wind and the gulls.
await page.mouse.click(125, 400);
await waitFor(() => window.__game.world.flags.doorOpen);
check('the gallery door swings open', await flag('doorOpen'));

// The signal lamp answers the steamer.
await page.mouse.click(1140, 210);
await waitFor(() => window.__game.world.flags.steamerSignalled);
check('the signal lamp answers the steamer', await flag('steamerSignalled'));

// The speaking tube reaches Marlow below.
await page.mouse.click(980, 490);
await waitFor(() => window.__game.world.dialogue);
const tubeLine = await page.evaluate(() => window.__game.world.dialogue.lines.join(' '));
check('Marlow answers down the speaking tube', tubeLine.includes('speaking tube') || tubeLine.includes('lens'), tubeLine.slice(0, 80));
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await waitFor(() => !window.__game.world.dialogue);

// Polish the lens, then aim it — the beam sweeps the sea.
await page.mouse.move(640, 220);
await page.waitForFunction(() => window.__game.world.hover && window.__game.world.hover.label.includes('Polish the great lens'));
check('hovering the lens promises the polish', true);
await page.mouse.click(640, 220);
await waitFor(() => window.__game.world.flags.lensPolished);
check('the great lens is polished bright', await flag('lensPolished'));
const galleryLog = await page.evaluate(() => {
  const w = window.__game.world;
  const progress = (w.flags.catFed ? 1 : 0) + (w.flags.fuseFitted ? 1 : 0)
    + (w.flags.crankWound ? 1 : 0) + (w.flags.lampLit ? 1 : 0)
    + (w.flags.lensPolished ? 1 : 0) + (w.flags.lensAligned ? 1 : 0);
  return window.__game.logbookEntries(progress, w.flags).join(' ');
});
check('the logbook holds the gallery entries',
  galleryLog.includes('lens waits in the gallery') && galleryLog.includes('lens polished'));
await page.mouse.click(640, 220);
await waitFor(() => window.__game.world.flags.lensAligned);
check('the lens turns true and the beam sweeps the sea', await flag('lensAligned'));
await page.waitForFunction(() => window.__game.world.screen === 'won', null, { timeout: 8000 });
check('dawn breaks in the gallery: the night is won', (await screen()) === 'won');
const steps = await page.evaluate(() => window.__game.world.steps);
check('the win took a sensible number of moves', steps >= 12 && steps <= 26, `steps=${steps}`);

// The logbook is worth re-reading: entries grow with progress.
await page.keyboard.press('r');
await page.waitForFunction(() => window.__game.world.screen === 'play');
await page.mouse.click(565, 540);
await waitFor(() => window.__game.world.logbookOpen);
const entries = await page.evaluate(() => window.__game.world.logReads);
check('the logbook opens and counts its readings', entries >= 1);
await page.mouse.click(640, 360);
await waitFor(() => !window.__game.world.logbookOpen);

// --- v2: the branched night -------------------------------------------
// A fresh night (R reset the world): feed the cat, then take the other
// road to the fuse — send Marlow to the sea and borrow it from his coat.
await page.mouse.click(78, 686); // select the sardines
await page.mouse.click(1050, 430); // the cat
await waitFor(() => window.__game.world.flags.catFed);
check('second night: the cat takes the fish again', await flag('catFed'));

await page.mouse.click(385, 480); // Marlow, stage 1
await waitFor(() => window.__game.world.dialogue);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await waitFor(() => window.__game.world.dialogue && window.__game.world.dialogue.choices);
const nChoices = await page.evaluate(() => window.__game.world.dialogue.choices.length);
check('stage 1 offers three ways forward (the branch)', nChoices === 3, `choices=${nChoices}`);

await page.mouse.click(290, 532); // choice 2: ask Marlow to watch the sea
await waitFor(() => window.__game.world.flags.marlowAtWindow);
check('Marlow steps to the window to watch the sea', await page.evaluate(() => window.__game.world.flags.marlowAtWindow));
await page.mouse.click(640, 500); // finish the reply
await page.mouse.click(640, 500); // the window choices appear
await waitFor(() => window.__game.world.dialogue && window.__game.world.dialogue.choices);
const winChoices = await page.evaluate(() => window.__game.world.dialogue.choices.map((c) => c.label).join('|'));
check('at the window his coat is offered', winChoices.includes('Slip the fuse'), winChoices);
await page.keyboard.press('Escape');
await waitFor(() => !window.__game.world.dialogue);

// Talk to him at the window: his lines are about the ship now.
await page.mouse.click(175, 480);
await waitFor(() => window.__game.world.dialogue);
const winLine = await page.evaluate(() => window.__game.world.dialogue.lines[0]);
check('the window line names the steamer', winLine.includes('steamer'), winLine);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await waitFor(() => window.__game.world.dialogue && window.__game.world.dialogue.choices);
await page.mouse.click(290, 488); // choice 1: slip the fuse from his coat
await waitFor(() => window.__game.world.inventory.includes('fuse'));
check('the fuse is borrowed from his coat', (await inv()).includes('fuse'));
check('the borrow is remembered', await page.evaluate(() => window.__game.world.flags.fuseBorrowed));
check('Marlow steps back after the borrow', !(await page.evaluate(() => window.__game.world.flags.marlowAtWindow)));
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await waitFor(() => !window.__game.world.dialogue);

// The telescope: a story beat of its own, and Marlow remembers it.
await page.mouse.move(250, 500);
await waitFor(() => window.__game.world.hover && window.__game.world.hover.label.includes('telescope'));
check('hovering the telescope promises the view', true);
await page.mouse.click(250, 500);
await waitFor(() => window.__game.world.flags.shipSpotted);
const toast = await page.evaluate(() => window.__game.world.toast);
check('the telescope spots the automation steamer', toast.includes('steamer'), toast);
await page.mouse.click(385, 480); // Marlow again
await waitFor(() => window.__game.world.dialogue);
const shipLine = await page.evaluate(() => window.__game.world.dialogue.lines.join(' '));
check('Marlow remembers the steamer', shipLine.includes('steamer'), shipLine.slice(0, 80));
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await page.mouse.click(640, 500);
await waitFor(() => !window.__game.world.dialogue);

// The logbook holds both branch entries.
await page.mouse.click(565, 540);
await waitFor(() => window.__game.world.logbookOpen);
const branchEntries = await page.evaluate(() => {
  const w = window.__game.world;
  const progress = (w.flags.catFed ? 1 : 0) + (w.flags.fuseFitted ? 1 : 0)
    + (w.flags.crankWound ? 1 : 0) + (w.flags.lampLit ? 1 : 0);
  return window.__game.logbookEntries(progress, w.flags).join(' ');
});
check('the logbook holds both branch entries',
  branchEntries.includes('Borrowed the fuse') && branchEntries.includes('black steamer'));
await page.mouse.click(640, 360);
await waitFor(() => !window.__game.world.logbookOpen);

// Finish the branched night: the borrowed fuse still lights the lamp.
await page.mouse.click(1076, 520);
await waitFor(() => window.__game.world.flags.fuseboxOpen);
await page.mouse.click(78, 686); // select the fuse
await page.mouse.click(1076, 520);
await waitFor(() => window.__game.world.flags.fuseFitted);
await page.mouse.click(175, 570);
await waitFor(() => window.__game.world.flags.chestOpen);
await page.mouse.click(175, 570);
await waitFor(() => window.__game.world.inventory.includes('crank'));
await page.mouse.click(78, 686); // select the crank
await page.mouse.click(640, 170);
await waitFor(() => window.__game.world.flags.crankWound);
await page.mouse.click(1205, 440);
await waitFor(() => window.__game.world.inventory.includes('oilcan'));
await page.mouse.click(196, 686); // select the oil can
await page.mouse.click(640, 170);
await waitFor(() => window.__game.world.flags.lampLit);
check('the branched night lights the lamp', await flag('lampLit'));
await page.mouse.click(1220, 190);
await waitFor(() => window.__game.world.scene === 'gallery');
await page.mouse.click(640, 220);
await waitFor(() => window.__game.world.flags.lensPolished);
await page.mouse.click(640, 220);
await waitFor(() => window.__game.world.flags.lensAligned);
await page.waitForFunction(() => window.__game.world.screen === 'won', null, { timeout: 8000 });
check('the branched night still ends in dawn', (await screen()) === 'won');

// --- staged screenshots ----------------------------------------------
for (const name of ['cover', 'puzzle', 'talk', 'ending']) {
  await page.goto(`http://127.0.0.1:${port}/?shot=${name}&seed=1`);
  await page.waitForFunction(() => window.__shotReady, null, { timeout: 10000 });
  const shotScreen = await page.evaluate(() => window.__game.world.screen);
  check(`shot ${name} stages and paints`, shotScreen === 'play' || shotScreen === 'won');
}
await page.goto(`http://127.0.0.1:${port}/?shot=ending&seed=1`);
await page.waitForFunction(() => window.__shotReady, null, { timeout: 10000 });
check('the ending shot is staged in the gallery', await page.evaluate(() => window.__game.world.scene === 'gallery'));
// v4: the ending shot must show the gallery, not a win card. Sample the
// canvas itself: the frame's centre is sea and beam now (bright), and the
// lens core above the banner is bright too. The old centre card was dark
// navy at both points.
const centrePx = await page.evaluate(() => {
  const c = document.getElementById('game');
  const d = c.getContext('2d').getImageData(640, 450, 1, 1).data;
  return d[0] + d[1] + d[2];
});
check('the ending shot shows the sea and beam at its centre, not a card', centrePx > 150, `centre rgb sum=${centrePx}`);
const lensPx = await page.evaluate(() => {
  const c = document.getElementById('game');
  const d = c.getContext('2d').getImageData(640, 220, 1, 1).data;
  return d[0] + d[1] + d[2];
});
check('the great lens stays bright above the win banner', lensPx > 450, `lens rgb sum=${lensPx}`);
check('no console errors anywhere', errors.length === 0, errors.slice(0, 3).join(' | '));

await browser.close();
server.close();

console.log(`\ntest-game: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  console.log(`failed: ${failures.join(', ')}`);
  process.exitCode = 1;
}
