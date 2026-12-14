import Phaser from "phaser";
import { FONT, TITLE_FONT } from "./constants";
import { sfx } from "./audio";
import { getLocale, setLocale, type Locale } from "./i18n";
import { UI } from "./themes";

export type ButtonTheme = "primary" | "secondary" | "ghost" | "danger";

const BUTTON_COLORS: Record<
  ButtonTheme,
  { fill: number; hover: number; border: number; text: string; shadow: number; highlight: number }
> = {
  primary: {
    fill: UI.brass,
    hover: 0xf2c678,
    border: 0x7c5417,
    text: "#2a1a06",
    shadow: 0x5e3f10,
    highlight: 0xffe7b0,
  },
  secondary: {
    fill: UI.teal,
    hover: 0x44b8ac,
    border: 0x14544f,
    text: "#f7ead0",
    shadow: 0x103f3b,
    highlight: 0x8fe0d5,
  },
  ghost: {
    fill: 0x1c3443,
    hover: 0x28485a,
    border: 0x0a1a24,
    text: "#f0e4cf",
    shadow: 0x07131b,
    highlight: 0x40606f,
  },
  danger: {
    fill: UI.coral,
    hover: 0xf28b72,
    border: 0x7c2e22,
    text: "#2b0c07",
    shadow: 0x5a2118,
    highlight: 0xffc0ae,
  },
};

export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  onClick: () => void,
  theme: ButtonTheme = "primary",
  fontSize = 24,
  depth = 20,
): Phaser.GameObjects.Container {
  const colors = BUTTON_COLORS[theme];
  const container = scene.add.container(x, y).setDepth(depth).setScrollFactor(0);
  const bg = scene.add.graphics();
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: FONT,
      fontSize: `${fontSize}px`,
      fontStyle: "bold",
      color: colors.text,
    })
    .setOrigin(0.5);
  container.add([bg, text]);
  container.setData("label", text);

  const paint = (hover: boolean): void => {
    bg.clear();
    bg.fillStyle(0x000000, 0.28);
    bg.fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 12);
    bg.fillStyle(colors.shadow, 1);
    bg.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 12);
    bg.fillStyle(hover ? colors.hover : colors.fill, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    bg.fillStyle(colors.highlight, 0.22);
    bg.fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h * 0.36, 8);
    bg.lineStyle(2.5, colors.border, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
  };
  paint(false);

  container.setSize(w, h);
  container.setInteractive(
    new Phaser.Geom.Rectangle(0, 0, w, h),
    Phaser.Geom.Rectangle.Contains,
  );
  if (container.input) container.input.cursor = "pointer";

  container.on("pointerover", () => {
    paint(true);
    scene.tweens.add({ targets: container, scale: 1.03, duration: 100, ease: "Quad.out" });
  });
  container.on("pointerout", () => {
    paint(false);
    scene.tweens.add({ targets: container, scale: 1, duration: 100, ease: "Quad.out" });
  });
  container.on("pointerdown", () => {
    scene.tweens.add({ targets: container, scale: 0.97, duration: 60, ease: "Quad.out" });
  });
  container.on("pointerup", () => {
    scene.tweens.add({ targets: container, scale: 1.01, duration: 90, ease: "Quad.out" });
    sfx.play("click");
    onClick();
  });
  return container;
}

export function setButtonLabel(button: Phaser.GameObjects.Container, text: string): void {
  const target = button.getData("label") as Phaser.GameObjects.Text | undefined;
  if (target) target.setText(text);
}

export type IconKind = "pause" | "restart" | "menu" | "sound" | "soundOff";

export function drawIcon(
  g: Phaser.GameObjects.Graphics,
  icon: IconKind,
  color = 0xf0e4cf,
): void {
  g.fillStyle(color, 1);
  g.lineStyle(2.4, color, 1);
  switch (icon) {
    case "pause":
      g.fillRoundedRect(-8, -10, 6, 20, 2);
      g.fillRoundedRect(2, -10, 6, 20, 2);
      break;
    case "restart":
      g.beginPath();
      g.arc(0, 0, 10, -0.35, Math.PI * 1.45);
      g.strokePath();
      g.fillTriangle(4, -12, 13, -8, 4, -3);
      break;
    case "menu":
      g.fillRoundedRect(-11, -9, 22, 3.4, 1.7);
      g.fillRoundedRect(-11, -1.7, 22, 3.4, 1.7);
      g.fillRoundedRect(-11, 5.6, 22, 3.4, 1.7);
      break;
    case "sound":
      g.fillTriangle(-11, -3.5, -4, -3.5, -4, 3.5);
      g.fillTriangle(-11, 3.5, -4, 3.5, -4, -3.5);
      g.fillRect(-4, -3.5, 4, 7);
      g.beginPath();
      g.arc(-2, 0, 8, -0.9, 0.9);
      g.strokePath();
      g.beginPath();
      g.arc(-2, 0, 13, -0.9, 0.9);
      g.strokePath();
      break;
    case "soundOff":
      g.fillTriangle(-11, -3.5, -4, -3.5, -4, 3.5);
      g.fillTriangle(-11, 3.5, -4, 3.5, -4, -3.5);
      g.fillRect(-4, -3.5, 4, 7);
      g.lineStyle(2.6, 0xe8755b, 1);
      g.lineBetween(3, -7, 12, 7);
      g.lineBetween(12, -7, 3, 7);
      break;
  }
}

export function makeIconButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  icon: IconKind,
  onClick: () => void,
  depth = 20,
): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y).setDepth(depth).setScrollFactor(0);
  const bg = scene.add.graphics();
  const iconGfx = scene.add.graphics();
  container.add([bg, iconGfx]);
  container.setData("iconGfx", iconGfx);
  container.setData("iconKind", icon);
  container.setData("iconSize", { w, h });

  const paint = (hover: boolean, kind: IconKind): void => {
    bg.clear();
    bg.fillStyle(0x060f16, 0.35);
    bg.fillRoundedRect(-w / 2 + 2, -h / 2 + 3, w, h, 9);
    bg.fillStyle(hover ? 0x2b4a5d : 0x18313f, 0.94);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
    bg.lineStyle(1.6, 0x527183, 0.8);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
    iconGfx.clear();
    drawIcon(iconGfx, kind);
  };
  paint(false, icon);

  container.setData("paintIcon", (kind: IconKind) => {
    container.setData("iconKind", kind);
    paint(false, kind);
  });

  container.setSize(w, h);
  container.setInteractive(
    new Phaser.Geom.Rectangle(0, 0, w, h),
    Phaser.Geom.Rectangle.Contains,
  );
  if (container.input) container.input.cursor = "pointer";
  container.on("pointerover", () =>
    paint(true, container.getData("iconKind") as IconKind),
  );
  container.on("pointerout", () =>
    paint(false, container.getData("iconKind") as IconKind),
  );
  container.on("pointerup", () => {
    sfx.play("click");
    onClick();
  });
  return container;
}

export function setIconButton(container: Phaser.GameObjects.Container, icon: IconKind): void {
  const paint = container.getData("paintIcon") as ((kind: IconKind) => void) | undefined;
  if (paint) paint(icon);
}

export function makeLanguageSwitch(
  scene: Phaser.Scene,
  x: number,
  y: number,
  depth = 30,
): Phaser.GameObjects.Container {
  const w = 104;
  const h = 32;
  const half = w / 2;
  const segment = w / 2;
  const container = scene.add.container(x, y).setDepth(depth).setScrollFactor(0);
  const bg = scene.add.graphics();
  container.add(bg);

  const en = scene.add
    .text(-segment / 2, 0, "EN", {
      fontFamily: FONT,
      fontSize: "13px",
      fontStyle: "bold",
      color: "#d8e6ec",
    })
    .setOrigin(0.5);
  const zh = scene.add
    .text(segment / 2, 0, "中文", {
      fontFamily: FONT,
      fontSize: "13px",
      fontStyle: "bold",
      color: "#d8e6ec",
    })
    .setOrigin(0.5);
  container.add([en, zh]);

  const paint = (): void => {
    const active: Locale = getLocale();
    bg.clear();
    bg.fillStyle(0x0a1c27, 0.9);
    bg.fillRoundedRect(-half, -h / 2, w, h, 9);
    bg.lineStyle(1.6, 0x527183, 0.9);
    bg.strokeRoundedRect(-half, -h / 2, w, h, 9);
    bg.fillStyle(UI.brass, 0.96);
    bg.fillRoundedRect(
      active === "en" ? -half + 2.5 : 1.5,
      -h / 2 + 2.5,
      segment - 4,
      h - 5,
      7,
    );
    en.setColor(active === "en" ? "#2a1a06" : "#d8e6ec");
    zh.setColor(active === "zh-CN" ? "#2a1a06" : "#d8e6ec");
  };
  paint();
  container.setData("paintLanguageSwitch", paint);

  const makeZone = (localX: number, locale: Locale): Phaser.GameObjects.Zone => {
    const zone = scene.add
      .zone(localX, 0, segment, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    zone.on("pointerup", () => setLocale(locale));
    container.add(zone);
    return zone;
  };
  makeZone(-segment / 2, "en");
  makeZone(segment / 2, "zh-CN");

  container.setSize(w, h);
  return container;
}

export function refreshLanguageSwitch(container: Phaser.GameObjects.Container): void {
  const paint = container.getData("paintLanguageSwitch") as (() => void) | undefined;
  if (paint) paint();
}

export function panelGraphics(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  depth = 50,
  fill: number = UI.panel,
  border: number = UI.brass,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(depth).setScrollFactor(0);
  g.fillStyle(0x02080c, 0.45);
  g.fillRoundedRect(x - w / 2 + 5, y - h / 2 + 12, w, h, 20);
  g.fillStyle(fill, 0.98);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 20);
  g.lineStyle(2.5, border, 1);
  g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 20);
  g.lineStyle(1, 0xf7ead0, 0.12);
  g.strokeRoundedRect(x - w / 2 + 6, y - h / 2 + 6, w - 12, h - 12, 15);
  return g;
}

export function makeStars(
  scene: Phaser.Scene,
  x: number,
  y: number,
  filled: number,
  size = 0.85,
  gap = 34,
  depth = 60,
): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y).setDepth(depth).setScrollFactor(0);
  for (let i = 0; i < 3; i++) {
    const star = scene.add
      .image((i - 1) * gap, 0, i < filled ? "star" : "starEmpty")
      .setScale(size);
    container.add(star);
  }
  return container;
}

export function titleStyle(size: number, color = "#f7ead0"): Phaser.Types.GameObjects.Text.TextStyle {
  return {
    fontFamily: TITLE_FONT,
    fontSize: `${size}px`,
    fontStyle: "bold",
    color,
    stroke: "#0b1b26",
    strokeThickness: Math.max(3, Math.round(size * 0.08)),
    shadow: {
      offsetX: 0,
      offsetY: Math.round(size * 0.05),
      color: "#000000",
      blur: 0,
      fill: true,
    },
  };
}
