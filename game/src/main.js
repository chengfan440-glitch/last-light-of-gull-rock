// The Last Light of Gull Rock — boot and the one loop.
// Input is read every frame, the world advances in fixed 1/60 s steps, and
// the renderer paints what is there. The game moves between three screens:
// title, play, and won.
//
// ?shot=cover|puzzle|talk|ending (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a
// screenshot — the same scene, the same frame, every time.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createAudio, playClick, playPickup, playPurr, playWin } from './audio.js';
import { logbookEntries } from './dialogue.js';
import { createWorld, update, SCREEN_PLAY } from './world.js';
import { createRenderer } from './render.js';
import { clickAt, cursorFor, hoverLabel, keyDown } from './input.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const renderer = createRenderer(canvas);
const audio = createAudio();
world.seed = seed;

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

canvas.addEventListener('mousemove', (event) => {
  if (world.screen !== SCREEN_PLAY) return;
  const p = toCanvas(event);
  world.hover = { x: p.x, y: p.y, label: hoverLabel(world, p.x, p.y) };
  canvas.style.cursor = cursorFor(world, p.x, p.y);
});

canvas.addEventListener('click', (event) => {
  const p = toCanvas(event);
  const beforeLit = world.flags.lampLit;
  const beforeFed = world.flags.catFed;
  const beforeItems = world.inventory.length;
  clickAt(world, p.x, p.y);
  playClick(audio);
  if (world.inventory.length > beforeItems) playPickup(audio);
  if (world.flags.catFed && !beforeFed) playPurr(audio);
  if (world.flags.lampLit && !beforeLit) playWin(audio);
});

window.addEventListener('keydown', (event) => {
  keyDown(world, event.key, audio);
});

// For the headless tests: the whole live game, reachable from the page.
window.__game = { world, audio, logbookEntries };

function paint() {
  renderer.draw(world);
}

if (shot) {
  stageShot(shot, world);
  let painted = 0;
  function paintShot() {
    paint();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paintShot);
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    acc += elapsed;
    while (acc >= STEP) {
      update(world, STEP);
      acc -= STEP;
    }
    paint();
    const line = world.dialogue
      ? `${world.dialogue.speaker}: ${world.dialogue.lines[world.dialogue.lineIndex].slice(0, world.dialogue.shown)}`
      : world.toast || 'The lamp room. Light the lamp before dawn.';
    if (status.textContent !== line) status.textContent = line;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
