export type Material = "wood" | "stone" | "ice" | "tnt" | "metal";
export type ThemeId = "meadow" | "desert" | "beach" | "frost";
export type ProjectileType = "arrow" | "bomb" | "bouncy";

export interface Quiver {
  arrow: number;
  bomb: number;
  bouncy: number;
}

export interface BlockSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  mat: Material;
  fixed?: boolean;
  /** Radians, screen coordinates. Used by angled metal deflector plates. */
  angle?: number;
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
  theme: ThemeId;
  width: number;
  quiver: Quiver;
  /** shots that must remain for 3 and 2 stars */
  star3: number;
  star2: number;
  blocks: BlockSpec[];
  bunnies: BunnySpec[];
  carrots: CarrotSpec[];
}

export const THEME_IDS: readonly ThemeId[] = ["meadow", "desert", "beach", "frost"];

const G = 664;

function slab(
  x: number,
  y: number,
  w: number,
  h: number,
  mat: Material,
  opts: Pick<BlockSpec, "fixed" | "angle"> = {},
): BlockSpec {
  return { x, y, w, h, mat, ...opts };
}

/** Block sitting on the meadow floor; `surfaceY` is the floor beneath it. */
function onGround(
  x: number,
  w: number,
  h: number,
  mat: Material,
  opts: Pick<BlockSpec, "fixed" | "angle"> = {},
): BlockSpec {
  return slab(x, G - h / 2, w, h, mat, opts);
}

/** Block resting on a surface whose top is at `surfaceY`. */
function atop(
  surfaceY: number,
  x: number,
  w: number,
  h: number,
  mat: Material,
  opts: Pick<BlockSpec, "fixed" | "angle"> = {},
): BlockSpec {
  return slab(x, surfaceY - h / 2, w, h, mat, opts);
}

function wall(x: number, topY: number, thickness: number, mat: Material = "stone"): BlockSpec {
  const h = G - topY;
  return slab(x, topY + h / 2, thickness, h, mat, { fixed: true });
}

/** Static ledge with legs reaching down to the floor. `topY` is its surface. */
function perch(x: number, topY: number, w = 160, mat: Material = "stone"): BlockSpec[] {
  const thickness = 24;
  const legW = 18;
  const legTop = topY + thickness;
  const legH = G - legTop;
  const footX = x - w / 2 + 22;
  const footX2 = x + w / 2 - 22;
  return [
    slab(x, topY + thickness / 2, w, thickness, mat, { fixed: true }),
    slab(footX, legTop + legH / 2, legW, legH, mat, { fixed: true }),
    slab(footX2, legTop + legH / 2, legW, legH, mat, { fixed: true }),
    slab(footX, G - 7, 34, 14, mat, { fixed: true }),
    slab(footX2, G - 7, 34, 14, mat, { fixed: true }),
  ];
}

function plate(x: number, y: number, w: number, h: number, angle = 0): BlockSpec {
  return slab(x, y, w, h, "metal", { fixed: true, angle });
}

function bunOn(x: number, surfaceY: number): BunnySpec {
  return { x, y: surfaceY - 27 };
}

const carrotsAround = (...xs: number[]): CarrotSpec[] => xs.map((x) => ({ x }));

function level(
  id: number,
  theme: ThemeId,
  width: number,
  quiver: Quiver,
  star3: number,
  star2: number,
  blocks: BlockSpec[],
  bunnies: BunnySpec[],
  carrots: CarrotSpec[],
): LevelSpec {
  return { id, theme, width, quiver, star3, star2, blocks, bunnies, carrots };
}

// ---------------------------------------------------------------------------
// Chapter 1 — Meadow. Direct shots, then iron, bombs and bouncing bolts.
// ---------------------------------------------------------------------------

const meadow1 = level(
  1,
  "meadow",
  1450,
  { arrow: 4, bomb: 0, bouncy: 0 },
  1,
  0,
  [onGround(880, 120, 56, "wood"), onGround(1120, 70, 36, "wood")],
  [bunOn(720, G), bunOn(880, G - 56), bunOn(1040, G)],
  carrotsAround(640, 980, 1220),
);

const meadow2 = level(
  2,
  "meadow",
  1450,
  { arrow: 4, bomb: 0, bouncy: 0 },
  1,
  0,
  [
    onGround(700, 34, 130, "ice"),
    onGround(950, 150, 34, "wood"),
    atop(G - 34, 950, 140, 34, "wood"),
    atop(G - 68, 950, 130, 34, "wood"),
    onGround(1120, 90, 52, "wood"),
  ],
  [bunOn(760, G), bunOn(950, G - 102), bunOn(1120, G - 52)],
  carrotsAround(640, 860, 1050, 1250),
);

const meadow3 = level(
  3,
  "meadow",
  1420,
  { arrow: 4, bomb: 0, bouncy: 0 },
  1,
  0,
  [plate(880, 556, 210, 16, -0.62), ...perch(1110, 430, 150)],
  [bunOn(700, G), bunOn(1110, 430), bunOn(950, G)],
  carrotsAround(650, 1020, 1240),
);

const meadow4 = level(
  4,
  "meadow",
  1420,
  { arrow: 2, bomb: 1, bouncy: 0 },
  1,
  0,
  [
    onGround(820, 50, 50, "tnt"),
    onGround(940, 50, 50, "tnt"),
    onGround(1060, 50, 50, "tnt"),
  ],
  [bunOn(820, G - 50), bunOn(940, G - 50), bunOn(1120, G)],
  carrotsAround(650, 760, 1180, 1320),
);

const meadow5 = level(
  5,
  "meadow",
  1450,
  { arrow: 2, bomb: 0, bouncy: 2 },
  1,
  0,
  [wall(880, 520, 30), plate(1150, 500, 18, 260, 0)],
  [bunOn(650, G), bunOn(950, G), bunOn(1060, G)],
  carrotsAround(620, 1020, 1240),
);

const meadow6 = level(
  6,
  "meadow",
  1500,
  { arrow: 2, bomb: 1, bouncy: 1 },
  1,
  0,
  [
    onGround(800, 140, 32, "wood"),
    atop(G - 32, 800, 130, 32, "wood"),
    atop(G - 64, 800, 120, 32, "wood"),
    onGround(940, 50, 50, "tnt"),
    onGround(1040, 50, 50, "tnt"),
    wall(1110, 520, 30),
    plate(1000, 430, 200, 16, -0.55),
  ],
  [bunOn(800, G - 96), bunOn(650, G), bunOn(990, G), bunOn(1160, G)],
  carrotsAround(620, 880, 1080, 1260),
);

// ---------------------------------------------------------------------------
// Chapter 2 — Desert. Long banks, blast pits and sandstone forts.
// ---------------------------------------------------------------------------

const desert7 = level(
  7,
  "desert",
  1450,
  { arrow: 4, bomb: 0, bouncy: 0 },
  2,
  1,
  [plate(950, 570, 190, 16, -0.55), ...perch(820, 470, 150), ...perch(1080, 370, 130)],
  [bunOn(650, G), bunOn(820, 470), bunOn(1080, 370)],
  carrotsAround(620, 760, 1180, 1320),
);

const desert8 = level(
  8,
  "desert",
  1480,
  { arrow: 2, bomb: 2, bouncy: 0 },
  2,
  1,
  [
    wall(780, 470, 34),
    wall(1020, 470, 34),
    onGround(860, 50, 50, "tnt"),
    onGround(940, 50, 50, "tnt"),
    ...perch(1130, 430, 150),
  ],
  [bunOn(650, G), bunOn(860, G - 50), bunOn(940, G - 50), bunOn(1130, 430)],
  carrotsAround(620, 900, 1120, 1260),
);

const desert9 = level(
  9,
  "desert",
  1500,
  { arrow: 3, bomb: 1, bouncy: 0 },
  2,
  1,
  [
    plate(800, 540, 200, 16, -0.58),
    plate(1080, 430, 190, 16, 0.52),
    wall(900, 520, 28),
    ...perch(1140, 380, 140),
  ],
  [bunOn(650, G), bunOn(950, G), bunOn(1010, G), bunOn(1140, 380)],
  carrotsAround(620, 820, 1100, 1260),
);

const desert10 = level(
  10,
  "desert",
  1480,
  { arrow: 2, bomb: 1, bouncy: 1 },
  2,
  1,
  [
    ...perch(820, 500, 240),
    onGround(820, 50, 50, "tnt"),
    onGround(1000, 34, 140, "ice"),
    onGround(1140, 90, 52, "wood"),
  ],
  [bunOn(650, G), bunOn(820, 500), bunOn(1050, G), bunOn(1140, G - 52)],
  carrotsAround(610, 760, 960, 1110, 1260),
);

const desert11 = level(
  11,
  "desert",
  1480,
  { arrow: 4, bomb: 0, bouncy: 1 },
  2,
  1,
  [
    plate(760, 430, 240, 16, -0.5),
    plate(980, 480, 220, 16, -0.55),
    onGround(860, 70, 70, "stone"),
    ...perch(1120, 360, 140),
  ],
  [bunOn(650, G), bunOn(860, G - 70), bunOn(970, G), bunOn(1120, 360)],
  carrotsAround(620, 800, 1030, 1240),
);

const desert12 = level(
  12,
  "desert",
  1520,
  { arrow: 3, bomb: 2, bouncy: 1 },
  3,
  1,
  [
    wall(820, 520, 30),
    wall(980, 520, 30),
    slab(900, 508, 220, 26, "stone", { fixed: true }),
    atop(495, 900, 50, 50, "tnt"),
    plate(1080, 470, 200, 16, -0.55),
    ...perch(1160, 400, 140),
  ],
  [
    bunOn(650, G),
    bunOn(750, G),
    bunOn(900, G),
    bunOn(1160, 400),
    bunOn(1060, G),
  ],
  carrotsAround(610, 700, 1040, 1110, 1260),
);

// ---------------------------------------------------------------------------
// Chapter 3 — Beach. Driftwood forts and buoy-bounce banks.
// ---------------------------------------------------------------------------

const beach13 = level(
  13,
  "beach",
  1450,
  { arrow: 4, bomb: 0, bouncy: 0 },
  1,
  0,
  [
    onGround(780, 130, 60, "wood"),
    onGround(950, 80, 80, "wood"),
    onGround(1080, 60, 60, "ice"),
    plate(1180, 520, 18, 180, 0),
  ],
  [bunOn(700, G), bunOn(950, G - 80), bunOn(1140, G)],
  carrotsAround(640, 870, 1160, 1300),
);

const beach14 = level(
  14,
  "beach",
  1480,
  { arrow: 3, bomb: 0, bouncy: 1 },
  2,
  1,
  [
    onGround(700, 34, 130, "ice"),
    ...perch(900, 480, 240, "wood"),
    atop(480, 900, 120, 32, "wood"),
    atop(448, 900, 110, 32, "wood"),
    onGround(1120, 80, 50, "wood"),
  ],
  [bunOn(760, G), bunOn(900, 416), bunOn(1040, G), bunOn(1120, G - 50)],
  carrotsAround(630, 820, 1000, 1240),
);

const beach15 = level(
  15,
  "beach",
  1480,
  { arrow: 2, bomb: 2, bouncy: 0 },
  2,
  1,
  [
    onGround(720, 60, 60, "wood"),
    onGround(820, 50, 50, "tnt"),
    onGround(940, 50, 50, "tnt"),
    onGround(1060, 50, 50, "tnt"),
    onGround(1140, 60, 60, "wood"),
    plate(900, 420, 200, 16, -0.5),
  ],
  [bunOn(650, G), bunOn(820, G - 50), bunOn(940, G - 50), bunOn(1140, G - 60)],
  carrotsAround(610, 1000, 1180, 1320),
);

const beach16 = level(
  16,
  "beach",
  1450,
  { arrow: 3, bomb: 0, bouncy: 1 },
  2,
  1,
  [
    plate(740, 570, 180, 16, -0.6),
    plate(1050, 440, 190, 16, 0.55),
    ...perch(850, 500, 140),
    ...perch(1100, 390, 140),
  ],
  [bunOn(650, G), bunOn(850, 500), bunOn(990, G), bunOn(1100, 390)],
  carrotsAround(620, 760, 960, 1220),
);

const beach17 = level(
  17,
  "beach",
  1480,
  { arrow: 2, bomb: 1, bouncy: 1 },
  2,
  1,
  [
    onGround(770, 40, 140, "wood"),
    onGround(930, 40, 140, "wood"),
    slab(850, 512, 200, 24, "wood", { fixed: true }),
    atop(500, 850, 50, 50, "tnt"),
    onGround(1040, 34, 120, "ice"),
  ],
  [bunOn(650, G), bunOn(850, G), bunOn(1100, G), bunOn(1160, G)],
  carrotsAround(610, 760, 1000, 1270),
);

const beach18 = level(
  18,
  "beach",
  1500,
  { arrow: 3, bomb: 2, bouncy: 1 },
  3,
  1,
  [
    onGround(840, 40, 160, "ice"),
    onGround(960, 40, 160, "ice"),
    slab(900, 492, 200, 24, "stone", { fixed: true }),
    atop(480, 900, 50, 50, "tnt"),
    plate(1060, 500, 200, 16, -0.55),
    ...perch(1160, 420, 150),
    onGround(740, 80, 50, "wood"),
  ],
  [
    bunOn(650, G),
    bunOn(900, G),
    bunOn(1020, G),
    bunOn(1160, 420),
    bunOn(740, G - 50),
  ],
  carrotsAround(610, 800, 980, 1110, 1270),
);

// ---------------------------------------------------------------------------
// Chapter 4 — Frost. Ice vaults and long-bank mirror halls.
// ---------------------------------------------------------------------------

const frost19 = level(
  19,
  "frost",
  1480,
  { arrow: 4, bomb: 0, bouncy: 0 },
  1,
  0,
  [
    onGround(740, 80, 50, "wood"),
    onGround(860, 40, 160, "ice"),
    onGround(1000, 50, 100, "ice"),
    ...perch(1140, 440, 140),
  ],
  [bunOn(740, G - 50), bunOn(920, G), bunOn(1060, G), bunOn(1140, 440)],
  carrotsAround(620, 800, 1080, 1270),
);

const frost20 = level(
  20,
  "frost",
  1480,
  { arrow: 3, bomb: 0, bouncy: 1 },
  2,
  1,
  [
    plate(850, 600, 180, 16, -0.5),
    ...perch(760, 520, 140),
    ...perch(960, 420, 140),
    ...perch(1140, 320, 130),
  ],
  [bunOn(650, G), bunOn(760, 520), bunOn(960, 420), bunOn(1140, 320)],
  carrotsAround(610, 880, 1060, 1250),
);

const frost21 = level(
  21,
  "frost",
  1500,
  { arrow: 2, bomb: 2, bouncy: 0 },
  2,
  0,
  [
    wall(820, 500, 30),
    wall(980, 500, 30),
    slab(900, 488, 240, 24, "ice", { fixed: true }),
    atop(476, 900, 50, 50, "tnt"),
    ...perch(1090, 420, 150),
    onGround(1160, 60, 60, "ice"),
  ],
  [bunOn(700, G), bunOn(900, G), bunOn(1090, 420), bunOn(1160, G - 60)],
  carrotsAround(620, 780, 1040, 1210, 1320),
);

const frost22 = level(
  22,
  "frost",
  1480,
  { arrow: 3, bomb: 0, bouncy: 1 },
  2,
  1,
  [
    plate(760, 480, 210, 16, -0.55),
    plate(1040, 430, 190, 16, 0.55),
    ...perch(860, 500, 150),
    ...perch(1120, 380, 150),
    onGround(980, 50, 110, "ice"),
  ],
  [bunOn(700, G), bunOn(860, 500), bunOn(980, G), bunOn(1120, 380)],
  carrotsAround(620, 800, 1020, 1260),
);

const frost23 = level(
  23,
  "frost",
  1520,
  { arrow: 3, bomb: 2, bouncy: 1 },
  3,
  1,
  [
    onGround(840, 40, 150, "ice"),
    onGround(960, 40, 150, "ice"),
    slab(900, 502, 260, 24, "stone", { fixed: true }),
    atop(490, 900, 50, 50, "tnt"),
    plate(1060, 500, 220, 16, -0.55),
    ...perch(1160, 400, 140),
    onGround(740, 90, 52, "wood"),
  ],
  [
    bunOn(650, G),
    bunOn(900, G),
    bunOn(740, G - 52),
    bunOn(1160, 400),
    bunOn(1040, G),
  ],
  carrotsAround(610, 800, 1000, 1120, 1280),
);

const frost24 = level(
  24,
  "frost",
  1550,
  { arrow: 3, bomb: 2, bouncy: 2 },
  3,
  1,
  [
    ...perch(760, 470, 150),
    onGround(880, 80, 50, "wood"),
    plate(1000, 410, 200, 16, -0.6),
    onGround(1000, 50, 50, "tnt"),
    onGround(1080, 50, 50, "tnt"),
    wall(1120, 480, 30),
  ],
  [
    bunOn(640, G),
    bunOn(760, 470),
    bunOn(880, G - 50),
    bunOn(1000, G - 50),
    bunOn(1080, G - 50),
    bunOn(1170, G),
  ],
  carrotsAround(610, 820, 950, 1030, 1130, 1300),
);

export const LEVELS: LevelSpec[] = [
  meadow1,
  meadow2,
  meadow3,
  meadow4,
  meadow5,
  meadow6,
  desert7,
  desert8,
  desert9,
  desert10,
  desert11,
  desert12,
  beach13,
  beach14,
  beach15,
  beach16,
  beach17,
  beach18,
  frost19,
  frost20,
  frost21,
  frost22,
  frost23,
  frost24,
];

export const LEVEL_COUNT = LEVELS.length;
export const TOTAL_STARS = LEVEL_COUNT * 3;

export function chapterLevels(theme: ThemeId): LevelSpec[] {
  return LEVELS.filter((level) => level.theme === theme);
}
