import Phaser from "phaser";
import { FONT, GAME_HEIGHT, GAME_WIDTH, TITLE_FONT } from "../constants";
import { LEVELS } from "../levels";
import { loadProgress, saveProgress, totalStars, type Progress } from "../progress";
import { paintBackdrop } from "../backdrop";
import { sfx } from "../audio";
import { makeButton, makeLanguageSwitch, setButtonLabel } from "../ui";
import { levelName, onLocaleChange, t } from "../i18n";

export default class LevelSelectScene extends Phaser.Scene {
  private progress: Progress = loadProgress();
  private soundButton!: Phaser.GameObjects.Container;
  private unsubscribeLocale?: () => void;

  constructor() {
    super("LevelSelectScene");
  }

  create(): void {
    this.progress = loadProgress();
    this.input.setDefaultCursor("default");
    this.unsubscribeLocale = onLocaleChange(() => this.scene.restart());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.unsubscribeLocale?.());
    this.cameras.main.setBackgroundColor("#8fd4ff");
    paintBackdrop(this, { width: GAME_WIDTH, groundY: 650, seed: 41, parallax: false, clouds: true });

    this.add
      .text(GAME_WIDTH / 2, 66, t("select.title"), {
        fontFamily: TITLE_FONT,
        fontSize: "46px",
        fontStyle: "bold",
        color: "#fff4d6",
        stroke: "#5b2c12",
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setDepth(20);

    const stars = totalStars(this.progress);
    this.add.image(GAME_WIDTH / 2 - 52, 124, "star").setScale(0.75).setDepth(20);
    this.add
      .text(GAME_WIDTH / 2 - 32, 124, t("select.stars", { stars }), {
        fontFamily: FONT,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#fff6e0",
        stroke: "#3c2a10",
        strokeThickness: 5,
      })
      .setOrigin(0, 0.5)
      .setDepth(20);

    this.add
      .text(
        GAME_WIDTH / 2,
        158,
        t("select.earn"),
        {
          fontFamily: FONT,
          fontSize: "15px",
          color: "#e4f7ff",
          stroke: "#2d4655",
          strokeThickness: 3,
        },
      )
      .setOrigin(0.5)
      .setDepth(20);

    LEVELS.forEach((level, index) => {
      const row = Math.floor(index / 5);
      const col = index % 5;
      const x = 208 + col * 216;
      const y = 270 + row * 194;
      this.createCard(level.id, x, y, index);
    });

    makeLanguageSwitch(this, 1160, 52, 30);
    makeButton(this, 100, 60, 148, 44, t("common.menu"), () => this.scene.start("MenuScene"), "ghost", 16, 30);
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
        fontSize: "15px",
        color: "#f0fbff",
        stroke: "#2d4655",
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

  private createCard(id: number, x: number, y: number, index: number): void {
    const unlocked = id <= this.progress.unlocked;
    const earned = this.progress.stars[id] ?? 0;
    const completed = earned > 0;
    const w = 196;
    const h = 162;

    const container = this.add.container(x, y).setDepth(10);
    const g = this.add.graphics();
    container.add(g);

    const paint = (hover: boolean): void => {
      g.clear();
      g.fillStyle(0x08131d, 0.24);
      g.fillRoundedRect(-w / 2 + 3, -h / 2 + 8, w, h, 16);
      g.fillStyle(unlocked ? (completed ? 0x2b4d42 : 0x25404f) : 0x1c2a34, unlocked ? 0.96 : 0.9);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
      if (unlocked) {
        g.fillStyle(0xffffff, hover ? 0.11 : 0.06);
        g.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.46, 12);
      }
      g.lineStyle(3, unlocked ? (completed ? 0xffd88a : 0x6db9d8) : 0x3b4c59, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
    };
    paint(false);

    const num = this.add
      .text(-w / 2 + 16, -h / 2 + 12, `${String(id).padStart(2, "0")}`, {
        fontFamily: FONT,
        fontSize: "18px",
        fontStyle: "bold",
        color: unlocked ? "#8fe3c4" : "#5c6d78",
      })
      .setOrigin(0, 0);
    container.add(num);

    if (unlocked) {
      const nameText = this.add
        .text(0, -14, levelName(id), {
          fontFamily: FONT,
          fontSize: "18px",
          fontStyle: "bold",
          color: "#fff6e0",
          align: "center",
          wordWrap: { width: w - 24 },
        })
        .setOrigin(0.5);
      container.add(nameText);

      for (let i = 0; i < 3; i++) {
        const star = this.add
          .image(-46 + i * 46, 40, i < earned ? "star" : "starEmpty")
          .setScale(0.82);
        container.add(star);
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
      }
    } else {
      container.add(this.add.image(0, -14, "lock").setScale(1.4));
      container.add(
        this.add
          .text(0, 26, t("select.locked"), {
            fontFamily: FONT,
            fontSize: "18px",
            fontStyle: "bold",
            color: "#7d8f9b",
          })
          .setOrigin(0.5),
      );
      container.add(
        this.add
          .text(0, 54, t("select.clearLevel", { n: id - 1 }), {
            fontFamily: FONT,
            fontSize: "12px",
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
      this.tweens.add({ targets: container, scale: 1.04, duration: 110, ease: "Quad.out" });
    });
    container.on("pointerout", () => {
      if (!unlocked) return;
      paint(false);
      this.tweens.add({ targets: container, scale: 1, duration: 110, ease: "Quad.out" });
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
      this.scene.start("GameScene", { index });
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
