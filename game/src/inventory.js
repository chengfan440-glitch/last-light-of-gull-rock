// inventory.js — the strip along the bottom of the screen: what Wren carries,
// which thing is in her hand, and what happens when she uses one on the room.

import { ITEMS } from './config.js';

/** The strip's slot boxes, laid out left to right, two shown at a time in play. */
export function inventorySlots(world) {
  const slots = [];
  const startX = 24;
  for (let i = 0; i < world.inventory.length; i += 1) {
    slots.push({ item: world.inventory[i], x: startX + i * 118, y: 660, w: 108, h: 52 });
  }
  return slots;
}

/** Which inventory slot, if any, sits under this point. */
export function slotAt(world, x, y) {
  const slots = inventorySlots(world);
  for (const s of slots) {
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s.item;
  }
  return null;
}

/** The label the cursor shows for an item in hand. */
export function itemName(itemId) {
  return ITEMS[itemId] ? ITEMS[itemId].name : itemId;
}
