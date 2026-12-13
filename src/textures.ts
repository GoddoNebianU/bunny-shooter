import Phaser from "phaser";
import type { Material } from "./levels";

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
  const pink = "#ff9ec4";
  const pinkDeep = "#f889b4";
  const outline = "#b9527f";

  // Ears
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(30 + side * 7.5, 17);
    ctx.rotate(side * 0.16);
    ctx.fillStyle = pink;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.2, 15.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffd4e5";
    ctx.beginPath();
    ctx.ellipse(0, 2, 3.1, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Feet
  ctx.fillStyle = pinkDeep;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(30 + side * 9, 64, 7.4, 5.2, side * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Body / head
  const bodyGrad = ctx.createLinearGradient(0, 26, 0, 66);
  bodyGrad.addColorStop(0, "#ffb3d2");
  bodyGrad.addColorStop(1, "#ff8fbb");
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(30, 46, 18.5, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Belly
  ctx.fillStyle = "rgba(255, 224, 238, 0.95)";
  ctx.beginPath();
  ctx.ellipse(30, 51, 10.5, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cheek blush
  ctx.fillStyle = "rgba(255, 126, 168, 0.55)";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(30 + side * 13, 47, 4.4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyes
  for (const side of [-1, 1]) {
    const ex = 30 + side * 7;
    const ey = 39;
    ctx.fillStyle = "#fffdf9";
    ctx.strokeStyle = "rgba(148, 62, 98, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(ex, ey, 5.2, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#26212a";
    ctx.beginPath();
    ctx.arc(ex + 0.8, ey + 0.7, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex + 1.7, ey - 0.5, 1.05, 0, Math.PI * 2);
    ctx.fill();
  }

  // Angry little eyebrows
  ctx.strokeStyle = "#8c3a5f";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(19, 31.5);
  ctx.lineTo(26, 33.5);
  ctx.moveTo(41, 31.5);
  ctx.lineTo(34, 33.5);
  ctx.stroke();

  // Nose and mouth
  ctx.fillStyle = "#e0578d";
  ctx.beginPath();
  ctx.moveTo(30, 50.5);
  ctx.lineTo(27.6, 48.4);
  ctx.lineTo(32.4, 48.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#a1446a";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(30, 50.8);
  ctx.quadraticCurveTo(27.5, 54.5, 25.5, 53);
  ctx.moveTo(30, 50.8);
  ctx.quadraticCurveTo(32.5, 54.5, 34.5, 53);
  ctx.stroke();

  // Whiskers
  ctx.strokeStyle = "rgba(150, 70, 102, 0.55)";
  ctx.lineWidth = 0.9;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const y = 48 + i * 3;
      ctx.beginPath();
      ctx.moveTo(30 + side * 11, y);
      ctx.lineTo(30 + side * (19 + i * 2), y - 2 + i * 3.4);
      ctx.stroke();
    }
  }
}

function drawCarrot(ctx: Ctx): void {
  // Leaves
  ctx.strokeStyle = "#2f8f3a";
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
  grad.addColorStop(0, "#ffb24d");
  grad.addColorStop(1, "#f07d1e");
  ctx.fillStyle = grad;
  ctx.strokeStyle = "#b95a12";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(5, 11);
  ctx.quadraticCurveTo(10, 8, 15, 11);
  ctx.quadraticCurveTo(14, 26, 10, 42);
  ctx.quadraticCurveTo(6, 26, 5, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(190, 92, 18, 0.7)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(7.5, 18 + i * 6);
    ctx.lineTo(12.5, 20 + i * 6);
    ctx.stroke();
  }
}

function drawArrow(ctx: Ctx): void {
  // Shaft
  ctx.strokeStyle = "#c58a4a";
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(10, 6);
  ctx.lineTo(56, 6);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 231, 190, 0.65)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(12, 4.6);
  ctx.lineTo(54, 4.6);
  ctx.stroke();

  // Head
  ctx.fillStyle = "#d8e2ea";
  ctx.strokeStyle = "#6f7f8c";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(52, 1.4);
  ctx.lineTo(70, 6);
  ctx.lineTo(52, 10.6);
  ctx.lineTo(56, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fletching
  const feather = (color: string, flip: number) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = "rgba(90, 40, 40, 0.5)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.lineTo(2, 6 + flip * 5.2);
    ctx.lineTo(14, 6 + flip * 3.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  feather("#ef5b5b", -1);
  feather("#fff4e4", 1);
  ctx.fillStyle = "#ef5b5b";
  ctx.fillRect(8, 3.4, 2.2, 5.2);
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
    grad.addColorStop(0, "#ffe98a");
    grad.addColorStop(1, "#f7b733");
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "#c47d0d";
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.stroke();
  } else {
    ctx.fillStyle = "rgba(20, 32, 45, 0.35)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 246, 224, 0.34)";
    ctx.lineWidth = 1.6;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}

function drawSky(ctx: Ctx): void {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, "#67c7f4");
  grad.addColorStop(0.5, "#a5e5ff");
  grad.addColorStop(0.82, "#d8f5ff");
  grad.addColorStop(1, "#eefcff");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
}

function drawCloud(ctx: Ctx): void {
  const grad = ctx.createLinearGradient(0, 0, 0, 80);
  grad.addColorStop(0, "rgba(255,255,255,0.98)");
  grad.addColorStop(1, "rgba(225,244,255,0.88)");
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

function drawSun(ctx: Ctx, size: number): void {
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, size * 0.14, c, c, size * 0.5);
  grad.addColorStop(0, "rgba(255, 246, 178, 0.98)");
  grad.addColorStop(0.22, "rgba(255, 234, 134, 0.98)");
  grad.addColorStop(0.28, "rgba(255, 228, 120, 0.45)");
  grad.addColorStop(0.62, "rgba(255, 228, 120, 0.14)");
  grad.addColorStop(1, "rgba(255, 228, 120, 0)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(c, c, size * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 249, 204, 0.9)";
  ctx.beginPath();
  ctx.arc(c - size * 0.035, c - size * 0.035, size * 0.1, 0, Math.PI * 2);
  ctx.fill();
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

function drawCrateLabel(ctx: Ctx, w: number, h: number): void {
  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, "#e45a49");
  base.addColorStop(1, "#bc352a");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2;
  for (let y = 6; y < h; y += 12) {
    ctx.beginPath();
    ctx.moveTo(2, y);
    ctx.lineTo(w - 2, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#5c1a14";
  ctx.fillRect(0, h * 0.36, w, h * 0.28);
  ctx.fillStyle = "#ffd45e";
  ctx.font = `bold ${Math.max(13, Math.min(26, h * 0.22))}px Impact, "Arial Black", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TNT", w / 2, h * 0.505);
}

export function drawBlockTexture(
  scene: Phaser.Scene,
  mat: Material,
  w: number,
  h: number,
): string {
  const key = `blk_${mat}_${w}x${h}`;
  return canvasTexture(scene, key, w, h, (ctx, rand) => {
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(1, 1);
    const iw = w - 2;
    const ih = h - 2;
    const radius = Math.min(6, iw / 8, ih / 8);

    if (mat === "wood") {
      const grad = ctx.createLinearGradient(0, 0, 0, ih);
      grad.addColorStop(0, "#dba05f");
      grad.addColorStop(0.5, "#c98b4c");
      grad.addColorStop(1, "#b3743c");
      ctx.fillStyle = grad;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.fill();
      ctx.save();
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.clip();
      ctx.strokeStyle = "rgba(120, 68, 28, 0.5)";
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
        ctx.strokeStyle = "rgba(126, 74, 32, 0.34)";
        ctx.beginPath();
        ctx.ellipse(x, y, 7 + rand() * 8, 1.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (ih > 34) {
        ctx.fillStyle = "rgba(92, 54, 22, 0.55)";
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
      ctx.strokeStyle = "#7c4a22";
      ctx.lineWidth = 3;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 220, 168, 0.5)";
      ctx.lineWidth = 1;
      roundRect(ctx, 2.5, 2.5, iw - 5, ih - 5, Math.max(1, radius - 1));
      ctx.stroke();
    } else if (mat === "stone") {
      const grad = ctx.createLinearGradient(0, 0, iw, ih);
      grad.addColorStop(0, "#b8c1c9");
      grad.addColorStop(0.55, "#98a3ad");
      grad.addColorStop(1, "#7c8791");
      ctx.fillStyle = grad;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.fill();
      ctx.save();
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.clip();
      for (let i = 0; i < Math.max(8, (iw * ih) / 420); i++) {
        ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,255,0.16)" : "rgba(70,80,90,0.16)";
        ctx.beginPath();
        ctx.arc(rand() * iw, rand() * ih, 0.8 + rand() * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(72, 82, 92, 0.55)";
      ctx.lineWidth = 1.4;
      const crackX = rand() * iw;
      ctx.beginPath();
      ctx.moveTo(crackX, 0);
      ctx.lineTo(crackX + 5, ih * 0.3);
      ctx.lineTo(crackX - 4, ih * 0.62);
      ctx.lineTo(crackX + 2, ih);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = "#5c6670";
      ctx.lineWidth = 3;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 1;
      roundRect(ctx, 2.5, 2.5, iw - 5, ih - 5, Math.max(1, radius - 1));
      ctx.stroke();
    } else if (mat === "ice") {
      const grad = ctx.createLinearGradient(0, 0, iw, ih);
      grad.addColorStop(0, "rgba(214, 248, 255, 0.98)");
      grad.addColorStop(0.5, "rgba(154, 225, 248, 0.97)");
      grad.addColorStop(1, "rgba(112, 199, 235, 0.97)");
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
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 1;
      roundRect(ctx, 2.5, 2.5, iw - 5, ih - 5, Math.max(1, radius - 1));
      ctx.stroke();
    } else {
      drawCrateLabel(ctx, iw, ih);
      ctx.strokeStyle = "#7d2118";
      ctx.lineWidth = 3;
      roundRect(ctx, 0, 0, iw, ih, radius);
      ctx.stroke();
      ctx.fillStyle = "#ffd45e";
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
      ctx.strokeStyle = "rgba(255, 220, 140, 0.35)";
      ctx.lineWidth = 1.5;
      roundRect(ctx, 3, 3, iw - 6, ih - 6, Math.max(1, radius - 1));
      ctx.stroke();
    }
    ctx.restore();
  });
}

export function buildTextures(scene: Phaser.Scene): void {
  canvasTexture(scene, "bunny", 60, 72, drawBunny);
  canvasTexture(scene, "carrot", 20, 44, drawCarrot);
  canvasTexture(scene, "arrow", 72, 12, drawArrow);
  canvasTexture(scene, "particle", 10, 10, drawParticle);
  canvasTexture(scene, "star", 32, 32, (ctx) => drawStar(ctx, true));
  canvasTexture(scene, "starEmpty", 32, 32, (ctx) => drawStar(ctx, false));
  canvasTexture(scene, "lock", 22, 26, drawLock);
  canvasTexture(scene, "sky", 1280, 720, drawSky);
  canvasTexture(scene, "cloud", 190, 80, drawCloud);
  canvasTexture(scene, "sun", 260, 260, (ctx) => drawSun(ctx, 260));
}
