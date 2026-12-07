// input.js — mouse and keyboard: what the cursor promises, what a click does.
// One rule runs the whole game: a click on a hotspot walks Wren there first,
// then the hotspot answers. Nothing ever makes the player wait for a walk.

import { hotspotAt, selectItem, walkTo, activateHotspot, advanceDialogue, chooseDialogue, closeDialogue, startGame, resetWorld } from './world.js';
import { slotAt, itemName } from './inventory.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';

/**
 * What the cursor should say at this point: a verb and a name, or nothing.
 * The hotspot answers back before the player clicks — that is the promise.
 */
export function hoverLabel(world, x, y) {
  if (world.screen !== SCREEN_PLAY) return '';
  if (world.dialogue) {
    if (world.dialogue.choices) return 'Choose a reply';
    return 'Continue';
  }
  if (world.logbookOpen) return 'Close the logbook';
  const item = slotAt(world, x, y);
  if (item) return world.selected === item ? `Put away ${itemName(item)}` : `Take ${itemName(item)} in hand`;
  const spot = hotspotAt(x, y, world);
  if (!spot) return 'Walk here';
  if (world.selected) return `Use ${itemName(world.selected)} on ${spot.label}`;
  switch (spot.id) {
    case 'marlow': return world.flags.marlowAtWindow ? 'Search Marlow’s coat' : 'Talk to Marlow, the old keeper';
    case 'logbook': return "Read the keeper's logbook";
    case 'chest': return 'Open the tool chest';
    case 'cat': return 'Shove the lamp-room cat';
    case 'lamp': return 'Look at the great lamp';
    case 'window': return 'Look out at the sea';
    case 'telescope': return 'Peer through the brass telescope';
    case 'stair': return 'Climb the iron stair to the gallery';
    case 'lens': return world.flags.lensPolished ? 'Aim the great lens' : 'Polish the great lens';
    case 'gallerydoor': return world.flags.doorOpen ? 'Look out the gallery door' : 'Open the gallery door';
    case 'signal': return 'Flash the signal lamp at the steamer';
    case 'tube': return 'Speak down the tube to Marlow';
    case 'stairdown': return 'Climb back down to the lamp room';
    default: return `Use ${spot.label}`;
  }
}

/** The cursor shape for this point: hand over anything usable, arrow on floor. */
export function cursorFor(world, x, y) {
  if (world.screen !== SCREEN_PLAY) return 'pointer';
  if (world.dialogue || world.logbookOpen) return 'pointer';
  if (slotAt(world, x, y) || hotspotAt(x, y, world)) return 'pointer';
  return 'default';
}

/** A mouse click at canvas coordinates. */
export function clickAt(world, x, y) {
  if (world.screen === SCREEN_TITLE) { startGame(world); return; }
  if (world.screen === SCREEN_WON) { resetWorld(world); startGame(world); return; }
  if (world.dialogue) {
    if (world.dialogue.choices) {
      const choice = choiceAt(world, x, y);
      if (choice >= 0) chooseDialogue(world, choice);
    } else advanceDialogue(world);
    return;
  }
  if (world.logbookOpen) { world.logbookOpen = false; return; }
  const item = slotAt(world, x, y);
  if (item) { selectItem(world, item); return; }
  const spot = hotspotAt(x, y, world);
  if (spot) activateHotspot(world, spot.id);
  else walkTo(world, x);
}

/** Which dialogue choice box, if any, sits under this point. */
export function choiceAt(world, x, y) {
  const d = world.dialogue;
  if (!d || !d.choices) return -1;
  for (let i = 0; i < d.choices.length; i += 1) {
    const cy = 470 + i * 44;
    if (x >= 80 && x <= 500 && y >= cy && y <= cy + 36) return i;
  }
  return -1;
}

/** Keys: 1/2 pick a reply, Esc closes, M mutes, R starts again after the win. */
export function keyDown(world, key, audio) {
  if (key === 'm' || key === 'M') { audio.toggleMute(); return; }
  if (world.screen === SCREEN_TITLE && (key === 'Enter' || key === ' ')) { startGame(world); return; }
  if (world.screen === SCREEN_WON && (key === 'r' || key === 'R' || key === 'Enter')) {
    resetWorld(world);
    startGame(world);
    return;
  }
  if (world.screen !== SCREEN_PLAY) return;
  if (key === 'Escape') { closeDialogue(world); return; }
  if (world.dialogue && world.dialogue.choices) {
    if (key === '1') chooseDialogue(world, 0);
    if (key === '2') chooseDialogue(world, 1);
  } else if (world.dialogue && (key === ' ' || key === 'Enter')) advanceDialogue(world);
}
