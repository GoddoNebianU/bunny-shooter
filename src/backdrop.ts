import Phaser from "phaser";
import { createNoise2D } from "simplex-noise";
import { COLORS, GAME_HEIGHT, GAME_WIDTH, GROUND_TOP } from "./constants";
import { mulberry32 } from "./textures";

export interface BackdropOptions {
  width?: number;
  groundY?: number;
  seed?: number;
  parallax?: boolean;
  clouds?: boolean;
  sunX?: number;
  sunY?: number;
}

interface Ridge {
  color: number;
  base: number;
  amp: number;
  freq: number;
  offset: number;
}

export function paintBackdrop(scene: Phaser.Scene, opts: BackdropOptions = {}): void {
  const width = opts.width ?? GAME_WIDTH;
  const groundY = opts.groundY ?? GROUND_TOP;
  const seed = opts.seed ?? 7;
  const parallax = opts.parallax ?? false;
  const rand = mulberry32(seed * 9311 + 17);
  const noise = createNoise2D(mulberry32(seed * 4253 + 3));

  // Sky
  scene.add
    .image(0, 0, "sky")
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(-100)
    .setDisplaySize(GAME_WIDTH, GAME_HEIGHT);

  // Sun with a soft radial glow
  const sun = scene.add
    .image(opts.sunX ?? 1090, opts.sunY ?? 128, "sun")
    .setScrollFactor(0.015)
    .setDepth(-99);
  scene.tweens.add({
    targets: sun,
    scale: 1.04,
    duration: 2600,
    yoyo: true,
    repeat: -1,
    ease: "Sine.inOut",
  });

  // Clouds
  if (opts.clouds !== false) {
    const clouds = Math.max(4, Math.round(width / 260));
    for (let i = 0; i < clouds; i++) {
      const cloud = scene.add
        .image(-80 + rand() * (width + 160), 55 + rand() * 180, "cloud")
        .setScale(0.55 + rand() * 0.75)
        .setAlpha(0.72 + rand() * 0.22)
        .setScrollFactor(parallax ? 0.1 : 0)
        .setDepth(-96);
      scene.tweens.add({
        targets: cloud,
        x: cloud.x + 18 + rand() * 30,
        duration: 6000 + rand() * 5000,
        yoyo: true,
        repeat: -1,
        ease: "Sine.inOut",
        delay: rand() * 2000,
      });
    }
  }

  // Distant hills, generated from simplex noise so each level differs.
  const visualWidth = width + 1600;
  const ridges: Ridge[] = [
    { color: 0xbfe6a0, base: groundY - 18, amp: 52, freq: 0.0026, offset: 0 },
    { color: COLORS.hillBack, base: groundY - 2, amp: 66, freq: 0.0038, offset: 140 },
    { color: COLORS.hillFront, base: groundY + 20, amp: 42, freq: 0.0055, offset: 410 },
  ];
  ridges.forEach((ridge, layer) => {
    const g = scene.add
      .graphics()
      .setScrollFactor(parallax ? 0.25 + layer * 0.06 : 0)
      .setDepth(-93 + layer * 2);
    g.fillStyle(ridge.color, 1);
    g.beginPath();
    g.moveTo(-120, GAME_HEIGHT + 40);
    for (let x = -120; x <= visualWidth; x += 26) {
      const n1 = noise((x + ridge.offset) * ridge.freq, layer * 12.3);
      const n2 = noise((x + ridge.offset) * ridge.freq * 2.7, 55 + layer);
      const y = ridge.base - n1 * ridge.amp - n2 * ridge.amp * 0.3;
      g.lineTo(x, y);
    }
    g.lineTo(visualWidth, GAME_HEIGHT + 40);
    g.closePath();
    g.fillPath();
  });

  // Meadow floor
  const ground = scene.add.graphics().setDepth(3);
  const bottom = GAME_HEIGHT + 120;
  ground.fillStyle(COLORS.dirt, 1);
  ground.fillRect(-600, groundY, width + 1200, bottom - groundY);
  ground.fillStyle(COLORS.dirtDark, 0.34);
  ground.fillRect(-600, groundY + 52, width + 1200, bottom - groundY - 52);
  ground.fillStyle(0x6d4527, 0.22);
  ground.fillRect(-600, groundY + 96, width + 1200, bottom - groundY - 96);

  ground.fillStyle(0x7a512e, 0.35);
  for (let i = 0; i < 120; i++) {
    const x = -500 + rand() * (width + 1000);
    const y = groundY + 30 + rand() * 70;
    ground.fillEllipse(x, y, 3 + rand() * 7, 2 + rand() * 4);
  }
  ground.fillStyle(0x5c3b21, 0.5);
  for (let i = 0; i < 70; i++) {
    const x = -500 + rand() * (width + 1000);
    const y = groundY + 34 + rand() * 60;
    ground.fillCircle(x, y, 1 + rand() * 2);
  }

  // Grass lip with a gently irregular top edge.
  ground.fillStyle(COLORS.grass, 1);
  ground.beginPath();
  ground.moveTo(-600, groundY + 16);
  for (let x = -600; x <= width + 600; x += 18) {
    const y = groundY - 2 - noise(x * 0.02, 3.5) * 3.5;
    ground.lineTo(x, y);
  }
  ground.lineTo(width + 600, groundY + 30);
  ground.lineTo(-600, groundY + 30);
  ground.closePath();
  ground.fillPath();

  ground.fillStyle(COLORS.grassDark, 1);
  ground.fillRect(-600, groundY + 24, width + 1200, 8);

  // Grass tufts, flowers and pebbles.
  const tuftCount = Math.round(width / 16);
  for (let i = 0; i < tuftCount; i++) {
    const x = -400 + rand() * (width + 800);
    const y = groundY + 2;
    const h = 4 + rand() * 7;
    ground.lineStyle(1.6, 0x4f9c33, 0.9);
    ground.beginPath();
    ground.moveTo(x, y);
    ground.lineTo(x - 2, y - h);
    ground.moveTo(x, y);
    ground.lineTo(x + 1, y - h - 2);
    ground.moveTo(x, y);
    ground.lineTo(x + 3.5, y - h + 1);
    ground.strokePath();
  }
  const flowerColors = [0xfff3d6, 0xffd1e0, 0xffe07a, 0xd7c8ff];
  for (let i = 0; i < Math.round(width / 90); i++) {
    const x = 120 + rand() * (width - 240);
    const y = groundY - 2 - rand() * 5;
    const color = flowerColors[Math.floor(rand() * flowerColors.length)] ?? 0xffffff;
    ground.lineStyle(1.4, 0x4f9c33, 1);
    ground.beginPath();
    ground.moveTo(x, y);
    ground.lineTo(x, y - 10);
    ground.strokePath();
    ground.fillStyle(color, 1);
    for (let p = 0; p < 4; p++) {
      const a = (p / 4) * Math.PI * 2;
      ground.fillCircle(x + Math.cos(a) * 2.6, y - 12 + Math.sin(a) * 2.6, 2.1);
    }
    ground.fillStyle(0xf6b23c, 1);
    ground.fillCircle(x, y - 12, 1.6);
  }
  for (let i = 0; i < Math.round(width / 150); i++) {
    const x = 80 + rand() * (width - 160);
    const y = groundY - 4;
    ground.fillStyle(0xbfc7ce, 0.9);
    ground.fillEllipse(x, y, 8 + rand() * 8, 4 + rand() * 3);
  }

  // A couple of leafy bushes on the meadow.
  for (let i = 0; i < Math.round(width / 420); i++) {
    const x = 220 + rand() * (width - 440);
    const g = scene.add.graphics().setDepth(4);
    g.fillStyle(0x2f6f33, 0.35);
    g.fillEllipse(x, groundY + 1, 86, 14);
    g.fillStyle(0x3f8a3c, 1);
    for (let p = 0; p < 5; p++) {
      g.fillCircle(x + (p - 2) * 12, groundY - 10 - Math.abs(p - 2) * 2.5, 14 - Math.abs(p - 2) * 2.6);
    }
    g.fillStyle(0x5aae4d, 1);
    for (let p = 0; p < 4; p++) {
      g.fillCircle(x + (p - 1.5) * 12, groundY - 19, 8);
    }
    g.fillStyle(0x8bd36f, 0.7);
    for (let p = 0; p < 3; p++) {
      g.fillCircle(x + (p - 1) * 12, groundY - 25, 4.5);
    }
  }
}
