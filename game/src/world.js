// world.js — the whole game state and its rules: walking, the puzzle chain,
// the inventory, the dialogue with Marlow, the logbook, and winning.
// Everything the renderer paints comes from here; nothing here draws.

import { FLOOR_Y, GALLERY_HOTSPOTS, HOTSPOTS, WALK_MAX_X, WALK_MIN_X, WALK_SPEED } from './config.js';
import { marlowChoices, marlowLines, marlowTubeLines, marlowWindowLines } from './dialogue.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';

/** The two rooms of the lighthouse: the lamp room below, the gallery above. */
export const SCENE_ROOM = 'room';
export const SCENE_GALLERY = 'gallery';

/** A fresh night: Wren at the door with a tin of sardines in her pocket. */
export function createWorld() {
  return {
    screen: SCREEN_TITLE,
    scene: SCENE_ROOM,
    clock: 0,
    frozen: false,
    wren: { x: 900, targetX: null, dir: -1, walking: false, bob: 0 },
    flags: {
      catFed: false,
      fuseboxOpen: false,
      fuseFitted: false,
      chestOpen: false,
      crankTaken: false,
      crankWound: false,
      oilTaken: false,
      lampLit: false,
      fuseGiven: false,
      shipSpotted: false,
      marlowAtWindow: false,
      fuseBorrowed: false,
      lensPolished: false,
      lensAligned: false,
      doorOpen: false,
      steamerSignalled: false,
    },
    inventory: ['sardines'],
    selected: null,
    dialogue: null,
    logbookOpen: false,
    toast: '',
    toastT: 0,
    pending: null,
    steps: 0,
    winT: 0,
    logReads: 0,
  };
}

/** How far along the night is: 0 to 6, one per solved step. */
export function progressOf(world) {
  const f = world.flags;
  return (f.catFed ? 1 : 0) + (f.fuseFitted ? 1 : 0) + (f.crankWound ? 1 : 0)
    + (f.lampLit ? 1 : 0) + (f.lensPolished ? 1 : 0) + (f.lensAligned ? 1 : 0);
}

export function startGame(world) {
  world.screen = SCREEN_PLAY;
  say(world, 'Last night before the automation men come. Light the lamp, Wren.');
}

export function resetWorld(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
}

/** One short narration line, shown above the inventory strip. */
export function say(world, text) {
  world.toast = text;
  world.toastT = 4;
}

/** The hotspots of the scene Wren is standing in right now. */
export function hotspotsOf(world) {
  return world.scene === SCENE_GALLERY ? GALLERY_HOTSPOTS : HOTSPOTS;
}

export function hotspotAt(x, y, world = null) {
  const list = world ? hotspotsOf(world) : HOTSPOTS;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    // The iron stair is only a way up once the lamp burns.
    if (h.id === 'stair' && world && !world.flags.lampLit) continue;
    // Marlow walks to the window when he goes to watch the sea: his
    // clickable shape walks with him.
    const rect = (h.id === 'marlow' && world && world.flags.marlowAtWindow)
      ? { x: 110, y: 380, w: 110, h: 220 }
      : h;
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return h;
  }
  return null;
}

/** Click the floor: Wren walks there at once. */
export function walkTo(world, x) {
  const clamped = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, x));
  world.wren.targetX = clamped;
  world.pending = null;
  world.selected = null;
}

/** Click a hotspot: walk to its stand point, then use it in one action. */
export function activateHotspot(world, id) {
  const spot = hotspotsOf(world).find((h) => h.id === id);
  if (!spot) return;
  // The stair is not a way up while the lamp is dark.
  if (id === 'stair' && !world.flags.lampLit) return;
  world.dialogue = null;
  world.logbookOpen = false;
  world.pending = { kind: 'hotspot', id };
  // Marlow at the window is reached from the other side of the room.
  world.wren.targetX = (id === 'marlow' && world.flags.marlowAtWindow) ? 230 : spot.stand;
}

export function selectItem(world, itemId) {
  world.selected = world.selected === itemId ? null : itemId;
}

function takeItem(world, itemId) {
  if (!world.inventory.includes(itemId)) world.inventory.push(itemId);
}

function dropItem(world, itemId) {
  world.inventory = world.inventory.filter((i) => i !== itemId);
  if (world.selected === itemId) world.selected = null;
}

/** The queued action, run the moment Wren arrives. */
function runHotspot(world, id) {
  const f = world.flags;
  world.steps += 1;
  const held = world.selected;
  switch (id) {
    case 'lamp': {
      if (f.lampLit) { say(world, 'The great lamp burns steady. Gull Rock is awake.'); break; }
      if (!f.fuseFitted) { say(world, 'Dark glass. No power reaches the lamp — the fuse box is dead.'); break; }
      if (!f.crankWound) {
        if (held === 'crank') {
          f.crankWound = true;
          say(world, 'The winding gear groans awake. The lamp sputters — it needs oil.');
        } else say(world, 'The gear is still. It wants the brass crank handle.');
        break;
      }
      if (held === 'oilcan') {
        f.lampLit = true;
        say(world, 'The lamp catches! But the beam is crooked — climb to the gallery and set the lens true.');
      } else if (held) say(world, 'That will not light the lamp.');
      else say(world, 'She sputters, thirsty. Oil — the can is on the shelf.');
      break;
    }
    case 'stair': {
      if (!f.lampLit) { say(world, 'The stair to the gallery — best not climb while the lamp is dark.'); break; }
      world.scene = SCENE_GALLERY;
      world.wren.x = 260;
      world.wren.targetX = null;
      world.wren.walking = false;
      say(world, 'Up the iron stair — the gallery, the lens, and the whole sea.');
      break;
    }
    case 'stairdown': {
      world.scene = SCENE_ROOM;
      world.wren.x = 1180;
      world.wren.targetX = null;
      world.wren.walking = false;
      say(world, 'You climb back down to the lamp room.');
      break;
    }
    case 'lens': {
      if (!f.lensPolished) {
        f.lensPolished = true;
        say(world, 'You polish the great lens until it shines like held sunlight.');
      } else if (!f.lensAligned) {
        f.lensAligned = true;
        world.winT = 0;
        say(world, 'The lens turns true — the beam sweeps out across the sea!');
      } else say(world, 'The beam burns steady across the water.');
      break;
    }
    case 'gallerydoor': {
      if (!f.doorOpen) {
        f.doorOpen = true;
        say(world, 'The gallery door swings open — wind, gulls, and the smell of the sea.');
      } else say(world, 'Gulls wheel past the open door.');
      break;
    }
    case 'signal': {
      if (!f.steamerSignalled) {
        f.steamerSignalled = true;
        say(world, 'You flash the signal lamp — three long, three short. The steamer answers with a low horn.');
      } else say(world, 'The steamer holds her course, lamp answering lamp.');
      break;
    }
    case 'tube': {
      openTubeDialogue(world);
      break;
    }
    case 'cat': {
      if (!f.catFed) {
        if (held === 'sardines') {
          f.catFed = true;
          dropItem(world, 'sardines');
          say(world, 'The cat trots off with the fish, tail high. The fuse box stands open to you.');
        } else say(world, 'The cat guards the fuse box, tail curled tight. Fish is the only key.');
      } else say(world, 'The cat washes its paws on the sill, pleased with itself.');
      break;
    }
    case 'fusebox': {
      if (!f.catFed) { say(world, 'The cat is asleep on the fuse box. You cannot reach it.'); break; }
      if (!f.fuseboxOpen) { f.fuseboxOpen = true; say(world, 'The fuse box clicks open. An empty socket gapes.'); break; }
      if (!f.fuseFitted) {
        if (held === 'fuse') {
          f.fuseFitted = true;
          dropItem(world, 'fuse');
          say(world, 'The fuse seats with a click. Power hums back into the walls.');
        } else say(world, 'The fuse box is open. A fuse would fit the empty socket.');
      } else say(world, 'The fuse sits snug. Power hums through the walls.');
      break;
    }
    case 'chest': {
      if (!f.chestOpen) { f.chestOpen = true; say(world, 'The tool chest yawns open.'); break; }
      if (!f.crankTaken) {
        f.crankTaken = true;
        takeItem(world, 'crank');
        say(world, 'You take the brass crank handle. It fits the winding gear.');
      } else say(world, 'Empty but for old rags and a smell of tar.');
      break;
    }
    case 'shelf': {
      if (!f.oilTaken) {
        f.oilTaken = true;
        takeItem(world, 'oilcan');
        say(world, 'You take the oil can. It sloshes, half full.');
      } else say(world, 'Empty hooks and dust.');
      break;
    }
    case 'logbook': {
      world.logbookOpen = true;
      world.logReads += 1;
      break;
    }
    case 'window': {
      say(world, 'Rain hammers the glass. Somewhere out there, the sea waits for the light.');
      break;
    }
    case 'telescope': {
      if (!f.shipSpotted) {
        f.shipSpotted = true;
        say(world, 'A black steamer on the horizon, smokestack first. The automation men — come early.');
      } else say(world, 'The steamer is closer now. Dawn will not wait.');
      break;
    }
    case 'marlow': {
      openMarlowDialogue(world);
      break;
    }
    default:
      break;
  }
  world.selected = null;
}

/** Marlow speaks from what he remembers you doing. */
function openMarlowDialogue(world) {
  const stage = progressOf(world);
  const lines = world.flags.marlowAtWindow
    ? marlowWindowLines(world.flags)
    : marlowLines(stage, world.flags);
  world.dialogue = {
    speaker: 'Marlow',
    stage,
    lines,
    lineIndex: 0,
    shown: 0,
    choices: null,
  };
}

/** Marlow, down the speaking tube from the lamp room below. */
function openTubeDialogue(world) {
  world.dialogue = {
    speaker: 'Marlow · speaking tube',
    stage: progressOf(world),
    lines: marlowTubeLines(progressOf(world), world.flags),
    lineIndex: 0,
    shown: 0,
    choices: null,
  };
}

/** Advance the open dialogue: next line, then choices, then close. */
export function advanceDialogue(world) {
  const d = world.dialogue;
  if (!d) return;
  if (d.shown < d.lines[d.lineIndex].length) { d.shown = d.lines[d.lineIndex].length; return; }
  if (d.lineIndex < d.lines.length - 1) { d.lineIndex += 1; d.shown = 0; return; }
  if (!d.choices) {
    const choices = marlowChoices(d.stage, world.flags);
    if (choices.length > 0) { d.choices = choices; return; }
  }
  world.dialogue = null;
}

export function chooseDialogue(world, index) {
  const d = world.dialogue;
  if (!d || !d.choices || !d.choices[index]) return;
  const choice = d.choices[index];
  if (choice.effect === 'fuse' && !world.flags.fuseGiven) {
    world.flags.fuseGiven = true;
    takeItem(world, 'fuse');
  } else if (choice.effect === 'window') {
    // He steps to the sea window, back turned: the coat is unguarded.
    world.flags.marlowAtWindow = true;
  } else if (choice.effect === 'borrowFuse' && !world.flags.fuseGiven) {
    world.flags.fuseGiven = true;
    world.flags.fuseBorrowed = true;
    world.flags.marlowAtWindow = false;
    takeItem(world, 'fuse');
  }
  d.lines = [choice.reply];
  d.lineIndex = 0;
  d.shown = 0;
  d.choices = null;
}

export function closeDialogue(world) {
  world.dialogue = null;
  world.logbookOpen = false;
}

/** One fixed step: walk, arrive, type, count down the toast, dawn after the win. */
export function update(world, dt) {
  if (!world.frozen) world.clock += dt;
  const w = world.wren;
  if (w.targetX !== null) {
    const dx = w.targetX - w.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      w.x = w.targetX;
      w.targetX = null;
      w.walking = false;
      if (world.pending) {
        const job = world.pending;
        world.pending = null;
        runHotspot(world, job.id);
      }
    } else {
      w.x += Math.sign(dx) * step;
      w.dir = Math.sign(dx);
      w.walking = true;
      w.bob += dt * 14;
    }
  }
  if (world.dialogue) {
    const d = world.dialogue;
    const line = d.lines[d.lineIndex];
    if (d.shown < line.length) d.shown = Math.min(line.length, d.shown + dt * 55);
  }
  if (world.toastT > 0) {
    world.toastT -= dt;
    if (world.toastT <= 0) world.toast = '';
  }
  if (world.flags.lensAligned && world.screen === SCREEN_PLAY) {
    world.winT += dt;
    if (world.winT > 2.6) world.screen = SCREEN_WON;
  }
}

/** Where Wren stands on the floor (feet), for the renderer. */
export function wrenFeet(world) {
  return { x: world.wren.x, y: FLOOR_Y };
}
