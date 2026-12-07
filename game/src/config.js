// The Last Light of Gull Rock — one lamp room, one night.
// config.js: the fixed numbers of the game — canvas size, palette, hotspot
// geometry, item definitions. Nothing here changes while the game runs.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const FLOOR_Y = 600;
export const WALK_MIN_X = 70;
export const WALK_MAX_X = 1210;
export const WALK_SPEED = 290;
export const STRIP_Y = 652;
export const STRIP_HEIGHT = 68;

// Night palette: deep indigo room, warm amber lamp, brass, sea-green.
export const PALETTE = {
  wallTop: '#1b2a4a',
  wallBottom: '#101a30',
  floorTop: '#3a2c22',
  floorBottom: '#241a13',
  panel: '#22345c',
  brass: '#c9973f',
  brassDark: '#8a6a2a',
  brassLight: '#e8c268',
  lampGlow: '#ffb347',
  lampCore: '#ffe9a8',
  sea: '#16324a',
  seaLight: '#2a5a7a',
  glass: '#0d1626',
  wood: '#5a3d28',
  woodDark: '#3c2718',
  parchment: '#e8d9b0',
  ink: '#2c2118',
  wrenCoat: '#3f6d8e',
  wrenScarf: '#c0392b',
  marlowCoat: '#4a4238',
  catGrey: '#8d99ae',
  text: '#f2ead8',
  muted: '#b9c0d4',
  rope: '#a08050',
  ropeDark: '#6e5636',
  chartSea: '#7fa3b8',
  portholeSea: '#1d4a66',
  dawnSky: '#f7c873',
  dawnPink: '#e08a4c',
  dawnPurple: '#7a4a6a',
  galleryIron: '#2e3440',
  galleryIronLight: '#4a5568',
  lensGlass: '#bfe3ff',
};

/** Every thing in the room the player can click. `stand` is where Wren walks to. */
export const HOTSPOTS = [
  { id: 'lamp', label: 'the great lamp', x: 560, y: 40, w: 160, h: 240, stand: 640 },
  { id: 'marlow', label: 'Marlow, the old keeper', x: 330, y: 380, w: 110, h: 220, stand: 470 },
  { id: 'cat', label: 'the lamp-room cat', x: 990, y: 400, w: 120, h: 70, stand: 1010 },
  { id: 'fusebox', label: 'the fuse box', x: 1020, y: 470, w: 110, h: 110, stand: 1010 },
  { id: 'chest', label: 'the tool chest', x: 80, y: 520, w: 190, h: 95, stand: 210 },
  { id: 'logbook', label: "the keeper's logbook", x: 500, y: 500, w: 130, h: 80, stand: 565 },
  { id: 'shelf', label: 'the oil shelf', x: 1150, y: 400, w: 110, h: 110, stand: 1200 },
  { id: 'window', label: 'the sea window', x: 60, y: 90, w: 220, h: 300, stand: 170 },
  { id: 'telescope', label: 'the brass telescope', x: 200, y: 430, w: 100, h: 170, stand: 250 },
  // The iron stair to the gallery: only a way up once the lamp burns.
  { id: 'stair', label: 'the iron stair to the gallery', x: 1160, y: 60, w: 120, h: 260, stand: 1200 },
];

/** What the gallery holds: the great lens, the door, the signal lamp, the
 *  speaking tube down to Marlow, and the stair back to the lamp room. */
export const GALLERY_HOTSPOTS = [
  { id: 'lens', label: 'the great Fresnel lens', x: 500, y: 60, w: 280, h: 320, stand: 640 },
  { id: 'gallerydoor', label: 'the gallery door', x: 60, y: 200, w: 130, h: 400, stand: 150 },
  { id: 'signal', label: 'the signal lamp', x: 1080, y: 120, w: 120, h: 180, stand: 1130 },
  { id: 'tube', label: 'the speaking tube to Marlow', x: 940, y: 430, w: 90, h: 120, stand: 980 },
  { id: 'stairdown', label: 'the stair back down', x: 180, y: 480, w: 160, h: 120, stand: 260 },
];

/** The four things the player can carry. `icon` picks the drawn symbol. */
export const ITEMS = {
  sardines: { id: 'sardines', name: 'Tin of sardines', icon: 'tin' },
  fuse: { id: 'fuse', name: 'Spare fuse', icon: 'fuse' },
  crank: { id: 'crank', name: 'Crank handle', icon: 'crank' },
  oilcan: { id: 'oilcan', name: 'Oil can', icon: 'oilcan' },
};

/** Hotspot verbs: what the cursor promises when the player hovers. */
export const VERBS = {
  look: 'Look at',
  take: 'Take',
  talk: 'Talk to',
  use: 'Use',
  open: 'Open',
  read: 'Read',
};
