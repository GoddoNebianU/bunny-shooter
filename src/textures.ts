import Phaser from "phaser";
import type { Material } from "./levels";
import { THEMES, type ThemeSpec } from "./themes";

type Ctx = CanvasRenderingContext2D;

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTexture(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (ctx: Ctx, rand: () => number) => void,
): string {
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return key;
  const ctx = tex.context;
  draw(ctx, mulberry32(w * 73856093 + h * 19349663 + key.length * 83492791));
  tex.refresh();
  return key;
}

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawBunny(ctx: Ctx): void {
  const fur = "#c87396";
  const furDark = "#a8547a";
  const outline = "#4a2033";
  const mask = "#241d2c";
  const cream = "#f6e6d2";
  const gold = "#f0b64f";

  // Ears
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(30 + side * 8, 18);
    ctx.rotate(side * 0.17);
    ctx.fillStyle = fur;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.4, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e0a3ba";
    ctx.beginPath();
    ctx.ellipse(0, 2, 3.2, 10.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Feet
  ctx.fillStyle = furDark;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(30 + side * 9, 64, 7.6, 5.2, side * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Fluffy tail peeking from behind the body
  ctx.fillStyle = cream;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(49, 55, 5.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Body
  const bodyGrad = ctx.createLinearGradient(0, 28, 0, 66);
  bodyGrad.addColorStop(0, "#d789a7");
  bodyGrad.addColorStop(1, "#b9658a");
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(30, 46, 18.5, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Belly
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(30, 52, 10.4, 9.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Scarf
  ctx.fillStyle = "#1f6b66";
  ctx.strokeStyle = "#0f3d3b";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(30, 59.5, 17.5, 4.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2f9e93";
  ctx.beginPath();
  ctx.moveTo(43, 59);
  ctx.lineTo(52, 66);
  ctx.lineTo(44, 68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.arc(31, 59.5, 2, 0, Math.PI * 2);
  ctx.fill();

  // Bandit mask
  ctx.fillStyle = mask;
  ctx.strokeStyle = "#0d0b12";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(12, 36);
  ctx.quadraticCurveTo(30, 31.5, 48, 36);
  ctx.lineTo(48, 43);
  ctx.quadraticCurveTo(30, 47, 12, 43);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Mask tails
  ctx.beginPath();
  ctx.moveTo(47, 38);
  ctx.lineTo(58, 32);
  ctx.lineTo(54, 42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(47, 40);
  ctx.lineTo(59, 42);
  ctx.lineTo(53, 47);
  ctx.closePath();
  ctx.fill();

  // Eyes inside the mask
  for (const side of [-1, 1]) {
    const ex = 30 + side * 7.4;
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.ellipse(ex, 39.4, 4.5, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a1018";
    ctx.beginPath();
    ctx.ellipse(ex + side * 0.7, 39.8, 1.8, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff6df";
    ctx.beginPath();
    ctx.arc(ex + 0.9, 38.7, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Muzzle
  ctx.fillStyle = "#e8c6b4";
  ctx.beginPath();
  ctx.ellipse(30, 48.4, 7.4, 5.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8f3f5c";
  ctx.beginPath();
  ctx.moveTo(30, 48);
  ctx.lineTo(27.9, 46.2);
  ctx.lineTo(32.1, 46.2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#7d344d";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(30, 48.4);
  ctx.quadraticCurveTo(27.6, 52, 25.7, 50.6);
  ctx.moveTo(30, 48.4);
  ctx.quadraticCurveTo(32.4, 52, 34.3, 50.6);
  ctx.stroke();

  // Buck teeth
  ctx.fillStyle = "#fffaf0";
  ctx.strokeStyle = "#c9b49a";
  ctx.lineWidth = 0.7;
  ctx.fillRect(28.1, 51.2, 2.1, 3.6);
  ctx.strokeRect(28.1, 51.2, 2.1, 3.6);
  ctx.fillRect(30.7, 51.2, 2.1, 3.6);
  ctx.strokeRect(30.7, 51.2, 2.1, 3.6);

  // Whiskers
  ctx.strokeStyle = "rgba(90, 45, 62, 0.5)";
  ctx.lineWidth = 0.9;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const y = 47 + i * 3;
      ctx.beginPath();
      ctx.moveTo(30 + side * 10, y);
      ctx.lineTo(30 + side * (18 + i * 2), y - 2 + i * 3.2);
      ctx.stroke();
    }
  }
}

function drawCarrot(ctx: Ctx): void {
  ctx.strokeStyle = "#2f8f5c";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (const [dx, dy] of [
    [-4, 1],
    [0, 0],
    [4, 1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(10, 12);
    ctx.quadraticCurveTo(10 + dx * 1.6, 8 + dy * 4, 10 + dx, 1 + dy * 2);
    ctx.stroke();
  }
  const grad = ctx.createLinearGradient(0, 10, 0, 42);
  grad.addColorStop(0, "#f6a24a");
  grad.addColorStop(1, "#d96a28");
  ctx.fillStyle = grad;
  ctx.strokeStyle = "#8f4315";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(5, 11);
  ctx.quadraticCurveTo(10, 8, 15, 11);
  ctx.quadraticCurveTo(14, 26, 10, 42);
  ctx.quadraticCurveTo(6, 26, 5, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(150, 70, 18, 0.65)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(7.5, 18 + i * 6);
    ctx.lineTo(12.5, 20 + i * 6);
    ctx.stroke();
  }
}

function drawArrow(ctx: Ctx): void {
  ctx.strokeStyle = "#ad7a4c";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(10, 6);
  ctx.lineTo(56, 6);
  ctx.stroke();
  ctx.strokeStyle = "rgba(246, 225, 190, 0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(12, 4.6);
  ctx.lineTo(54, 4.6);
  ctx.stroke();

  ctx.fillStyle = "#cfd9e2";
  ctx.strokeStyle = "#4f6070";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(52, 1.4);
  ctx.lineTo(70, 6);
  ctx.lineTo(52, 10.6);
  ctx.lineTo(56, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const feather = (color: string, flip: number) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = "rgba(30, 50, 60, 0.5)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.lineTo(2, 6 + flip * 5.2);
    ctx.lineTo(14, 6 + flip * 3.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  feather("#2f9e93", -1);
  feather("#f7ead0", 1);
  ctx.fillStyle = "#e6b45c";
  ctx.fillRect(8, 3.4, 2.2, 5.2);
}

function drawBombArrow(ctx: Ctx): void {
  // Shaft
  ctx.strokeStyle = "#9a6a42";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(8, 9);
  ctx.lineTo(52, 9);
  ctx.stroke();
  ctx.fillStyle = "#2f9e93";
  ctx.beginPath();
  ctx.moveTo(8, 9);
  ctx.lineTo(0, 5);
  ctx.lineTo(12, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f7ead0";
  ctx.beginPath();
  ctx.moveTo(8, 9);
  ctx.lineTo(1, 14);
  ctx.lineTo(12, 12);
  ctx.closePath();
  ctx.fill();

  // Bomb head
  const grad = ctx.createRadialGradient(64, 6, 2, 66, 9, 12);
  grad.addColorStop(0, "#7b8290");
  grad.addColorStop(0.55, "#3b4350");
  grad.addColorStop(1, "#1e242d");
  ctx.fillStyle = grad;
  ctx.strokeStyle = "#10151b";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(65, 9, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#e6b45c";
  ctx.fillRect(58, 1.6, 14, 2.6);

  // Fuse and spark
  ctx.strokeStyle = "#d9c9a4";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(70, 2);
  ctx.quadraticCurveTo(77, -2, 79, 3);
  ctx.stroke();
  ctx.fillStyle = "#ffd27a";
  ctx.beginPath();
  ctx.arc(79, 3, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ff8d4a";
  ctx.beginPath();
  ctx.arc(79, 3, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBouncyArrow(ctx: Ctx): void {
  ctx.strokeStyle = "#9a6a42";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(8, 9);
  ctx.lineTo(52, 9);
  ctx.stroke();
  ctx.fillStyle = "#e6b45c";
  ctx.beginPath();
  ctx.moveTo(8, 9);
  ctx.lineTo(0, 5);
  ctx.lineTo(12, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f7ead0";
  ctx.beginPath();
  ctx.moveTo(8, 9);
  ctx.lineTo(1, 14);
  ctx.lineTo(12, 12);
  ctx.closePath();
  ctx.fill();

  // Bouncy orb
  const grad = ctx.createRadialGradient(63, 5, 2, 66, 9, 12);
  grad.addColorStop(0, "#c9fff7");
  grad.addColorStop(0.45, "#5fe0cf");
  grad.addColorStop(1, "#1f8f92");
  ctx.fillStyle = grad;
  ctx.strokeStyle = "#0f5358";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(66, 9, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(64, 6.5, 5.2, 3.2, -0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(62.5, 5, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawStar(ctx: Ctx, filled: boolean): void {
  ctx.translate(16, 16);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? 14 : 6.2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (filled) {
    const grad = ctx.createLinearGradient(0, -14, 0, 14);
    grad.addColorStop(0, "#ffe9a0");
    grad.addColorStop(1, "#e2a53c");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "#8f5a12";
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.stroke();
  } else {
    ctx.fillStyle = "rgba(10, 22, 32, 0.32)";
    ctx.fill();
    ctx.strokeStyle = "rgba(247, 234, 208, 0.35)";
    ctx.lineWidth = 1.6;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

export function drawSkyTexture(ctx: Ctx, theme: ThemeSpec): void {
  const [a, b, c, d] = theme.sky;
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, a);
  grad.addColorStop(0.45, b);
  grad.addColorStop(0.78, c);
  grad.addColorStop(1, d);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);

  // Horizon warmth behind the ridge line.
  const glow = ctx.createRadialGradient(700, 640, 10, 700, 640, 620);
  glow.addColorStop(0, "rgba(255, 220, 160, 0.28)");
  glow.addColorStop(0.5, "rgba(255, 200, 140, 0.08)");
  glow.addColorStop(1, "rgba(255, 200, 140, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 720);

  // Sparse paper-cut stars, denser toward the top.
  const rand = mulberry32(theme.id.length * 919 + 7);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 1280;
    const y = rand() * 430;
    const alpha = 0.08 + rand() * 0.42 * (1 - y / 520);
    const r = 0.7 + rand() * 1.5;
    ctx.fillStyle = `rgba(247, 236, 210, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCloud(ctx: Ctx): void {
  const grad = ctx.createLinearGradient(0, 10, 0, 80);
  grad.addColorStop(0, "rgba(255,255,255,0.98)");
  grad.addColorStop(1, "rgba(225,244,255,0.86)");
  ctx.fillStyle = grad;
  const puffs: Array<[number, number, number]> = [
    [42, 54, 30],
    [82, 40, 34],
    [124, 48, 32],
    [154, 56, 22],
    [66, 60, 24],
    [105, 62, 26],
  ];
  for (const [x, y, r] of puffs) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(30, 54, 130, 22);
}

function drawParticle(ctx: Ctx): void {
  const grad = ctx.createRadialGradient(5, 5, 0, 5, 5, 5);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.55, "rgba(255,255,255,0.9)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(5, 5, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawCelestial(ctx: Ctx, size: number): void {
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, size * 0.08, c, c, size * 0.5);
  grad.addColorStop(0, "rgba(255, 253, 240, 1)");
  grad.addColorStop(0.22, "rgba(255, 246, 214, 1)");
  grad.addColorStop(0.26, "rgba(255, 240, 190, 0.72)");
  grad.addColorStop(0.46, "rgba(255, 234, 170, 0.28)");
  grad.addColorStop(1, "rgba(255, 232, 175, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Soft craters on the full moon.
  ctx.fillStyle = "rgba(200, 186, 150, 0.18)";
  for (const [dx, dy, r] of [
    [-0.055, -0.045, 0.05],
    [0.045, 0.035, 0.035],
    [0.005, 0.09, 0.026],
  ]) {
    ctx.beginPath();
    ctx.arc(c + size * dx, c + size * dy, size * r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLock(ctx: Ctx): void {
  ctx.strokeStyle = "#d8e6ef";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(11, 11, 6, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = "#d8e6ef";
  roundRect(ctx, 3, 10, 16, 14, 3);
  ctx.fill();
  ctx.fillStyle = "#566a7a";
  ctx.beginPath();
  ctx.arc(11, 16, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(10, 16, 2, 4);
}

function drawSack(ctx: Ctx): void {
  const grad = ctx.createLinearGradient(0, 10, 0, 80);
  grad.addColorStop(0, "#b99a6a");
  grad.addColorStop(0.6, "#9c7c4f");
  grad.addColorStop(1, "#7c603a");
  ctx.fillStyle = grad;
  ctx.strokeStyle = "#4f3a21";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(14, 22);
  ctx.quadraticCurveTo(4, 58, 16, 74);
  ctx.quadraticCurveTo(35, 84, 54, 74);
  ctx.quadraticCurveTo(66, 58, 56, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Carrots poking out
  for (const [x, angle] of [
    [24, -0.35],
    [36, 0.05],
    [47, 0.4],
  ]) {
    ctx.save();
    ctx.translate(x, 18);
    ctx.rotate(angle as number);
    ctx.fillStyle = "#e8833a";
    ctx.strokeStyle = "#8f4315";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#3f8f5c";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-3, -8);
    ctx.moveTo(0, 0);
    ctx.lineTo(3, -7);
    ctx.stroke();
    ctx.restore();
  }
  // Rope
  ctx.strokeStyle = "#5c4526";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(13, 26);
  ctx.quadraticCurveTo(35, 34, 57, 26);
  ctx.stroke();
  ctx.fillStyle = "#e6b45c";
  ctx.beginPath();
  ctx.arc(35, 30, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawCrateLabel(ctx: Ctx, w: number, h: number): void {
  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, "#a9363c");
  base.addColorStop(1, "#76232b");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  for (let y = 6; y < h; y += 12) {
    ctx.beginPath();
    ctx.moveTo(2, y);
    ctx.lineTo(w - 2, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#3d1116";
  ctx.fillRect(0, h * 0.36, w, h * 0.28);
  ctx.fillStyle = "#f0c674";
  ctx.font = `bold ${Math.max(13, Math.min(26, h * 0.22))}px Impact, "Arial Black", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TNT", w / 2, h * 0.505);

  // Fuse
  ctx.strokeStyle = "#e7d6ac";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.72, 2);
  ctx.quadraticCurveTo(w * 0.82, -6, w * 0.9, 0);
  ctx.stroke();
  ctx.fillStyle = "#ffcf6a";
  ctx.beginPath();
  ctx.arc(w * 0.9, 0, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBlockTexture(
  scene: Phaser.Scene,
  theme: ThemeSpec,
  mat: Material,
  w: number,
  h: number,
): string {
  const key = `blk_${theme.id}_${mat}_${w}x${h}`;
  return canvasTexture(scene, key, w, h, (ctx, rand) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(1, 1);
    const iw = w - 2;
    const ih = h - 2;
    const radius = Math.min(6, iw / 8, ih / 8);
    const wood = theme.wood;
    const stone = theme.stone;

    if (mat === "wood") {
      const grad = ctx.createLinearGradient(0, 0, 0, ih);
      grad.addColorStop(0, wood.light);
      grad.addColorStop(0.5, wood.mid);
      grad.addColorStop(1, wood.dark);
      ctx.fillStyle = grad;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.fill();
      ctx.save();
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.clip();
      ctx.strokeStyle = wood.grain;
      ctx.lineWidth = 1.4;
      const planks = Math.max(1, Math.round(ih / 22));
      for (let i = 1; i < planks; i++) {
        const y = (ih / planks) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x <= iw; x += 12) {
          ctx.lineTo(x, y + Math.sin(x * 0.16 + i) * 1.4);
        }
        ctx.stroke();
      }
      for (let i = 0; i < Math.max(2, ih / 26); i++) {
        const y = 6 + rand() * (ih - 12);
        const x = rand() * iw;
        ctx.strokeStyle = wood.grain;
        ctx.beginPath();
        ctx.ellipse(x, y, 7 + rand() * 8, 1.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (ih > 34) {
        ctx.fillStyle = "rgba(60, 40, 20, 0.55)";
        for (let i = 0; i < planks; i++) {
          const y = (ih / planks) * (i + 0.5) - 2;
          for (const x of [7, iw - 9]) {
            ctx.beginPath();
            ctx.arc(x, y, 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();
      ctx.strokeStyle = wood.edge;
      ctx.lineWidth = 3;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 230, 190, 0.35)";
      ctx.lineWidth = 1;
      roundRect(ctx, 2.5, 2.5, iw - 5, ih - 5, Math.max(1, radius - 1));
      ctx.stroke();
    } else if (mat === "stone") {
      const grad = ctx.createLinearGradient(0, 0, iw, ih);
      grad.addColorStop(0, stone.light);
      grad.addColorStop(0.55, stone.mid);
      grad.addColorStop(1, stone.dark);
      ctx.fillStyle = grad;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.fill();
      ctx.save();
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.clip();
      for (let i = 0; i < Math.max(8, (iw * ih) / 420); i++) {
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.14)" : "rgba(50,60,70,0.14)";
        ctx.beginPath();
        ctx.arc(rand() * iw, rand() * ih, 0.8 + rand() * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = stone.crack;
      ctx.lineWidth = 1.4;
      const crackX = rand() * iw;
      ctx.beginPath();
      ctx.moveTo(crackX, 0);
      ctx.lineTo(crackX + 5, ih * 0.3);
      ctx.lineTo(crackX - 4, ih * 0.62);
      ctx.lineTo(crackX + 2, ih);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = stone.edge;
      ctx.lineWidth = 3;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.lineWidth = 1;
      roundRect(ctx, 2.5, 2.5, iw - 5, ih - 5, Math.max(1, radius - 1));
      ctx.stroke();
    } else if (mat === "ice") {
      const grad = ctx.createLinearGradient(0, 0, iw, ih);
      grad.addColorStop(0, "rgba(224, 250, 255, 0.98)");
      grad.addColorStop(0.5, "rgba(164, 230, 250, 0.97)");
      grad.addColorStop(1, "rgba(104, 190, 228, 0.97)");
      ctx.fillStyle = grad;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.fill();
      ctx.save();
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.clip();
      ctx.strokeStyle = "rgba(255,255,255,0.65)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-8 + i * (iw / 2.4), ih + 6);
        ctx.lineTo(iw * 0.5 + i * 10, -8);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255,255,255,0.8)";
      ctx.lineWidth = 1.1;
      const cx = rand() * iw;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx + 6, ih * 0.3);
      ctx.lineTo(cx - 2, ih * 0.52);
      ctx.lineTo(cx + 5, ih * 0.7);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "#e8fbff";
      ctx.lineWidth = 3;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.8)";
      ctx.lineWidth = 1;
      roundRect(ctx, 2.5, 2.5, iw - 5, ih - 5, Math.max(1, radius - 1));
      ctx.stroke();
    } else if (mat === "metal") {
      const grad = ctx.createLinearGradient(0, 0, iw, ih);
      grad.addColorStop(0, "#8fa3b4");
      grad.addColorStop(0.35, "#546b7e");
      grad.addColorStop(0.55, "#93a9ba");
      grad.addColorStop(0.8, "#42566a");
      grad.addColorStop(1, "#2b3d4e");
      ctx.fillStyle = grad;
      roundRect(ctx, 0, 0, iw, ih, Math.min(4, radius));
      ctx.fill();
      ctx.save();
      roundRect(ctx, 0, 0, iw, ih, Math.min(4, radius));
      ctx.clip();
      // Brushed steel streaks
      for (let i = 0; i < Math.max(4, ih / 10); i++) {
        ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.12)" : "rgba(10,20,30,0.22)";
        ctx.lineWidth = 1;
        const y = rand() * ih;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(iw, y + (rand() - 0.5) * 3);
        ctx.stroke();
      }
      // Dynamic sheen
      ctx.strokeStyle = "rgba(255, 255, 255, 0.32)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-10, ih + 10);
      ctx.lineTo(iw * 0.55, -10);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(iw * 0.2, ih + 10);
      ctx.lineTo(iw * 0.8, -10);
      ctx.stroke();
      // Rivets
      ctx.fillStyle = "#1b2937";
      for (let x = 5; x < iw; x += Math.max(18, iw / 4)) {
        for (const y of [5, ih - 5]) {
          ctx.beginPath();
          ctx.arc(x, y, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      ctx.strokeStyle = "#b9ccda";
      ctx.lineWidth = 2.5;
      roundRect(ctx, 0.5, 0.5, iw - 1, ih - 1, Math.min(4, radius));
      ctx.stroke();
      // Brass bounce chevrons and end caps, oriented along the plate.
      ctx.strokeStyle = "rgba(230, 180, 92, 0.9)";
      ctx.lineWidth = 2;
      ctx.fillStyle = "rgba(230, 180, 92, 0.85)";
      if (iw >= ih) {
        for (let i = 0; i < 3; i++) {
          const cx = iw * (0.3 + 0.2 * i);
          ctx.beginPath();
          ctx.moveTo(cx - 7, ih / 2 - 5);
          ctx.lineTo(cx, ih / 2 + 4);
          ctx.lineTo(cx + 7, ih / 2 - 5);
          ctx.stroke();
        }
        ctx.fillRect(0, 0, 3, ih);
        ctx.fillRect(iw - 3, 0, 3, ih);
      } else {
        for (let i = 0; i < 3; i++) {
          const cy = ih * (0.3 + 0.2 * i);
          ctx.beginPath();
          ctx.moveTo(iw / 2 - 5, cy - 7);
          ctx.lineTo(iw / 2 + 4, cy);
          ctx.lineTo(iw / 2 - 5, cy + 7);
          ctx.stroke();
        }
        ctx.fillRect(0, 0, iw, 3);
        ctx.fillRect(0, ih - 3, iw, 3);
      }
    } else {
      drawCrateLabel(ctx, iw, ih);
      ctx.strokeStyle = "#54171d";
      ctx.lineWidth = 3;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.stroke();
      ctx.fillStyle = "#e6b45c";
      for (const [x, y] of [
        [4, 4],
        [iw - 4, 4],
        [4, ih - 4],
        [iw - 4, ih - 4],
      ]) {
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(255, 220, 140, 0.28)";
      ctx.lineWidth = 1.5;
      roundRect(ctx, 3, 3, iw - 6, ih - 6, Math.max(1, radius - 1));
      ctx.stroke();
    }
    ctx.restore();
  });
}

function drawProjectileIcon(ctx: Ctx, type: "arrow" | "bomb" | "bouncy"): void {
  if (type === "arrow") {
    ctx.strokeStyle = "#f7ead0";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(7, 25);
    ctx.lineTo(24, 8);
    ctx.stroke();
    ctx.fillStyle = "#cfd9e2";
    ctx.strokeStyle = "#4f6070";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(20, 3.5);
    ctx.lineTo(29, 8);
    ctx.lineTo(21, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2f9e93";
    ctx.beginPath();
    ctx.moveTo(5, 27);
    ctx.lineTo(3, 20);
    ctx.lineTo(10, 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#e6b45c";
    ctx.fillRect(8, 22, 2.4, 5);
    return;
  }
  if (type === "bomb") {
    const grad = ctx.createRadialGradient(15, 14, 2, 16, 17, 11);
    grad.addColorStop(0, "#8b95a3");
    grad.addColorStop(0.55, "#3b4350");
    grad.addColorStop(1, "#1e242d");
    ctx.fillStyle = grad;
    ctx.strokeStyle = "#10151b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(16, 18, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e6b45c";
    ctx.fillRect(10, 6.5, 12, 2.2);
    ctx.strokeStyle = "#d9c9a4";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(21, 8);
    ctx.quadraticCurveTo(27, 4, 28, 9);
    ctx.stroke();
    ctx.fillStyle = "#ffd27a";
    ctx.beginPath();
    ctx.arc(28, 9, 2.4, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const grad = ctx.createRadialGradient(14, 12, 2, 16, 16, 11);
  grad.addColorStop(0, "#c9fff7");
  grad.addColorStop(0.45, "#5fe0cf");
  grad.addColorStop(1, "#1f8f92");
  ctx.fillStyle = grad;
  ctx.strokeStyle = "#0f5358";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(16, 16, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(13.5, 13, 5.5, 3.4, -0.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(11.5, 10.5, 1.6, 0, Math.PI * 2);
  ctx.fill();
}

export function buildTextures(scene: Phaser.Scene): void {
  canvasTexture(scene, "bunny", 60, 72, drawBunny);
  canvasTexture(scene, "carrot", 20, 44, drawCarrot);
  canvasTexture(scene, "arrow", 72, 12, drawArrow);
  canvasTexture(scene, "arrow-bomb", 84, 18, drawBombArrow);
  canvasTexture(scene, "arrow-bouncy", 82, 18, drawBouncyArrow);
  canvasTexture(scene, "icon-arrow", 32, 32, (ctx) => drawProjectileIcon(ctx, "arrow"));
  canvasTexture(scene, "icon-bomb", 32, 32, (ctx) => drawProjectileIcon(ctx, "bomb"));
  canvasTexture(scene, "icon-bouncy", 32, 32, (ctx) => drawProjectileIcon(ctx, "bouncy"));
  canvasTexture(scene, "particle", 10, 10, drawParticle);
  canvasTexture(scene, "star", 32, 32, (ctx) => drawStar(ctx, true));
  canvasTexture(scene, "starEmpty", 32, 32, (ctx) => drawStar(ctx, false));
  canvasTexture(scene, "lock", 22, 26, drawLock);
  canvasTexture(scene, "cloud", 190, 80, drawCloud);
  canvasTexture(scene, "sun", 260, 260, (ctx) => drawCelestial(ctx, 260));
  canvasTexture(scene, "sack", 70, 86, drawSack);
  for (const theme of Object.values(THEMES)) {
    canvasTexture(scene, `sky-${theme.id}`, 1280, 720, (ctx) => drawSkyTexture(ctx, theme));
  }
}

export function projectileTexture(type: "arrow" | "bomb" | "bouncy"): string {
  return type === "arrow" ? "arrow" : type === "bomb" ? "arrow-bomb" : "arrow-bouncy";
}

export function projectileIcon(type: "arrow" | "bomb" | "bouncy"): string {
  return type === "arrow" ? "icon-arrow" : type === "bomb" ? "icon-bomb" : "icon-bouncy";
}
