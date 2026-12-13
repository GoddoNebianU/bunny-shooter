import Phaser from "phaser";
import { gsap } from "gsap";
import { clamp } from "lodash-es";
import { GAME_HEIGHT, GAME_WIDTH, FONT } from "../constants";
import { LEVELS } from "../levels";
import { loadProgress, saveProgress, totalBestScore, totalStars, type Progress } from "../progress";
import { paintBackdrop } from "../backdrop";
import { sfx } from "../audio";
import { makeButton, makeLanguageSwitch, setButtonLabel, titleStyle } from "../ui";
import { onLocaleChange, t } from "../i18n";

export default class MenuScene extends Phaser.Scene {
  private progress: Progress = loadProgress();
  private soundButton!: Phaser.GameObjects.Container;
  private unsubscribeLocale?: () => void;

  constructor() {
    super("MenuScene");
  }

  create(): void {
    this.progress = loadProgress();
    this.input.setDefaultCursor("default");
    this.unsubscribeLocale = onLocaleChange(() => this.scene.restart());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.unsubscribeLocale?.());
    this.cameras.main.setBackgroundColor("#8fd4ff");
    paintBackdrop(this, {
      width: GAME_WIDTH,
      groundY: 604,
      seed: 23,
      parallax: false,
      sunX: 1150,
      sunY: 300,
    });

    this.add
      .text(GAME_WIDTH / 2, 222, t("menu.tagline"), {
        fontFamily: FONT,
        fontSize: "24px",
        fontStyle: "italic",
        color: "#31505f",
        stroke: "#d9f4ff",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(20);

    const title = this.add
      .text(GAME_WIDTH / 2, 138, t("menu.title"), titleStyle(88))
      .setOrigin(0.5)
      .setDepth(20);
    gsap.from(title, { y: 82, alpha: 0, duration: 0.75, ease: "back.out(1.4)" });

    // Meadow squatters
    const leftBunny = this.add.image(232, 518, "bunny").setScale(2.4).setDepth(10);
    this.tweens.add({
      targets: leftBunny,
      y: 508,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
    const rightBunny = this.add.image(1052, 539, "bunny").setScale(1.8).setDepth(10);
    this.tweens.add({
      targets: rightBunny,
      y: 532,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
      delay: 260,
    });
    this.add
      .image(301, 590, "carrot")
      .setOrigin(0.5, 1)
      .setScale(1.6)
      .setAngle(9)
      .setDepth(11);
    this.add
      .image(980, 590, "carrot")
      .setOrigin(0.5, 1)
      .setScale(1.35)
      .setAngle(-14)
      .setDepth(11);
    this.add.image(404, 594, "arrow").setOrigin(0.5, 0.5).setAngle(58).setDepth(11);
    this.add.image(848, 600, "arrow").setOrigin(0.5, 0.5).setAngle(-24).setDepth(11);

    makeButton(
      this,
      GAME_WIDTH / 2,
      360,
      320,
      70,
      t("menu.play"),
      () => this.startGame(),
      "primary",
      32,
      30,
    );
    makeButton(
      this,
      GAME_WIDTH / 2,
      448,
      320,
      56,
      t("menu.levelSelect"),
      () => this.scene.start("LevelSelectScene"),
      "secondary",
      21,
      30,
    );

    const unlockedLevel = clamp(this.progress.unlocked, 1, LEVELS.length);
    this.add
      .text(GAME_WIDTH / 2, 506, t("menu.continue", { n: unlockedLevel }), {
        fontFamily: FONT,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#27414f",
      })
      .setOrigin(0.5)
      .setDepth(20);

    const stars = totalStars(this.progress);
    this.add
      .image(GAME_WIDTH - 128, 48, "star")
      .setScale(0.9)
      .setDepth(22);
    this.add
      .text(GAME_WIDTH - 106, 48, `${stars} / 30`, {
        fontFamily: FONT,
        fontSize: "24px",
        fontStyle: "bold",
        color: "#fff6e0",
        stroke: "#3c2a10",
        strokeThickness: 5,
      })
      .setOrigin(0, 0.5)
      .setDepth(22);

    const best = totalBestScore(this.progress);
    if (best > 0) {
      this.add
        .text(GAME_WIDTH - 34, 84, t("common.best", { score: best }), {
          fontFamily: FONT,
          fontSize: "15px",
          fontStyle: "bold",
          color: "#ffe9b8",
          stroke: "#3c2a10",
          strokeThickness: 4,
        })
        .setOrigin(1, 0.5)
        .setDepth(22);
    }

    makeLanguageSwitch(this, 112, 50, 30);

    this.soundButton = makeButton(
      this,
      1138,
      682,
      200,
      40,
      sfx.isMuted() ? t("common.soundOff") : t("common.soundOn"),
      () => this.toggleMute(),
      "ghost",
      15,
      30,
    );

    this.add
      .text(
        GAME_WIDTH / 2,
        678,
        t("menu.controls"),
        {
          fontFamily: FONT,
          fontSize: "16px",
          color: "#f3fbff",
          stroke: "#263c49",
          strokeThickness: 4,
        },
      )
      .setOrigin(0.5)
      .setDepth(22);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 14, t("menu.footer"), {
        fontFamily: FONT,
        fontSize: "12px",
        color: "#dff3ff",
        stroke: "#2a4150",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.input.keyboard?.on("keydown-ENTER", () => this.startGame());
    this.input.keyboard?.on("keydown-SPACE", () => this.startGame());
    this.input.on("pointerdown", () => sfx.unlock());
  }

  private startGame(): void {
    const index = clamp(this.progress.unlocked - 1, 0, LEVELS.length - 1);
    this.scene.start("GameScene", { index });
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

