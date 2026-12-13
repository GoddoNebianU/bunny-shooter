import Phaser from "phaser";
import { FONT, TITLE_FONT } from "./constants";
import { sfx } from "./audio";
import { getLocale, setLocale, type Locale } from "./i18n";

export type ButtonTheme = "primary" | "secondary" | "ghost" | "danger";

const THEMES: Record<
  ButtonTheme,
  { fill: number; hover: number; border: number; text: string; shadow: number }
> = {
  primary: { fill: 0xffa64d, hover: 0xffb86b, border: 0xa9571a, text: "#3b1c02", shadow: 0x7a3d10 },
  secondary: { fill: 0x5fd0ae, hover: 0x76dfbe, border: 0x2b8a6f, text: "#07372a", shadow: 0x186a54 },
  ghost: { fill: 0x2f4557, hover: 0x3d586d, border: 0x1b2b38, text: "#eaf6ff", shadow: 0x0e1922 },
  danger: { fill: 0xef6f6f, hover: 0xff8383, border: 0x9c3232, text: "#3c0b0b", shadow: 0x6e1d1d },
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
  const colors = THEMES[theme];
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
    bg.fillStyle(0x000000, 0.18);
    bg.fillRoundedRect(-w / 2 + 2, -h / 2 + 5, w, h, 14);
    bg.fillStyle(colors.shadow, 1);
    bg.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 14);
    bg.fillStyle(hover ? colors.hover : colors.fill, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    bg.fillStyle(0xffffff, 0.28);
    bg.fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h * 0.35, 10);
    bg.lineStyle(3, colors.border, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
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
    scene.tweens.add({ targets: container, scale: 1.035, duration: 110, ease: "Quad.out" });
  });
  container.on("pointerout", () => {
    paint(false);
    scene.tweens.add({ targets: container, scale: 1, duration: 110, ease: "Quad.out" });
  });
  container.on("pointerdown", () => {
    scene.tweens.add({ targets: container, scale: 0.97, duration: 60, ease: "Quad.out" });
  });
  container.on("pointerup", () => {
    scene.tweens.add({ targets: container, scale: 1.02, duration: 90, ease: "Quad.out" });
    sfx.play("click");
    onClick();
  });
  return container;
}

export function setButtonLabel(button: Phaser.GameObjects.Container, text: string): void {
  const target = button.getData("label") as Phaser.GameObjects.Text | undefined;
  if (target) target.setText(text);
}



export function makeLanguageSwitch(
  scene: Phaser.Scene,
  x: number,
  y: number,
  depth = 30,
): Phaser.GameObjects.Container {
  const w = 112;
  const h = 34;
  const half = w / 2;
  const segment = w / 2;
  const container = scene.add.container(x, y).setDepth(depth).setScrollFactor(0);
  const bg = scene.add.graphics();
  container.add(bg);

  const en = scene.add
    .text(-segment / 2, 0, "EN", {
      fontFamily: FONT,
      fontSize: "14px",
      fontStyle: "bold",
      color: "#dff3ff",
    })
    .setOrigin(0.5);
  const zh = scene.add
    .text(segment / 2, 0, "中文", {
      fontFamily: FONT,
      fontSize: "14px",
      fontStyle: "bold",
      color: "#dff3ff",
    })
    .setOrigin(0.5);
  container.add([en, zh]);

  const paint = (): void => {
    const active: Locale = getLocale();
    bg.clear();
    bg.fillStyle(0x0d1a24, 0.78);
    bg.fillRoundedRect(-half, -h / 2, w, h, 10);
    bg.lineStyle(2, 0xffffff, 0.18);
    bg.strokeRoundedRect(-half, -h / 2, w, h, 10);
    bg.fillStyle(0xffd88a, 0.96);
    bg.fillRoundedRect(
      active === "en" ? -half + 3 : 3,
      -h / 2 + 3,
      segment - 6,
      h - 6,
      8,
    );
    en.setColor(active === "en" ? "#3b2408" : "#dff3ff");
    zh.setColor(active === "zh-CN" ? "#3b2408" : "#dff3ff");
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
  fill = 0x203244,
  border = 0xffd88a,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics().setDepth(depth).setScrollFactor(0);
  g.fillStyle(0x0a1018, 0.35);
  g.fillRoundedRect(x - w / 2 + 4, y - h / 2 + 10, w, h, 22);
  g.fillStyle(fill, 0.97);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 22);
  g.lineStyle(3, border, 1);
  g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 22);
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

export function titleStyle(size: number, color = "#fff4d6"): Phaser.Types.GameObjects.Text.TextStyle {
  return {
    fontFamily: TITLE_FONT,
    fontSize: `${size}px`,
    fontStyle: "bold",
    color,
    stroke: "#5b2c12",
    strokeThickness: Math.max(3, Math.round(size * 0.09)),
    shadow: {
      offsetX: 0,
      offsetY: Math.round(size * 0.06),
      color: "#000000",
      blur: 0,
      fill: true,
    },
  };
}

