import Phaser from "phaser";
import { createNoise2D } from "simplex-noise";
import { GAME_HEIGHT, GAME_WIDTH, GROUND_TOP } from "./constants";
import type { ThemeSpec } from "./themes";
import { THEMES } from "./themes";
import { mulberry32 } from "./textures";

export interface BackdropOptions {
  theme: ThemeSpec;
  width?: number;
  groundY?: number;
  seed?: number;
  parallax?: boolean;
  clouds?: boolean;
  celestial?: boolean;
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

export function paintBackdrop(scene: Phaser.Scene, opts: BackdropOptions): void {
  const theme = opts.theme ?? THEMES.meadow;
  const width = opts.width ?? GAME_WIDTH;
  const groundY = opts.groundY ?? GROUND_TOP;
  const seed = opts.seed ?? 7;
  const parallax = opts.parallax ?? false;
  const rand = mulberry32(seed * 9311 + 17);
  const noise = createNoise2D(mulberry32(seed * 4253 + 3));

  // Sky
  scene.add
    .image(0, 0, `sky-${theme.id}`)
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(-100)
    .setDisplaySize(GAME_WIDTH, GAME_HEIGHT);

  // Moon / sinking sun
  if (opts.celestial !== false) {
    const celestial = scene.add
      .image(opts.sunX ?? theme.celestialX, opts.sunY ?? theme.celestialY, "sun")
      .setScrollFactor(0.015)
      .setDepth(-99)
      .setTint(theme.celestialTint)
      .setScale(theme.celestialScale);
    scene.tweens.add({
      targets: celestial,
      scale: theme.celestialScale * 1.035,
      duration: 3200,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
  }

  // Paper-cut clouds
  if (opts.clouds !== false) {
    const clouds = Math.max(4, Math.round(width / 300));
    for (let i = 0; i < clouds; i++) {
      const cloud = scene.add
        .image(-80 + rand() * (width + 160), 45 + rand() * 220, "cloud")
        .setScale(0.6 + rand() * 0.9)
        .setAlpha(theme.cloudAlpha + rand() * 0.14)
        .setTint(theme.cloudTint)
        .setScrollFactor(parallax ? 0.08 : 0)
        .setDepth(-96);
      scene.tweens.add({
        targets: cloud,
        x: cloud.x + 22 + rand() * 34,
        duration: 7000 + rand() * 6000,
        yoyo: true,
        repeat: -1,
        ease: "Sine.inOut",
        delay: rand() * 2400,
      });
    }
  }

  // Background silhouettes per environment
  drawBackSilhouettes(scene, theme, width, groundY, rand, parallax);

  // Distant ridges from simplex noise, flattened into paper-cut layers.
  const visualWidth = width + 1600;
  const ridges: Ridge[] = [
    { color: theme.hills[0], base: groundY - 16, amp: 58, freq: 0.0024, offset: 0 },
    { color: theme.hills[1], base: groundY + 4, amp: 70, freq: 0.0036, offset: 140 },
    { color: theme.hills[2], base: groundY + 30, amp: 44, freq: 0.0054, offset: 410 },
  ];
  ridges.forEach((ridge, layer) => {
    const g = scene.add
      .graphics()
      .setScrollFactor(parallax ? 0.22 + layer * 0.06 : 0)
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

  // Ground
  const ground = scene.add.graphics().setDepth(3);
  const bottom = GAME_HEIGHT + 120;
  ground.fillStyle(theme.dirt, 1);
  ground.fillRect(-600, groundY, width + 1200, bottom - groundY);
  ground.fillStyle(theme.dirtDeep, 0.5);
  ground.fillRect(-600, groundY + 52, width + 1200, bottom - groundY - 52);
  ground.fillStyle(theme.band, 0.4);
  ground.fillRect(-600, groundY + 96, width + 1200, 10);

  // Strata and pebbles
  ground.fillStyle(theme.dirtDeep, 0.28);
  for (let i = 0; i < 120; i++) {
    const x = -500 + rand() * (width + 1000);
    const y = groundY + 30 + rand() * 70;
    ground.fillEllipse(x, y, 3 + rand() * 7, 2 + rand() * 4);
  }
  ground.fillStyle(theme.band, 0.45);
  for (let i = 0; i < 70; i++) {
    const x = -500 + rand() * (width + 1000);
    const y = groundY + 34 + rand() * 60;
    ground.fillCircle(x, y, 1 + rand() * 2);
  }

  // Top band with an irregular lip.
  ground.fillStyle(theme.top, 1);
  ground.beginPath();
  ground.moveTo(-600, groundY + 18);
  for (let x = -600; x <= width + 600; x += 18) {
    const y = groundY - 3 - noise(x * 0.02, 3.5) * 3.5;
    ground.lineTo(x, y);
  }
  ground.lineTo(width + 600, groundY + 32);
  ground.lineTo(-600, groundY + 32);
  ground.closePath();
  ground.fillPath();
  ground.fillStyle(theme.topLight, 0.6);
  ground.fillRect(-600, groundY + 4, width + 1200, 4);
  ground.fillStyle(theme.edge, 0.8);
  ground.fillRect(-600, groundY + 26, width + 1200, 7);

  drawGroundDecor(theme, width, groundY, ground, rand);

  // Foreground bushes / snow drifts, tucked behind the play field.
  drawForeground(scene, theme, width, groundY, rand);
}

function drawBackSilhouettes(
  scene: Phaser.Scene,
  theme: ThemeSpec,
  width: number,
  groundY: number,
  rand: () => number,
  parallax: boolean,
): void {
  const g = scene.add
    .graphics()
    .setScrollFactor(parallax ? 0.12 : 0)
    .setDepth(-95);
  if (theme.decor === "cactus") {
    // Flat-top mesas
    for (let i = 0; i < Math.round(width / 500); i++) {
      const x = 150 + rand() * (width - 300);
      const w = 120 + rand() * 220;
      const h = 40 + rand() * 90;
      g.fillStyle(theme.hills[2], 0.75);
      g.fillRect(x - w / 2, groundY - h, w, h + 40);
      g.fillRect(x - w / 2 - 14, groundY - h - 9, w + 28, 12);
    }
  } else if (theme.decor === "snow") {
    // Pine trees
    for (let i = 0; i < Math.round(width / 90); i++) {
      const x = -60 + rand() * (width + 120);
      const h = 34 + rand() * 70;
      const w = 14 + rand() * 16;
      g.fillStyle(theme.hills[2], 0.7);
      for (let tier = 0; tier < 3; tier++) {
        const ty = groundY - 8 - tier * h * 0.3;
        const tw = w * (1 - tier * 0.22);
        g.fillTriangle(x - tw, ty, x + tw, ty, x, ty - h * 0.55);
      }
      g.fillRect(x - 2, groundY - 10, 4, 12);
    }
  } else if (theme.decor === "shells") {
    // Distant lighthouse and pier posts
    const lx = width * 0.18;
    g.fillStyle(theme.hills[2], 0.8);
    g.fillRect(lx - 9, groundY - 150, 18, 150);
    g.fillRect(lx - 16, groundY - 168, 32, 18);
    g.fillStyle(theme.accent, 0.25);
    g.fillCircle(lx, groundY - 176, 6);
    for (let i = 0; i < 5; i++) {
      g.fillStyle(theme.hills[2], 0.5);
      g.fillRect(width * 0.55 + i * 110, groundY - 46 - (i % 2) * 8, 5, 48);
    }
  } else {
    // Meadow: a broken fence line far back.
    for (let i = 0; i < Math.round(width / 46); i++) {
      const x = -40 + i * 46 + rand() * 8;
      g.fillStyle(theme.hills[2], 0.6);
      g.fillRect(x, groundY - 34, 5, 36);
    }
    g.fillRect(-40, groundY - 26, width + 80, 4);
  }
}

function drawGroundDecor(
  theme: ThemeSpec,
  width: number,
  groundY: number,
  ground: Phaser.GameObjects.Graphics,
  rand: () => number,
): void {
  if (theme.decor === "flowers") {
    for (let i = 0; i < Math.round(width / 18); i++) {
      const x = -400 + rand() * (width + 800);
      const h = 4 + rand() * 7;
      ground.lineStyle(1.6, theme.topLight, 0.9);
      ground.beginPath();
      ground.moveTo(x, groundY + 2);
      ground.lineTo(x - 2, groundY - h);
      ground.moveTo(x, groundY + 2);
      ground.lineTo(x + 1, groundY - h - 2);
      ground.moveTo(x, groundY + 2);
      ground.lineTo(x + 3.5, groundY - h + 1);
      ground.strokePath();
    }
    const flowerColors = [0xf7ead0, 0xe8a5b8, 0xe6b45c, 0xc7b7e8];
    for (let i = 0; i < Math.round(width / 90); i++) {
      const x = 120 + rand() * (width - 240);
      const y = groundY - 2 - rand() * 5;
      const color = flowerColors[Math.floor(rand() * flowerColors.length)] ?? 0xffffff;
      ground.lineStyle(1.4, theme.topLight, 1);
      ground.beginPath();
      ground.moveTo(x, y);
      ground.lineTo(x, y - 10);
      ground.strokePath();
      ground.fillStyle(color, 1);
      for (let p = 0; p < 4; p++) {
        const a = (p / 4) * Math.PI * 2;
        ground.fillCircle(x + Math.cos(a) * 2.6, y - 12 + Math.sin(a) * 2.6, 2.1);
      }
      ground.fillStyle(0xe6b45c, 1);
      ground.fillCircle(x, y - 12, 1.6);
    }
  } else if (theme.decor === "cactus") {
    for (let i = 0; i < Math.round(width / 240); i++) {
      const x = 160 + rand() * (width - 320);
      const h = 26 + rand() * 34;
      ground.fillStyle(0x2f5a45, 0.9);
      ground.fillRoundedRect(x - 4, groundY - h, 8, h, 3);
      ground.fillRoundedRect(x - 15, groundY - h * 0.7, 7, h * 0.45, 3);
      ground.fillRoundedRect(x - 15, groundY - h * 0.7, 15, 6, 3);
      ground.fillRoundedRect(x + 8, groundY - h * 0.5, 7, h * 0.35, 3);
      ground.fillRoundedRect(x + 2, groundY - h * 0.5, 13, 6, 3);
      ground.fillStyle(0xe6b45c, 0.8);
      ground.fillCircle(x, groundY - h - 2, 2.4);
    }
    for (let i = 0; i < Math.round(width / 180); i++) {
      const x = 100 + rand() * (width - 200);
      ground.fillStyle(theme.edge, 0.8);
      ground.fillEllipse(x, groundY - 3, 8 + rand() * 10, 4 + rand() * 3);
    }
  } else if (theme.decor === "shells") {
    for (let i = 0; i < Math.round(width / 160); i++) {
      const x = 120 + rand() * (width - 240);
      const y = groundY - 2;
      ground.fillStyle(0xf7ead0, 0.9);
      ground.fillCircle(x, y - 4, 4);
      ground.lineStyle(1.2, 0xd9a98a, 0.9);
      for (let p = 0; p < 3; p++) {
        ground.beginPath();
        ground.arc(x, y - 3, 4 + p * 1.6, Math.PI * 1.1, Math.PI * 1.9);
        ground.strokePath();
      }
    }
    for (let i = 0; i < Math.round(width / 120); i++) {
      const x = 100 + rand() * (width - 200);
      ground.fillStyle(0xb99a6a, 0.55);
      ground.fillEllipse(x, groundY + 8, 6 + rand() * 8, 3 + rand() * 2);
    }
  } else {
    // Snow: drifts and sparkles
    for (let i = 0; i < Math.round(width / 40); i++) {
      const x = -200 + rand() * (width + 400);
      ground.fillStyle(0xffffff, 0.35);
      ground.fillEllipse(x, groundY - 2, 18 + rand() * 30, 5 + rand() * 4);
    }
    for (let i = 0; i < Math.round(width / 60); i++) {
      const x = 60 + rand() * (width - 120);
      ground.fillStyle(0xffffff, 0.8);
      ground.fillCircle(x, groundY - 2 - rand() * 6, 0.9);
    }
  }
}

function drawForeground(
  scene: Phaser.Scene,
  theme: ThemeSpec,
  width: number,
  groundY: number,
  rand: () => number,
): void {
  for (let i = 0; i < Math.round(width / 420); i++) {
    const x = 220 + rand() * (width - 440);
    const g = scene.add.graphics().setDepth(4);
    if (theme.decor === "cactus") {
      g.fillStyle(0x142a26, 0.85);
      g.fillEllipse(x, groundY + 1, 90, 12);
      g.fillCircle(x, groundY - 12, 16);
      g.fillCircle(x + 20, groundY - 6, 10);
      g.fillCircle(x - 22, groundY - 8, 9);
    } else if (theme.decor === "snow") {
      g.fillStyle(0xd7e6f2, 0.5);
      g.fillEllipse(x, groundY + 1, 100, 14);
      g.fillStyle(0xf4f9ff, 0.85);
      g.fillEllipse(x - 12, groundY - 6, 44, 14);
    } else if (theme.decor === "shells") {
      g.fillStyle(0x0d3745, 0.55);
      g.fillEllipse(x, groundY + 1, 100, 12);
      g.fillStyle(0x2b6b6e, 0.4);
      g.fillEllipse(x + 10, groundY - 8, 38, 14);
    } else {
      g.fillStyle(0x14332f, 0.5);
      g.fillEllipse(x, groundY + 1, 92, 12);
      g.fillStyle(0x1f4a3c, 0.9);
      for (let p = 0; p < 5; p++) {
        g.fillCircle(x + (p - 2) * 12, groundY - 10 - Math.abs(p - 2) * 2.5, 13 - Math.abs(p - 2) * 2.4);
      }
      g.fillStyle(0x2f6b4f, 0.8);
      for (let p = 0; p < 4; p++) {
        g.fillCircle(x + (p - 1.5) * 12, groundY - 19, 7.5);
      }
    }
  }

  if (theme.decor === "snow") {
    for (let i = 0; i < 20; i++) {
      const flake = scene.add
        .image(rand() * GAME_WIDTH, rand() * GAME_HEIGHT, "particle")
        .setScale(0.15 + rand() * 0.25)
        .setAlpha(0.18 + rand() * 0.3)
        .setScrollFactor(0)
        .setDepth(-90);
      scene.tweens.add({
        targets: flake,
        y: flake.y + 240 + rand() * 320,
        x: flake.x + -30 + rand() * 60,
        duration: 9000 + rand() * 8000,
        repeat: -1,
        ease: "Linear",
        delay: rand() * 8000,
      });
    }
  } else if (theme.decor === "flowers") {
    for (let i = 0; i < 14; i++) {
      const fly = scene.add
        .image(rand() * GAME_WIDTH, 300 + rand() * 250, "particle")
        .setScale(0.35)
        .setTint(0xffe08a)
        .setAlpha(0.5 + rand() * 0.4)
        .setScrollFactor(0)
        .setDepth(-89);
      scene.tweens.add({
        targets: fly,
        x: fly.x + -40 + rand() * 80,
        y: fly.y + -30 + rand() * 60,
        alpha: 0.15,
        duration: 1500 + rand() * 1600,
        yoyo: true,
        repeat: -1,
        ease: "Sine.inOut",
        delay: rand() * 2000,
      });
    }
  }
}
