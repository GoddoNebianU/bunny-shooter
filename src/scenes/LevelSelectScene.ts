import Phaser from "phaser";
import { FONT, GAME_HEIGHT, GAME_WIDTH } from "../constants";
import {
  LEVELS,
  THEME_IDS,
  TOTAL_STARS,
  chapterLevels,
  type ThemeId,
} from "../levels";
import { loadProgress, saveProgress, totalStars, type Progress } from "../progress";
import { paintBackdrop } from "../backdrop";
import { sfx } from "../audio";
import { makeButton, makeLanguageSwitch, setButtonLabel, titleStyle } from "../ui";
import { levelName, onLocaleChange, t, type MessageKey } from "../i18n";
import { THEMES, UI } from "../themes";

export default class LevelSelectScene extends Phaser.Scene {
  private progress: Progress = loadProgress();
  private activeTheme: ThemeId = "meadow";
  private hasThemeSelection = false;
  private soundButton!: Phaser.GameObjects.Container;
  private unsubscribeLocale?: () => void;

  constructor() {
    super("LevelSelectScene");
  }

  init(data: { theme?: ThemeId }): void {
    if (data?.theme && THEME_IDS.includes(data.theme)) {
      this.activeTheme = data.theme;
      this.hasThemeSelection = true;
    } else {
      this.hasThemeSelection = false;
    }
  }

  create(): void {
    this.progress = loadProgress();
    const current = LEVELS[Math.min(this.progress.unlocked, LEVELS.length) - 1];
    if (!this.hasThemeSelection) {
      this.activeTheme = current?.theme ?? "meadow";
    }
    const theme = THEMES[this.activeTheme];
    this.input.setDefaultCursor("default");
    this.unsubscribeLocale = onLocaleChange(() =>
      this.scene.restart({ theme: this.activeTheme }),
    );
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.unsubscribeLocale?.());
    this.cameras.main.setBackgroundColor("#123a4a");
    paintBackdrop(this, {
      theme,
      width: GAME_WIDTH,
      groundY: 650,
      seed: 41 + THEME_IDS.indexOf(this.activeTheme) * 17,
      parallax: false,
      clouds: false,
      celestial: false,
    });

    this.add
      .text(GAME_WIDTH / 2, 54, t("select.title"), titleStyle(44))
      .setOrigin(0.5)
      .setDepth(20);

    const stars = totalStars(this.progress);
    this.add.image(GAME_WIDTH / 2 - 76, 96, "star").setScale(0.72).setDepth(20);
    this.add
      .text(GAME_WIDTH / 2 - 56, 96, t("select.stars", { stars, total: TOTAL_STARS }), {
        fontFamily: FONT,
        fontSize: "21px",
        fontStyle: "bold",
        color: "#f7ead0",
        stroke: "#0b1b26",
        strokeThickness: 5,
      })
      .setOrigin(0, 0.5)
      .setDepth(20);

    this.add
      .text(GAME_WIDTH / 2, 128, t("select.earn"), {
        fontFamily: FONT,
        fontSize: "14px",
        color: "#e4f7ff",
        stroke: "#0b1b26",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(20);

    THEME_IDS.forEach((themeId, i) => {
      this.createChapterTab(themeId, 310 + i * 220, 180);
    });

    chapterLevels(this.activeTheme).forEach((level, index) => {
      const row = Math.floor(index / 3);
      const col = index % 3;
      this.createCard(level.id, 330 + col * 310, 300 + row * 192);
    });

    makeLanguageSwitch(this, 1160, 52, 30);
    makeButton(
      this,
      100,
      60,
      148,
      44,
      t("common.menu"),
      () => this.scene.start("MenuScene"),
      "ghost",
      16,
      30,
    );
    this.soundButton = makeButton(
      this,
      1138,
      684,
      200,
      40,
      sfx.isMuted() ? t("common.soundOff") : t("common.soundOn"),
      () => this.toggleMute(),
      "ghost",
      15,
      30,
    );

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 22, t("select.footer"), {
        fontFamily: FONT,
        fontSize: "14px",
        color: "#f0fbff",
        stroke: "#0b1b26",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.input.keyboard?.on("keydown-ESC", () => this.scene.start("MenuScene"));
    this.input.keyboard?.on("keydown-ENTER", () => {
      const index = Math.min(this.progress.unlocked, LEVELS.length) - 1;
      this.scene.start("GameScene", { index });
    });
    this.input.on("pointerdown", () => sfx.unlock());
  }

  private createChapterTab(themeId: ThemeId, x: number, y: number): void {
    const theme = THEMES[themeId];
    const w = 200;
    const h = 48;
    const active = themeId === this.activeTheme;
    const levels = chapterLevels(themeId);
    const earned = levels.reduce((sum, level) => sum + (this.progress.stars[level.id] ?? 0), 0);
    const possible = levels.length * 3;
    const container = this.add.container(x, y).setDepth(11);
    const g = this.add.graphics();
    container.add(g);

    const paint = (hover: boolean): void => {
      g.clear();
      g.fillStyle(0x050e15, 0.35);
      g.fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 12);
      g.fillStyle(active ? UI.brass : hover ? 0x25414f : 0x142a36, 0.97);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      g.lineStyle(2, active ? 0x7c5417 : 0x527183, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      g.fillStyle(theme.accent, active ? 0.9 : 0.65);
      g.fillRoundedRect(-w / 2 + 10, -h / 2 + 10, 8, h - 20, 4);
    };
    paint(false);

    container.add(
      this.add
        .text(-w / 2 + 30, -7, t(`theme.${themeId}` as MessageKey), {
          fontFamily: FONT,
          fontSize: "17px",
          fontStyle: "bold",
          color: active ? "#2a1a06" : "#f7ead0",
        })
        .setOrigin(0, 0.5),
    );
    container.add(
      this.add
        .text(w / 2 - 12, -7, `${earned}/${possible}`, {
          fontFamily: FONT,
          fontSize: "13px",
          fontStyle: "bold",
          color: active ? "#4a3311" : "#9fb6c4",
        })
        .setOrigin(1, 0.5),
    );
    container.add(
      this.add
        .text(
          -w / 2 + 30,
          12,
          `${String(levels[0]?.id ?? 0).padStart(2, "0")}–${String(
            levels[levels.length - 1]?.id ?? 0,
          ).padStart(2, "0")}`,
          {
            fontFamily: FONT,
            fontSize: "10px",
            color: active ? "#4a3311" : "#6d8a9a",
          },
        )
        .setOrigin(0, 0.5),
    );

    container.setSize(w, h);
    container.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, w, h),
      Phaser.Geom.Rectangle.Contains,
    );
    if (container.input) container.input.cursor = "pointer";
    container.on("pointerover", () => {
      if (!active) paint(true);
    });
    container.on("pointerout", () => paint(false));
    container.on("pointerup", () => {
      if (active) return;
      sfx.play("click");
      this.scene.restart({ theme: themeId });
    });
  }

  private createCard(id: number, x: number, y: number): void {
    const unlocked = id <= this.progress.unlocked;
    const earned = this.progress.stars[id] ?? 0;
    const completed = earned > 0;
    const theme = THEMES[this.activeTheme];
    const w = 286;
    const h = 172;

    const container = this.add.container(x, y).setDepth(10);
    const g = this.add.graphics();
    container.add(g);

    const paint = (hover: boolean): void => {
      g.clear();
      g.fillStyle(0x050e15, 0.3);
      g.fillRoundedRect(-w / 2 + 3, -h / 2 + 8, w, h, 16);
      g.fillStyle(unlocked ? (completed ? 0x1c3a3a : 0x16303d) : 0x101c25, unlocked ? 0.97 : 0.9);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
      if (unlocked) {
        g.fillStyle(0xffffff, hover ? 0.08 : 0.04);
        g.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.46, 12);
      }
      g.lineStyle(2.5, unlocked ? (completed ? UI.brass : theme.accent) : 0x33434e, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
    };
    paint(false);

    container.add(
      this.add
        .text(-w / 2 + 16, -h / 2 + 12, `${String(id).padStart(2, "0")}`, {
          fontFamily: FONT,
          fontSize: "17px",
          fontStyle: "bold",
          color: unlocked ? "#8fe3c4" : "#5c6d78",
        })
        .setOrigin(0, 0),
    );

    if (unlocked) {
      container.add(
        this.add
          .text(0, -18, levelName(id), {
            fontFamily: FONT,
            fontSize: "19px",
            fontStyle: "bold",
            color: "#f7ead0",
            align: "center",
            wordWrap: { width: w - 28 },
          })
          .setOrigin(0.5),
      );

      for (let i = 0; i < 3; i++) {
        container.add(
          this.add
            .image(-46 + i * 46, 40, i < earned ? "star" : "starEmpty")
            .setScale(0.78),
        );
      }

      const best = this.progress.best[id] ?? 0;
      if (best > 0) {
        container.add(
          this.add
            .text(0, 66, t("common.best", { score: best }), {
              fontFamily: FONT,
              fontSize: "12px",
              fontStyle: "bold",
              color: "#9fd8ec",
            })
            .setOrigin(0.5),
        );
      } else {
        container.add(
          this.add
            .text(0, 66, t(`theme.${this.activeTheme}` as MessageKey), {
              fontFamily: FONT,
              fontSize: "11px",
              color: "#6d8a9a",
            })
            .setOrigin(0.5)
            .setLetterSpacing(2),
        );
      }
    } else {
      container.add(this.add.image(0, -20, "lock").setScale(1.25));
      container.add(
        this.add
          .text(0, 18, t("select.locked"), {
            fontFamily: FONT,
            fontSize: "16px",
            fontStyle: "bold",
            color: "#7d8f9b",
          })
          .setOrigin(0.5),
      );
      container.add(
        this.add
          .text(0, 44, t("select.clearLevel", { n: id - 1 }), {
            fontFamily: FONT,
            fontSize: "11px",
            color: "#61727e",
          })
          .setOrigin(0.5),
      );
    }

    container.setSize(w, h);
    container.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, w, h),
      Phaser.Geom.Rectangle.Contains,
    );
    if (container.input) container.input.cursor = unlocked ? "pointer" : "default";

    container.on("pointerover", () => {
      if (!unlocked) return;
      paint(true);
      this.tweens.add({ targets: container, scale: 1.03, duration: 100, ease: "Quad.out" });
    });
    container.on("pointerout", () => {
      if (!unlocked) return;
      paint(false);
      this.tweens.add({ targets: container, scale: 1, duration: 100, ease: "Quad.out" });
    });
    container.on("pointerdown", () => {
      if (!unlocked) {
        this.tweens.add({
          targets: container,
          x: x + 6,
          duration: 45,
          yoyo: true,
          repeat: 3,
          ease: "Sine.inOut",
          onComplete: () => container.setX(x),
        });
        return;
      }
      this.tweens.add({ targets: container, scale: 0.97, duration: 60 });
    });
    container.on("pointerup", () => {
      if (!unlocked) return;
      sfx.play("click");
      this.scene.start("GameScene", { index: LEVELS.findIndex((level) => level.id === id) });
    });
  }

  private toggleMute(): void {
    const muted = !sfx.isMuted();
    sfx.setMuted(muted);
    setButtonLabel(this.soundButton, muted ? t("common.soundOff") : t("common.soundOn"));
    this.progress = { ...this.progress, muted };
    saveProgress(this.progress);
    if (!muted) sfx.play("click");
  }
}
