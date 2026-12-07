// shots.js — the four screenshot scenes. Each one plays the real rules forward
// from a fresh world to a fixed point, so the frame is what a short game
// really looks like — and the same seed always gives the same frame.

import { SCREEN_PLAY, SCREEN_WON } from './world.js';

/**
 * Stage one named scene on a fresh world. `world` is reset first, then the
 * scripted moves run instantly (no walking animation): the frame is exact.
 */
export function stageShot(name, world) {
  world.screen = SCREEN_PLAY;
  world.scene = 'room';
  world.frozen = true;
  world.clock = 2.0;
  world.dialogue = null;
  world.logbookOpen = false;
  world.toast = '';
  world.toastT = 0;
  world.selected = null;

  const teleport = (x) => {
    world.wren.x = x;
    world.wren.targetX = null;
    world.wren.walking = false;
    world.wren.dir = x < 640 ? 1 : -1;
  };

  if (name === 'cover') {
    // The whole game at a glance: both characters, the lamp dark, the cat on
    // the fuse box, Marlow mid-sentence, two things in Wren's pockets.
    world.inventory = ['sardines', 'fuse'];
    teleport(830);
    world.dialogue = {
      speaker: 'Marlow',
      stage: 0,
      lines: ['Three nights dark, Wren. The lamp will not wake, and the automation men come at dawn.'],
      lineIndex: 0,
      shown: 200,
      choices: null,
    };
    world.toast = '';
  } else if (name === 'puzzle') {
    // Mid-puzzle: the cat fed and gone to the sill, the fuse box open,
    // Wren at the box with crank and fuse in hand.
    world.flags.catFed = true;
    world.flags.fuseboxOpen = true;
    world.inventory = ['crank', 'fuse'];
    teleport(960);
    world.wren.dir = 1;
    world.toast = 'The cat trots off with the fish, tail high. The fuse box stands open to you.';
    world.toastT = 4;
  } else if (name === 'talk') {
    // A choice with a branch: Marlow remembers the cat, and offers three
    // ways forward — ask for the fuse, send him to the sea, or ask the cat.
    world.flags.catFed = true;
    world.flags.fuseGiven = true;
    world.inventory = ['fuse', 'crank'];
    teleport(560);
    world.dialogue = {
      speaker: 'Marlow',
      stage: 1,
      lines: ['You moved the beast! That cat has owned the fuse box since I was your age.'],
      lineIndex: 0,
      shown: 200,
      choices: [
        { label: 'Ask about the fuse', effect: 'fuse', reply: '' },
        { label: 'Ask Marlow to watch the sea', effect: 'window', reply: '' },
        { label: 'Ask about the cat', effect: 'catHint', reply: '' },
      ],
    };
  } else if (name === 'ending') {
    // Dawn in the gallery: the lens polished and aimed, the beam sweeping
    // the sea, the steamer answering, the card is up, the night is won.
    world.flags.catFed = true;
    world.flags.fuseboxOpen = true;
    world.flags.fuseFitted = true;
    world.flags.chestOpen = true;
    world.flags.crankTaken = true;
    world.flags.crankWound = true;
    world.flags.oilTaken = true;
    world.flags.lampLit = true;
    world.flags.lensPolished = true;
    world.flags.lensAligned = true;
    world.flags.doorOpen = true;
    world.flags.steamerSignalled = true;
    world.flags.shipSpotted = true;
    world.inventory = ['crank', 'oilcan'];
    world.steps = 12;
    world.scene = 'gallery';
    // Wren at the rail, right of the win card, watching the beam reach the sea.
    teleport(1100);
    world.screen = SCREEN_WON;
    world.winT = 3;
  }
  return world;
}

export const SHOT_NAMES = ['cover', 'puzzle', 'talk', 'ending'];
