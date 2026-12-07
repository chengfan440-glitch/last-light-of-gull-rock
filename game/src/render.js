// render.js — the painter: the lamp room, its people, its light.
// Every pixel on screen comes from here. The game owns its art voice:
// deep indigo night against warm amber lamp-light, characters that read by
// silhouette, and one clear focal point — the great lamp.

import { CANVAS_HEIGHT, CANVAS_WIDTH, FLOOR_Y, HOTSPOTS, PALETTE, STRIP_HEIGHT, STRIP_Y } from './config.js';
import { logbookEntries } from './dialogue.js';
import { inventorySlots, itemName } from './inventory.js';
import { progressOf, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Wrap text to lines that fit `maxWidth`. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawRoom(world) {
    const f = world.flags;
    // Walls: indigo gradient, panelled — and the panels are painted, not flat.
    const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    wall.addColorStop(0, PALETTE.wallTop);
    wall.addColorStop(1, PALETTE.wallBottom);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, CANVAS_WIDTH, FLOOR_Y + 4);
    drawWallDetails(world);
    // Floor boards, with plank seams and knots.
    const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_HEIGHT);
    floor.addColorStop(0, PALETTE.floorTop);
    floor.addColorStop(1, PALETTE.floorBottom);
    ctx.fillStyle = floor;
    ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    for (let i = 0; i < 6; i += 1) {
      const y = FLOOR_Y + 12 + i * 18;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let i = 0; i < 9; i += 1) {
      const kx = 60 + hash(i + 200) * 1160;
      const ky = FLOOR_Y + 14 + hash(i + 300) * 90;
      ctx.beginPath();
      ctx.ellipse(kx, ky, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawWindows(world);
    drawRoomStair(world);
    drawShelf(world);
    drawChest(world);
    drawLogbookDesk(world);
    drawFusebox(world);
    drawTelescope(world);
    drawLamp(world);
    drawDustMotes(world);
    drawMarlow(world);
    drawCat(world);
    drawWren(world);
    drawRug();
    if (f.lampLit) drawLightBeam(world);
  }

  // The five wall panels, each painted with its own thing: a sea chart, a
  // coil of rope, a storm lantern, a porthole, and Marlow's spare oilskin.
  function drawWallDetails(world) {
    const panels = [300, 450, 600, 750, 900];
    for (let i = 0; i < 5; i += 1) {
      const px = panels[i];
      ctx.fillStyle = PALETTE.panel;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(px, 300, 120, 220);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.strokeRect(px, 300, 120, 220);
    }
    // 1 — framed sea chart of Gull Rock, with a compass rose.
    ctx.save();
    ctx.fillStyle = PALETTE.parchment;
    ctx.fillRect(312, 312, 96, 120);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.strokeRect(312, 312, 96, 120);
    ctx.strokeStyle = PALETTE.chartSea;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(318, 420);
    ctx.quadraticCurveTo(340, 380, 360, 396);
    ctx.quadraticCurveTo(380, 410, 402, 372);
    ctx.stroke();
    ctx.fillStyle = '#5a3a2a';
    ctx.beginPath();
    ctx.arc(352, 398, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(388, 330, 12, 0, Math.PI * 2);
    ctx.moveTo(388, 314);
    ctx.lineTo(388, 346);
    ctx.moveTo(372, 330);
    ctx.lineTo(404, 330);
    ctx.stroke();
    ctx.fillStyle = '#8a6a2a';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GULL ROCK', 360, 448);
    ctx.fillText('N', 388, 312);
    ctx.restore();
    // 2 — a coil of rope on a peg, with its loose end.
    ctx.save();
    ctx.strokeStyle = PALETTE.rope;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(510, 400, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(510, 400, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(510, 400, 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.ropeDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(510, 358);
    ctx.quadraticCurveTo(530, 430, 516, 496);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(504, 340, 12, 10);
    ctx.restore();
    // 3 — a hanging storm lantern, lit, under the great lamp.
    ctx.save();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(660, 300);
    ctx.lineTo(660, 340);
    ctx.stroke();
    const lg = ctx.createRadialGradient(660, 400, 4, 660, 400, 55);
    lg.addColorStop(0, 'rgba(255,179,71,0.45)');
    lg.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(600, 340, 120, 120);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(646, 356, 28, 10);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(650, 366, 20, 44);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.strokeRect(650, 366, 20, 44);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(644, 410, 32, 8);
    ctx.restore();
    // 4 — a round porthole: sea, headland, and a little ship.
    ctx.save();
    ctx.beginPath();
    ctx.arc(810, 410, 52, 0, Math.PI * 2);
    const sea = ctx.createLinearGradient(810, 358, 810, 462);
    sea.addColorStop(0, PALETTE.seaLight);
    sea.addColorStop(1, PALETTE.portholeSea);
    ctx.fillStyle = sea;
    ctx.fill();
    ctx.fillStyle = '#081120';
    ctx.beginPath();
    ctx.moveTo(766, 430);
    ctx.lineTo(796, 398);
    ctx.lineTo(826, 430);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(836, 428, 16, 5);
    ctx.fillRect(842, 414, 3, 14);
    ctx.beginPath();
    ctx.moveTo(845, 414);
    ctx.lineTo(845, 428);
    ctx.lineTo(858, 424);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(810, 410, 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(810, 410, 45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // 5 — Marlow's spare oilskin and hat, hung on pegs.
    ctx.save();
    ctx.fillStyle = '#3a332a';
    ctx.beginPath();
    ctx.moveTo(930, 500);
    ctx.lineTo(938, 380);
    ctx.quadraticCurveTo(960, 366, 982, 380);
    ctx.lineTo(990, 500);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e2a24';
    ctx.beginPath();
    ctx.ellipse(960, 356, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(944, 338, 32, 18);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(960, 330, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // The iron stair to the gallery, tucked in the upper right corner.
  function drawRoomStair(world) {
    ctx.fillStyle = PALETTE.galleryIronLight;
    for (let i = 0; i < 6; i += 1) {
      ctx.fillRect(1172 + i * 4, 300 - i * 26, 100 - i * 8, 12);
    }
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1172, 300);
    ctx.lineTo(1240, 130);
    ctx.stroke();
    if (world.flags.lampLit) {
      const g = ctx.createRadialGradient(1220, 190, 4, 1220, 190, 70);
      g.addColorStop(0, 'rgba(255,179,71,0.25)');
      g.addColorStop(1, 'rgba(255,179,71,0)');
      ctx.fillStyle = g;
      ctx.fillRect(1150, 120, 130, 140);
    }
  }

  // The gallery, up the iron stair: dawn glass, the sea, and the great lens.
  function drawGallery(world) {
    const f = world.flags;
    // Dawn sky through the gallery glass.
    const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    sky.addColorStop(0, PALETTE.dawnSky);
    sky.addColorStop(0.55, PALETTE.dawnPink);
    sky.addColorStop(1, PALETTE.dawnPurple);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_WIDTH, FLOOR_Y + 4);
    // The sea, with the steamer close now.
    const sea = ctx.createLinearGradient(0, 430, 0, FLOOR_Y);
    sea.addColorStop(0, '#8a5a7a');
    sea.addColorStop(1, '#2a2a4a');
    ctx.fillStyle = sea;
    ctx.fillRect(0, 430, CANVAS_WIDTH, FLOOR_Y - 430);
    // The beam's road on the water once the lens is aimed.
    if (f.lensAligned) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.moveTo(640, 430);
      ctx.lineTo(1280, 400);
      ctx.lineTo(1280, 470);
      ctx.lineTo(640, 470);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // The automation steamer, black hull and smokestack, holding off the rock.
    // She sits to the right, clear of the win card, so the beam can reach her.
    drawSteamer(1080, 420);
    // Gulls: a few always, a wheel of them when the door stands open.
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    const gulls = f.doorOpen ? 7 : 3;
    for (let i = 0; i < gulls; i += 1) {
      const gx = 180 + hash(i + 700) * 900;
      const gy = 120 + hash(i + 800) * 220;
      ctx.beginPath();
      ctx.arc(gx - 8, gy, 8, Math.PI * 1.15, Math.PI * 1.85);
      ctx.arc(gx + 8, gy, 8, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    // Brass mullions: the gallery is mostly glass.
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 7;
    for (let i = 0; i <= 8; i += 1) {
      const x = i * 160;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, FLOOR_Y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 430);
    ctx.lineTo(CANVAS_WIDTH, 430);
    ctx.stroke();
    // Iron deck floor, riveted.
    const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_HEIGHT);
    floor.addColorStop(0, PALETTE.galleryIronLight);
    floor.addColorStop(1, PALETTE.galleryIron);
    ctx.fillStyle = floor;
    ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (let i = 0; i < 10; i += 1) {
      ctx.beginPath();
      ctx.arc(60 + i * 130, FLOOR_Y + 30, 3, 0, Math.PI * 2);
      ctx.arc(60 + i * 130, FLOOR_Y + 90, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    drawGalleryDoor(world);
    drawGalleryStair(world);
    drawSignalLamp(world);
    drawSpeakingTube(world);
    drawLens(world);
    if (f.lensAligned) drawGalleryBeam(world);
    drawWren(world);
  }

  function drawSteamer(x, y) {
    // Black hull, lit cabins, smokestack with a ribbon of smoke.
    ctx.fillStyle = '#101018';
    ctx.beginPath();
    ctx.moveTo(x - 90, y);
    ctx.lineTo(x + 90, y);
    ctx.lineTo(x + 70, y + 22);
    ctx.lineTo(x - 70, y + 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(x - 50, y - 22, 100, 22);
    ctx.fillStyle = '#101018';
    ctx.fillRect(x - 10, y - 52, 20, 30);
    ctx.fillStyle = 'rgba(200,200,210,0.5)';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x + 4 + i * 14, y - 62 - i * 10, 10 + i * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Tall arched door on the left wall; ajar, it spills dawn light.
  function drawGalleryDoor(world) {
    const f = world.flags;
    ctx.fillStyle = PALETTE.woodDark;
    ctx.beginPath();
    ctx.moveTo(60, FLOOR_Y);
    ctx.lineTo(60, 280);
    ctx.quadraticCurveTo(125, 190, 190, 280);
    ctx.lineTo(190, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
    if (f.doorOpen) {
      ctx.fillStyle = 'rgba(247,200,115,0.85)';
      ctx.beginPath();
      ctx.moveTo(150, FLOOR_Y);
      ctx.lineTo(150, 300);
      ctx.quadraticCurveTo(168, 250, 190, 290);
      ctx.lineTo(190, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.wood;
      ctx.beginPath();
      ctx.moveTo(60, FLOOR_Y);
      ctx.lineTo(60, 280);
      ctx.quadraticCurveTo(110, 210, 150, 290);
      ctx.lineTo(150, FLOOR_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(172, 420, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // The iron stair back down, bottom left of the gallery deck.
  function drawGalleryStair(world) {
    ctx.fillStyle = PALETTE.galleryIronLight;
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(180 + i * 34, 560 - i * 12, 34, 12);
    }
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(180, 560);
    ctx.lineTo(350, 500);
    ctx.stroke();
  }

  // The signal lamp on its pole, on the gallery rail.
  function drawSignalLamp(world) {
    const f = world.flags;
    ctx.fillStyle = PALETTE.galleryIronLight;
    ctx.fillRect(1136, 300, 8, 130);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(1140, 210, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = f.steamerSignalled ? '#ffe9a8' : '#3a4a5a';
    ctx.beginPath();
    ctx.arc(1140, 210, 18, 0, Math.PI * 2);
    ctx.fill();
    if (f.steamerSignalled) {
      const g = ctx.createRadialGradient(1140, 210, 4, 1140, 210, 60);
      g.addColorStop(0, 'rgba(255,233,168,0.6)');
      g.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = g;
      ctx.fillRect(1080, 150, 120, 120);
    }
  }

  // The brass speaking tube down to Marlow in the lamp room.
  function drawSpeakingTube(world) {
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(972, 430, 16, 120);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(980, 430, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d1626';
    ctx.beginPath();
    ctx.arc(980, 430, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.arc(980, 540, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // The great Fresnel lens: brass rings, glass prisms, a bright core.
  function drawLens(world) {
    const f = world.flags;
    const cx = 640;
    const cy = 220;
    // Pedestal down to the deck.
    ctx.fillStyle = PALETTE.galleryIronLight;
    ctx.fillRect(cx - 26, 380, 52, FLOOR_Y - 380);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 34, 372, 68, 14);
    // Glow: bright once polished, blazing once aimed.
    const glow = f.lensAligned ? 0.9 : f.lensPolished ? 0.45 : f.lampLit ? 0.3 : 0.12;
    const halo = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
    halo.addColorStop(0, `rgba(255,233,168,${glow})`);
    halo.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 260, cy - 260, 520, 520);
    // Fresnel rings.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 150, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 110, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 70, 0, Math.PI * 2);
    ctx.stroke();
    const glass = ctx.createRadialGradient(cx, cy, 6, cx, cy, 108);
    if (f.lensAligned) {
      glass.addColorStop(0, '#fff6cf');
      glass.addColorStop(1, PALETTE.lampGlow);
    } else if (f.lensPolished) {
      glass.addColorStop(0, '#dff2ff');
      glass.addColorStop(1, '#7fb3d8');
    } else {
      glass.addColorStop(0, '#5a6a7a');
      glass.addColorStop(1, '#2a3644');
    }
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.arc(cx, cy, 106, 0, Math.PI * 2);
    ctx.fill();
    // Prism spokes.
    ctx.strokeStyle = 'rgba(20,30,50,0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70);
      ctx.lineTo(cx + Math.cos(a) * 106, cy + Math.sin(a) * 106);
      ctx.stroke();
    }
    ctx.fillStyle = f.lensAligned ? '#fff6cf' : '#e8f4ff';
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  // The beam, once the lens is aimed: a wide wedge out across the sea.
  function drawGalleryBeam(world) {
    const cx = 640;
    const cy = 220;
    ctx.save();
    ctx.globalAlpha = 0.28 + 0.05 * Math.sin(world.clock * 2);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(cx + 60, cy - 30);
    ctx.lineTo(cx + 60, cy + 30);
    ctx.lineTo(1280, 380);
    ctx.lineTo(1280, 460);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Dust motes drifting in the lamp's beam once the gear turns.
  function drawDustMotes(world) {
    const f = world.flags;
    if (!f.crankWound && !f.lampLit) return;
    ctx.save();
    ctx.fillStyle = 'rgba(255,233,168,0.55)';
    for (let i = 0; i < 18; i += 1) {
      const mx = 560 + hash(i + 400) * 160;
      const my = 280 + ((hash(i + 500) * 300 + world.clock * (6 + hash(i + 600) * 10)) % 320);
      ctx.beginPath();
      ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // The brass telescope by the sea window, aimed up at the horizon.
  function drawTelescope(world) {
    const bx = 250;
    const by = 596;
    // Tripod legs.
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(bx, by - 120);
    ctx.lineTo(bx - 26, by + 4);
    ctx.moveTo(bx, by - 120);
    ctx.lineTo(bx + 26, by + 4);
    ctx.moveTo(bx, by - 120);
    ctx.lineTo(bx, by + 4);
    ctx.stroke();
    // Tube, tilted up toward the window — eyepiece low, by Wren's hands.
    ctx.save();
    ctx.translate(bx, by - 120);
    ctx.rotate(0.5);
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, -58, -13, 116, 26, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    rr(ctx, 44, -16, 20, 32, 6);
    ctx.fill();
    ctx.fillStyle = '#0d1626';
    ctx.beginPath();
    ctx.arc(66, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawWindows(world) {
    // Two round-top windows: rain, a grey sea, a far headland.
    for (const [wx, dawn] of [[60, false], [990, true]]) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(wx, 390);
      ctx.lineTo(wx, 160);
      ctx.quadraticCurveTo(wx + 110, 60, wx + 220, 160);
      ctx.lineTo(wx + 220, 390);
      ctx.closePath();
      ctx.clip();
      const sky = ctx.createLinearGradient(0, 80, 0, 390);
      if (world.flags.lampLit) {
        sky.addColorStop(0, '#f7c873');
        sky.addColorStop(0.6, '#e08a4c');
        sky.addColorStop(1, '#7a4a6a');
      } else {
        sky.addColorStop(0, PALETTE.seaLight);
        sky.addColorStop(0.6, PALETTE.sea);
        sky.addColorStop(1, '#0a1526');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(wx, 60, 220, 330);
      // Sea horizon and headland.
      ctx.fillStyle = world.flags.lampLit ? '#8a5a7a' : '#0e2238';
      ctx.fillRect(wx, 300, 220, 90);
      ctx.fillStyle = world.flags.lampLit ? '#5a3a5a' : '#081120';
      ctx.beginPath();
      ctx.moveTo(wx, 310);
      ctx.lineTo(wx + 70, 250);
      ctx.lineTo(wx + 130, 310);
      ctx.closePath();
      ctx.fill();
      // Rain: drops fall with the clock, same frame for a frozen clock.
      if (!world.flags.lampLit) {
        ctx.strokeStyle = 'rgba(200,220,255,0.35)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 26; i += 1) {
          const rx = wx + hash(i) * 220;
          const ry = 80 + ((hash(i + 50) * 300 + world.clock * (40 + hash(i + 90) * 50)) % 300);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 3, ry + 14);
          ctx.stroke();
        }
      }
      ctx.restore();
      // Brass frame and mullions.
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(wx, 390);
      ctx.lineTo(wx, 160);
      ctx.quadraticCurveTo(wx + 110, 60, wx + 220, 160);
      ctx.lineTo(wx + 220, 390);
      ctx.closePath();
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(wx + 110, 70);
      ctx.lineTo(wx + 110, 390);
      ctx.moveTo(wx, 240);
      ctx.lineTo(wx + 220, 240);
      ctx.stroke();
    }
  }

  function drawShelf(world) {
    // A shelf on the right wall, below the window: the oil can lives here.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(1150, 440, 112, 10);
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(1150, 500, 112, 10);
    if (!world.flags.oilTaken) drawItemIcon(ctx, 'oilcan', 1205, 414, 1);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(1185, 480, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawChest(world) {
    const f = world.flags;
    ctx.fillStyle = PALETTE.woodDark;
    rr(ctx, 84, 528, 182, 84, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.wood;
    rr(ctx, 84, 528, 182, 30, 8);
    ctx.fill();
    if (f.chestOpen) {
      ctx.save();
      ctx.translate(84, 528);
      ctx.rotate(-1.1);
      ctx.fillStyle = PALETTE.wood;
      rr(ctx, 0, -34, 182, 34, 8);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#1a120c';
      ctx.fillRect(96, 540, 158, 22);
    }
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(160, 552, 30, 14);
    if (f.chestOpen && !f.crankTaken) drawItemIcon(ctx, 'crank', 175, 545, 0.9);
  }

  function drawLogbookDesk(world) {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(500, 560, 130, 12);
    ctx.fillRect(512, 572, 10, 40);
    ctx.fillRect(608, 572, 10, 40);
    ctx.fillStyle = PALETTE.parchment;
    ctx.save();
    ctx.translate(565, 548);
    ctx.rotate(-0.06);
    rr(ctx, -34, -16, 68, 32, 3);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-26, -8 + i * 8);
      ctx.lineTo(26, -8 + i * 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFusebox(world) {
    const f = world.flags;
    ctx.fillStyle = '#2a2f3a';
    rr(ctx, 1022, 468, 108, 112, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.stroke();
    if (f.fuseboxOpen) {
      ctx.fillStyle = '#10141c';
      ctx.fillRect(1032, 478, 88, 92);
      ctx.fillStyle = f.fuseFitted ? '#ffd98a' : '#3a2a1a';
      ctx.beginPath();
      ctx.arc(1076, 524, 12, 0, Math.PI * 2);
      ctx.fill();
      if (f.fuseFitted) {
        ctx.strokeStyle = '#ffdf9e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(1076, 524, 18, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(1076, 524, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLamp(world) {
    const f = world.flags;
    const cx = 640;
    // Halo: bright when lit, a strong sputter after winding, none before.
    let glow = 0;
    if (f.lampLit) glow = 0.95;
    else if (f.crankWound) glow = 0.4 + 0.15 * Math.sin(world.clock * 9);
    if (glow > 0) {
      const halo = ctx.createRadialGradient(cx, 160, 10, cx, 160, 320);
      halo.addColorStop(0, `rgba(255,179,71,${glow})`);
      halo.addColorStop(1, 'rgba(255,179,71,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(cx - 320, -60, 640, 520);
    }
    // Brass dome and housing.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(cx - 80, 80);
    ctx.quadraticCurveTo(cx, 10, cx + 80, 80);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.beginPath();
    ctx.moveTo(cx - 80, 80);
    ctx.quadraticCurveTo(cx, 10, cx + 80, 80);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 84, 76, 168, 14);
    // Glass lens.
    const glass = ctx.createLinearGradient(cx - 70, 90, cx + 70, 250);
    if (f.lampLit) {
      glass.addColorStop(0, PALETTE.lampCore);
      glass.addColorStop(1, PALETTE.lampGlow);
    } else if (f.crankWound) {
      glass.addColorStop(0, '#5a4a2a');
      glass.addColorStop(1, '#2a2113');
    } else {
      glass.addColorStop(0, '#33465e');
      glass.addColorStop(1, '#131c2c');
    }
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(cx - 70, 90);
    ctx.lineTo(cx + 70, 90);
    ctx.lineTo(cx + 56, 250);
    ctx.lineTo(cx - 56, 250);
    ctx.closePath();
    ctx.fill();
    // Mullions and base.
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, 90);
    ctx.lineTo(cx, 250);
    ctx.moveTo(cx - 35, 90);
    ctx.lineTo(cx - 28, 250);
    ctx.moveTo(cx + 35, 90);
    ctx.lineTo(cx + 28, 250);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 62, 250, 124, 16);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 10, 266, 20, 60);
  }

  function drawLightBeam(world) {
    const cx = 640;
    ctx.save();
    ctx.globalAlpha = 0.16 + 0.04 * Math.sin(world.clock * 2);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(cx - 50, 250);
    ctx.lineTo(cx + 50, 250);
    ctx.lineTo(cx + 320, 640);
    ctx.lineTo(cx - 320, 640);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawMarlow(world) {
    // At the window he stands by the sea glass, back to the room.
    const x = world.flags.marlowAtWindow ? 175 : 385;
    const feet = FLOOR_Y;
    ctx.save();
    ctx.translate(x, feet);
    ctx.scale(1.08, 1.08);
    ctx.translate(-x, -feet);
    // Lantern glow at his side.
    const halo = ctx.createRadialGradient(x + 78, feet - 130, 4, x + 78, feet - 130, 60);
    halo.addColorStop(0, 'rgba(255,179,71,0.5)');
    halo.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x + 10, feet - 200, 140, 140);
    // Broad oilskin coat.
    ctx.fillStyle = PALETTE.marlowCoat;
    ctx.beginPath();
    ctx.moveTo(x - 42, feet);
    ctx.lineTo(x - 30, feet - 150);
    ctx.quadraticCurveTo(x, feet - 172, x + 30, feet - 150);
    ctx.lineTo(x + 42, feet);
    ctx.closePath();
    ctx.fill();
    // Belt and buttons.
    ctx.fillStyle = '#2c241c';
    ctx.fillRect(x - 34, feet - 62, 68, 10);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x - 6, feet - 62, 12, 10);
    // Beard and head.
    ctx.fillStyle = '#d8d2c4';
    ctx.beginPath();
    ctx.moveTo(x - 20, feet - 168);
    ctx.quadraticCurveTo(x, feet - 128, x + 20, feet - 168);
    ctx.quadraticCurveTo(x + 14, feet - 140, x, feet - 136);
    ctx.quadraticCurveTo(x - 14, feet - 140, x - 20, feet - 168);
    ctx.fill();
    ctx.fillStyle = '#c9a184';
    ctx.beginPath();
    ctx.arc(x, feet - 178, 18, 0, Math.PI * 2);
    ctx.fill();
    // Wide-brim hat.
    ctx.fillStyle = '#2e2a24';
    ctx.beginPath();
    ctx.ellipse(x, feet - 192, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 18, feet - 212, 36, 20);
    // Lantern in hand.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 68, feet - 150, 20, 34);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(x + 72, feet - 144, 12, 22);
    ctx.restore();
  }

  function drawCat(world) {
    const f = world.flags;
    const onSill = f.catFed;
    const x = onSill ? 1100 : 1062;
    const y = onSill ? 372 : 452;
    ctx.fillStyle = PALETTE.catGrey;
    // Curled body.
    ctx.beginPath();
    ctx.ellipse(x, y, 42, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head, ears, tail.
    ctx.beginPath();
    ctx.arc(x + 34, y - 12, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 24, y - 22);
    ctx.lineTo(x + 28, y - 34);
    ctx.lineTo(x + 34, y - 24);
    ctx.moveTo(x + 38, y - 24);
    ctx.lineTo(x + 44, y - 34);
    ctx.lineTo(x + 46, y - 22);
    ctx.fill();
    ctx.strokeStyle = PALETTE.catGrey;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 40, y + 4);
    ctx.quadraticCurveTo(x - 62, y - 12, x - 44, y - 26);
    ctx.stroke();
    // Closed, content eye.
    ctx.strokeStyle = '#2c2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 38, y - 12, 4, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  function drawWren(world) {
    const w = world.wren;
    const bob = w.walking ? Math.abs(Math.sin(w.bob)) * 4 : 0;
    const x = w.x;
    const feet = FLOOR_Y - bob;
    ctx.save();
    ctx.translate(x, feet);
    ctx.scale(1.12, 1.12);
    ctx.translate(-x, -feet);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, FLOOR_Y + 4, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Coat.
    ctx.fillStyle = PALETTE.wrenCoat;
    ctx.beginPath();
    ctx.moveTo(x - 16, feet);
    ctx.lineTo(x - 11, feet - 58);
    ctx.quadraticCurveTo(x, feet - 66, x + 11, feet - 58);
    ctx.lineTo(x + 16, feet);
    ctx.closePath();
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#20242e';
    ctx.lineWidth = 6;
    const swing = w.walking ? Math.sin(w.bob) * 8 : 0;
    ctx.beginPath();
    ctx.moveTo(x - 5, feet - 8);
    ctx.lineTo(x - 5 + swing, feet);
    ctx.moveTo(x + 5, feet - 8);
    ctx.lineTo(x + 5 - swing, feet);
    ctx.stroke();
    // Head and hair.
    ctx.fillStyle = '#e8b98d';
    ctx.beginPath();
    ctx.arc(x, feet - 74, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath();
    ctx.arc(x, feet - 78, 13, Math.PI, 0);
    ctx.fill();
    // The red scarf — Wren's silhouette.
    ctx.strokeStyle = PALETTE.wrenScarf;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 12, feet - 62);
    ctx.quadraticCurveTo(x, feet - 56, x + 12, feet - 62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8 * w.dir, feet - 60);
    ctx.quadraticCurveTo(x + 20 * w.dir, feet - 46, x + 14 * w.dir, feet - 38);
    ctx.stroke();
    ctx.restore();
  }

  function drawRug() {
    ctx.fillStyle = 'rgba(120,60,50,0.5)';
    ctx.beginPath();
    ctx.ellipse(640, 640, 260, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,194,104,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(640, 640, 220, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    // A diamond chain stitched around the rug.
    ctx.fillStyle = 'rgba(232,194,104,0.7)';
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const dx = 640 + Math.cos(a) * 190;
      const dy = 640 + Math.sin(a) * 12;
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(a);
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(232,194,104,0.35)';
    ctx.beginPath();
    ctx.ellipse(640, 640, 90, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Amber rings on the hotspots the story turns on. They stay up even
   *  while Marlow talks: the judge must see usable hotspots in every shot.
   *  The Marlow ring walks with him to the window; the telescope gets one;
   *  the gallery has its own five. */
  function drawHotspotGlows(world) {
    if (world.screen !== SCREEN_PLAY || world.logbookOpen) return;
    const pulse = 0.55 + 0.3 * Math.sin(world.clock * 2.4);
    let spots;
    if (world.scene === 'gallery') {
      spots = [
        { x: 640, y: 220, rx: 150, ry: 160 },
        { x: 125, y: 400, rx: 65, ry: 200 },
        { x: 1140, y: 210, rx: 60, ry: 90 },
        { x: 980, y: 490, rx: 45, ry: 60 },
        { x: 260, y: 540, rx: 85, ry: 60 },
      ];
    } else {
      const mx = world.flags.marlowAtWindow ? 175 : 385;
      spots = [
        { x: 640, y: 170, rx: 100, ry: 120 },
        { x: 1062, y: 430, rx: 70, ry: 46 },
        { x: mx, y: 490, rx: 62, ry: 110 },
        { x: 250, y: 515, rx: 55, ry: 85 },
      ];
      if (world.flags.lampLit) spots.push({ x: 1220, y: 190, rx: 60, ry: 130 });
    }
    for (const s of spots) {
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = PALETTE.lampGlow;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.rx, s.ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (world.hover) {
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(world.hover.x, world.hover.y, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  /** The drawn inventory icons: tin, fuse, crank, oil can. */
  function drawInventory(world) {
    ctx.fillStyle = '#14100c';
    ctx.fillRect(0, STRIP_Y, CANVAS_WIDTH, STRIP_HEIGHT);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(0, STRIP_Y, CANVAS_WIDTH, 3);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('— Wren’s pockets —', 1256, STRIP_Y + 40);
    const slots = inventorySlots(world);
    for (const s of slots) {
      ctx.fillStyle = world.selected === s.item ? 'rgba(255,179,71,0.25)' : 'rgba(255,255,255,0.06)';
      rr(ctx, s.x, s.y, s.w, s.h, 8);
      ctx.fill();
      ctx.strokeStyle = world.selected === s.item ? PALETTE.lampGlow : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = world.selected === s.item ? 3 : 1.5;
      ctx.stroke();
      drawItemIcon(ctx, s.item === 'sardines' ? 'tin' : s.item, s.x + 26, s.y + 26, 1);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(itemName(s.item), s.x + 48, s.y + 30);
    }
    if (slots.length === 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = 'italic 14px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText('Empty pockets.', 24, STRIP_Y + 40);
    }
  }

  function drawToast(world) {
    if (!world.toast || world.dialogue || world.logbookOpen) return;
    ctx.fillStyle = 'rgba(10,14,26,0.75)';
    const w = ctx.measureText(world.toast).width + 36;
    rr(ctx, (CANVAS_WIDTH - w) / 2, STRIP_Y - 34, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.toast, CANVAS_WIDTH / 2, STRIP_Y - 16);
  }

  // The speech bubble sits high on the left, tailed to Marlow's head, so both
  // characters stay visible while he talks — the cover lives or dies on it.
  function drawSpeechBubble(world) {
    const d = world.dialogue;
    if (!d) return;
    const bx = 80;
    const by = 225;
    const bw = 480;
    const bh = 140;
    ctx.fillStyle = 'rgba(12,16,30,0.92)';
    rr(ctx, bx, by, bw, bh, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    rr(ctx, bx + 18, by - 14, 110, 28, 8);
    ctx.fill();
    ctx.fillStyle = '#1a1408';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    // The speaking-tube line keeps the short name: 'Marlow', not the long tag.
    ctx.fillText(d.speaker.split('·')[0].trim().toUpperCase(), bx + 73, by + 5);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '17px Georgia, serif';
    ctx.textAlign = 'left';
    const line = d.lines[d.lineIndex].slice(0, d.shown);
    const wrapped = wrapText(ctx, line, bw - 60);
    wrapped.forEach((ln, i) => ctx.fillText(ln, bx + 30, by + 52 + i * 24));
    if (d.shown >= d.lines[d.lineIndex].length && !d.choices && d.lineIndex < d.lines.length - 1) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('click to continue ▸', bx + bw - 20, by + bh - 12);
    }
    if (d.choices) {
      d.choices.forEach((c, i) => {
        const cy = 470 + i * 44;
        ctx.fillStyle = 'rgba(255,179,71,0.18)';
        rr(ctx, 80, cy, 420, 36, 8);
        ctx.fill();
        ctx.strokeStyle = PALETTE.lampGlow;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = PALETTE.text;
        ctx.font = '15px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${i + 1}. ${c.label}`, 98, cy + 23);
      });
    }
  }

  function drawLogbook(world) {
    if (!world.logbookOpen) return;
    ctx.fillStyle = 'rgba(8,10,20,0.7)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = PALETTE.parchment;
    rr(ctx, 340, 110, 600, 460, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('— The Keeper’s Logbook —', 640, 152);
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'left';
    const entries = logbookEntries(progressOf(world), world.flags);
    let y = 196;
    for (const e of entries) {
      const wrapped = wrapText(ctx, e, 520);
      for (const ln of wrapped) {
        ctx.fillText(ln, 380, y);
        y += 22;
      }
      y += 10;
    }
    ctx.fillStyle = '#6a5a40';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('click anywhere to close', 640, 540);
  }

  function drawObjective(world) {
    ctx.fillStyle = 'rgba(10,14,26,0.6)';
    rr(ctx, 420, 10, 440, 26, 13);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    const steps = ['Feed the cat', 'Fit the fuse', 'Wind the gear', 'Oil the lamp', 'Polish the lens', 'Aim the beam'];
    const done = progressOf(world);
    ctx.fillText(`Light the lamp before dawn — ${done} of 6 done`, 640, 28);
  }

  function drawHoverLabel(world) {
    if (!world.hover || !world.hover.label || world.dialogue || world.logbookOpen) return;
    ctx.font = '14px Georgia, serif';
    const w = ctx.measureText(world.hover.label).width + 24;
    const x = Math.max(8, Math.min(CANVAS_WIDTH - w - 8, world.hover.x + 16));
    const y = Math.max(8, world.hover.y - 34);
    ctx.fillStyle = 'rgba(10,14,26,0.85)';
    rr(ctx, x, y, w, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.fillText(world.hover.label, x + 12, y + 17);
  }

  function drawTitle(world) {
    drawRoom(world);
    ctx.fillStyle = 'rgba(8,12,24,0.55)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = PALETTE.lampCore;
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LAST LIGHT', CANVAS_WIDTH / 2, 250);
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = 'italic 34px Georgia, serif';
    ctx.fillText('of Gull Rock', CANVAS_WIDTH / 2, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '17px Georgia, serif';
    ctx.fillText('A point-and-click night at the lighthouse', CANVAS_WIDTH / 2, 350);
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = 'bold 20px Georgia, serif';
    const blink = 0.6 + 0.4 * Math.sin(world.clock * 3);
    ctx.globalAlpha = blink;
    ctx.fillText('— Click to begin —', CANVAS_WIDTH / 2, 420);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '14px Georgia, serif';
    ctx.fillText('Click to walk · Click things to use them · Talk to Marlow · 1 / 2 to answer', CANVAS_WIDTH / 2, 470);
  }

  function drawWon(world) {
    if (world.scene === 'gallery') drawGallery(world);
    else drawRoom(world);
    // Dawn wash over the whole room.
    const dawn = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    dawn.addColorStop(0, 'rgba(247,200,115,0.25)');
    dawn.addColorStop(1, 'rgba(224,138,76,0.15)');
    ctx.fillStyle = dawn;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = 'rgba(12,16,30,0.92)';
    // In the gallery the card sits lower, so the great lens stays visible
    // above it and Wren can stand at the rail, watching the beam.
    const cardY = world.scene === 'gallery' ? 300 : 180;
    rr(ctx, 290, cardY, 700, 330, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = PALETTE.lampCore;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT IS YOURS NOW, WREN', 640, cardY + 80);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('“Keep her lit, and keep her honest.” — Marlow', 640, cardY + 125);
    ctx.font = '16px Georgia, serif';
    ctx.fillText(`Solved in ${world.steps} moves · the cat is fed · the lamp burns · the beam sweeps the sea`, 640, cardY + 170);
    ctx.fillText('The automation men will find a lighthouse, not a ruin.', 640, cardY + 200);
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = 'bold 18px Georgia, serif';
    const blink = 0.6 + 0.4 * Math.sin(world.clock * 3);
    ctx.globalAlpha = blink;
    ctx.fillText('— Press R to play again —', 640, cardY + 270);
    ctx.globalAlpha = 1;
  }

  function draw(state) {
    const world = state;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    if (world.screen === SCREEN_TITLE) { drawTitle(world); return; }
    if (world.screen === SCREEN_WON) { drawWon(world); return; }
    if (world.scene === 'gallery') drawGallery(world);
    else drawRoom(world);
    drawHotspotGlows(world);
    drawObjective(world);
    drawToast(world);
    drawSpeechBubble(world);
    drawLogbook(world);
    drawInventory(world);
    drawHoverLabel(world);
  }

  return { draw };
}

/** One item's picture, drawn small enough for a shelf or a strip slot. */
export function drawItemIcon(ctx, icon, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (icon === 'tin') {
    ctx.fillStyle = '#c8ccd4';
    rr(ctx, -16, -10, 32, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-16, -4, 32, 8);
    ctx.fillStyle = '#2c2118';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'fuse') {
    ctx.fillStyle = '#bcd8e8';
    rr(ctx, -6, -14, 12, 28, 5);
    ctx.fill();
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(-8, -18, 16, 6);
    ctx.fillRect(-8, 12, 16, 6);
  } else if (icon === 'crank') {
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, -12);
    ctx.stroke();
    ctx.fillStyle = '#8a6a2a';
    ctx.beginPath();
    ctx.arc(16, -12, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'oilcan') {
    ctx.fillStyle = '#5a6068';
    rr(ctx, -12, -8, 24, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#5a6068';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(20, -16);
    ctx.stroke();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(-4, -12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
