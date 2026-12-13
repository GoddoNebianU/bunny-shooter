export type Material = "wood" | "stone" | "ice" | "tnt";

export interface BlockSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  mat: Material;
  fixed?: boolean;
}

export interface BunnySpec {
  x: number;
  y: number;
}

export interface CarrotSpec {
  x: number;
  y?: number;
}

export interface LevelSpec {
  id: number;
  name: string;
  hint: string;
  width: number;
  arrows: number;
  /** arrows that must remain for 3 and 2 stars */
  star3: number;
  star2: number;
  blocks: BlockSpec[];
  bunnies: BunnySpec[];
  carrots: CarrotSpec[];
}

interface Layer {
  w: number;
  h: number;
  mat: Material;
}

const G = 664;

function column(x: number, layers: Layer[]): { blocks: BlockSpec[]; top: number } {
  let top = G;
  const blocks: BlockSpec[] = [];
  for (const l of layers) {
    blocks.push({ x, y: top - l.h / 2, w: l.w, h: l.h, mat: l.mat });
    top -= l.h;
  }
  return { blocks, top };
}

function blockOn(x: number, surfaceY: number, w: number, h: number, mat: Material): BlockSpec {
  return { x, y: surfaceY - h / 2, w, h, mat };
}

function bunOn(x: number, surfaceY: number): BunnySpec {
  return { x, y: surfaceY - 27 };
}

/** Stone ledge on two legs, reaching down to the meadow. */
function perch(x: number, surfaceY: number, w = 160): BlockSpec[] {
  const thickness = 22;
  const legW = 14;
  const legTop = surfaceY + thickness;
  const legH = G - legTop;
  return [
    { x, y: surfaceY + thickness / 2, w, h: thickness, mat: "stone", fixed: true },
    { x: x - w / 2 + 22, y: legTop + legH / 2, w: legW, h: legH, mat: "stone", fixed: true },
    { x: x + w / 2 - 22, y: legTop + legH / 2, w: legW, h: legH, mat: "stone", fixed: true },
  ];
}

const carrotsAround = (...xs: number[]): CarrotSpec[] => xs.map((x) => ({ x }));

// ---------------------------------------------------------------------------
// Level 1 — ground level intro.
// ---------------------------------------------------------------------------
const l1Crate = blockOn(1000, G, 150, 58, "wood");
const l1Crate2 = blockOn(1190, G, 90, 30, "wood");

// ---------------------------------------------------------------------------
// Level 2 — ice wall, stone perch.
// ---------------------------------------------------------------------------
const l2IceLow = blockOn(930, G, 38, 104, "ice");
const l2IceHigh = blockOn(930, G - 104, 38, 96, "ice");
const l2Perch = perch(1250, 468, 170);

// ---------------------------------------------------------------------------
// Level 3 — TNT crate standing on the plank.
// ---------------------------------------------------------------------------
const l3CrateA = blockOn(965, G, 62, 62, "wood");
const l3Tnt = blockOn(1080, 580, 50, 50, "tnt");
const l3CrateB = blockOn(1195, G, 62, 62, "wood");
const l3Plank: BlockSpec = { x: 1080, y: 591, w: 280, h: 22, mat: "wood" };

// ---------------------------------------------------------------------------
// Level 4 — twin towers with a ground bunny between them.
// ---------------------------------------------------------------------------
const l4A = column(820, [
  { w: 156, h: 34, mat: "wood" },
  { w: 146, h: 34, mat: "wood" },
  { w: 134, h: 34, mat: "wood" },
]);
const l4B = column(1090, [
  { w: 140, h: 30, mat: "stone" },
  { w: 140, h: 34, mat: "wood" },
  { w: 130, h: 34, mat: "wood" },
]);
const l4Crate = blockOn(640, G, 84, 58, "wood");

// ---------------------------------------------------------------------------
// Level 5 — two high ledges, one ground bunny, one icy perch.
// ---------------------------------------------------------------------------
const l5PerchA = perch(760, 420, 170);
const l5PerchB = perch(1040, 320, 150);
const l5Crate = blockOn(600, G, 90, 62, "wood");

// ---------------------------------------------------------------------------
// Level 6 — TNT chain below a stone gallery.
// ---------------------------------------------------------------------------
const l6Tnt1 = blockOn(860, G, 52, 52, "tnt");
const l6Tnt2 = blockOn(1000, G, 52, 52, "tnt");
const l6Tnt3 = blockOn(1140, G, 52, 52, "tnt");
const l6Gallery = perch(1000, 430, 260);

// ---------------------------------------------------------------------------
// Level 7 — tall tower, crate, ice.
// ---------------------------------------------------------------------------
const l7Tower = column(1080, [
  { w: 186, h: 34, mat: "wood" },
  { w: 168, h: 34, mat: "stone" },
  { w: 154, h: 34, mat: "wood" },
  { w: 142, h: 34, mat: "stone" },
  { w: 128, h: 34, mat: "wood" },
]);
const l7Crate = blockOn(860, G, 86, 62, "wood");
const l7Ice = blockOn(1240, G, 60, 60, "ice");

// ---------------------------------------------------------------------------
// Level 8 — frozen fort with TNT on the roof.
// ---------------------------------------------------------------------------
const l8WallL = blockOn(980, G, 46, 130, "ice");
const l8WallR = blockOn(1220, G, 46, 130, "ice");
const l8Roof = blockOn(1100, G - 130, 300, 24, "ice");
const l8Tnt = blockOn(1100, G - 154, 50, 50, "tnt");
const l8Crate = blockOn(760, G, 80, 60, "wood");

// ---------------------------------------------------------------------------
// Level 9 — stone bunker, TNT roof, perch across the valley.
// ---------------------------------------------------------------------------
const l9WallL = blockOn(980, G, 38, 136, "stone");
const l9WallR = blockOn(1120, G, 38, 136, "stone");
const l9Roof = blockOn(1050, G - 136, 210, 26, "stone");
const l9Tnt = blockOn(1050, G - 162, 48, 48, "tnt");
const l9Perch = perch(1240, 420, 170);
const l9Stone = blockOn(880, G, 64, 64, "stone");

// ---------------------------------------------------------------------------
// Level 10 — the carrot keep: perch, crate, tower, ice gate, TNT court.
// ---------------------------------------------------------------------------
const l10Perch = perch(500, 400, 150);
const l10Crate = blockOn(640, G, 70, 70, "wood");
const l10Tower = column(760, [
  { w: 170, h: 34, mat: "wood" },
  { w: 154, h: 34, mat: "wood" },
  { w: 140, h: 34, mat: "stone" },
  { w: 128, h: 34, mat: "wood" },
]);
const l10GateL = blockOn(870, G, 48, 120, "ice");
const l10GateR = blockOn(950, G, 48, 120, "ice");
const l10GateTop = blockOn(910, G - 120, 140, 26, "ice");
const l10TntA = blockOn(1050, G, 50, 50, "tnt");
const l10TntB = blockOn(1150, G, 50, 50, "tnt");

export const LEVELS: LevelSpec[] = [
  {
    id: 1,
    name: "Wake-Up Call",
    hint: "Drag back from the bow, then let go.",
    width: 1760,
    arrows: 4,
    star3: 2,
    star2: 1,
    blocks: [l1Crate, l1Crate2],
    bunnies: [bunOn(790, G), bunOn(930, G), bunOn(1000, G - 58)],
    carrots: carrotsAround(660, 860, 1110, 1300),
  },
  {
    id: 2,
    name: "Glass Garden",
    hint: "Ice shatters in a single hit.",
    width: 1820,
    arrows: 5,
    star3: 2,
    star2: 1,
    blocks: [l2IceLow, l2IceHigh, ...l2Perch],
    bunnies: [bunOn(1030, G), bunOn(1110, G), bunOn(1250, 468)],
    carrots: carrotsAround(700, 860, 1360, 1500),
  },
  {
    id: 3,
    name: "Boom Juice",
    hint: "Red crates go boom. Keep your ears on.",
    width: 1860,
    arrows: 4,
    star3: 2,
    star2: 1,
    blocks: [l3CrateA, l3Tnt, l3CrateB, l3Plank],
    bunnies: [bunOn(900, G), bunOn(980, G - 84), bunOn(1180, G - 84)],
    carrots: carrotsAround(720, 860, 1060, 1280),
  },
  {
    id: 4,
    name: "Twin Towers",
    hint: "Hit low and let gravity do the work.",
    width: 1600,
    arrows: 5,
    star3: 2,
    star2: 1,
    blocks: [...l4A.blocks, ...l4B.blocks, l4Crate],
    bunnies: [
      bunOn(785, l4A.top),
      bunOn(1055, l4B.top),
      bunOn(640, G - 58),
      bunOn(954, G),
    ],
    carrots: carrotsAround(540, 730, 990, 1220),
  },
  {
    id: 5,
    name: "High Hopes",
    hint: "Aim high — the farthest ledge is a moon shot.",
    width: 1500,
    arrows: 5,
    star3: 2,
    star2: 1,
    blocks: [...l5PerchA, ...l5PerchB, l5Crate],
    bunnies: [bunOn(720, 420), bunOn(800, 420), bunOn(1040, 320), bunOn(600, G - 62)],
    carrots: carrotsAround(540, 660, 880, 1120, 1250),
  },
  {
    id: 6,
    name: "Chain Reaction",
    hint: "Three red crates. One very big bang.",
    width: 1500,
    arrows: 5,
    star3: 2,
    star2: 1,
    blocks: [l6Tnt1, l6Tnt2, l6Tnt3, ...l6Gallery],
    bunnies: [
      bunOn(780, G),
      bunOn(930, G),
      bunOn(1240, G),
      bunOn(940, 430),
      bunOn(1060, 430),
    ],
    carrots: carrotsAround(620, 700, 1180, 1300),
  },
  {
    id: 7,
    name: "Tower of Fluff",
    hint: "That tower is wobbly. Be rude to the base.",
    width: 1600,
    arrows: 5,
    star3: 2,
    star2: 1,
    blocks: [...l7Tower.blocks, l7Crate, l7Ice],
    bunnies: [
      bunOn(1045, l7Tower.top),
      bunOn(860, G - 62),
      bunOn(1240, G - 60),
      bunOn(740, G),
    ],
    carrots: carrotsAround(600, 700, 960, 1300),
  },
  {
    id: 8,
    name: "Frozen Fort",
    hint: "The cellar is cold. Send in the TNT.",
    width: 1500,
    arrows: 4,
    star3: 2,
    star2: 1,
    blocks: [l8WallL, l8WallR, l8Roof, l8Tnt, l8Crate],
    bunnies: [
      bunOn(1040, G),
      bunOn(1160, G),
      bunOn(1040, 510),
      bunOn(1160, 510),
      bunOn(760, G - 60),
    ],
    carrots: carrotsAround(620, 700, 1300, 1360),
  },
  {
    id: 9,
    name: "The Bunker",
    hint: "Stone takes a beating. TNT takes a hint.",
    width: 1500,
    arrows: 6,
    star3: 2,
    star2: 1,
    blocks: [l9WallL, l9WallR, l9Roof, l9Tnt, ...l9Perch, l9Stone],
    bunnies: [
      bunOn(1050, G),
      bunOn(880, G - 64),
      bunOn(1240, 420),
      bunOn(700, G),
      bunOn(1250, G),
    ],
    carrots: carrotsAround(600, 800, 940, 1180),
  },
  {
    id: 10,
    name: "Carrot Keep",
    hint: "Everything you learned. One last castle.",
    width: 1600,
    arrows: 6,
    star3: 2,
    star2: 1,
    blocks: [
      ...l10Perch,
      l10Crate,
      ...l10Tower.blocks,
      l10GateL,
      l10GateR,
      l10GateTop,
      l10TntA,
      l10TntB,
    ],
    bunnies: [
      bunOn(500, 400),
      bunOn(640, G - 70),
      bunOn(735, l10Tower.top),
      bunOn(880, G - 146),
      bunOn(940, G - 146),
      bunOn(1230, G),
    ],
    carrots: carrotsAround(590, 720, 820, 1080, 1200),
  },
];
