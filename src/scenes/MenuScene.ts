import Phaser from "phaser";
import { gsap } from "gsap";
import { clamp } from "lodash-es";
import { GAME_HEIGHT, GAME_WIDTH, FONT } from "../constants";
import { LEVELS, TOTAL_STARS } from "../levels";
import { loadProgress, saveProgress, totalBestScore, totalStars, type Progress } from "../progress";
import { paintBackdrop } from "../backdrop";
import { sfx } from "../audio";
import { makeButton, makeLanguageSwitch, setButtonLabel, titleStyle } from "../ui";
import { onLocaleChange, t } from "../i18n";
import { THEMES, UI } from "../themes";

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
    this.cameras.main.setBackgroundColor("#123a4a");
    paintBackdrop(this, {
      theme: THEMES.meadow,
      width: GAME_WIDTH,
      groundY: 604,
      seed: 23,
      parallax: false,
      sunX: 1120,
      sunY: 310,
    });

    this.drawRange();

    this.add
      .text(GAME_WIDTH / 2, 92, t("menu.kicker"), {
        fontFamily: FONT,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e6b45c",
      })
      .setOrigin(0.5)
      .setLetterSpacing(5)
      .setDepth(20);

    const title = this.add
      .text(GAME_WIDTH / 2, 156, t("menu.title"), titleStyle(80))
      .setOrigin(0.5)
      .setDepth(20);
    gsap.from(title, { y: 100, alpha: 0, duration: 0.75, ease: "back.out(1.4)" });

    this.add
      .text(GAME_WIDTH / 2, 214, t("menu.tagline"), {
        fontFamily: FONT,
        fontSize: "21px",
        fontStyle: "italic",
        color: "#d9e9df",
        stroke: "#0b1b26",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(20);

    makeButton(
      this,
      GAME_WIDTH / 2,
      326,
      340,
      66,
      t("menu.play"),
      () => this.startGame(),
      "primary",
      30,
      30,
    );
    makeButton(
      this,
      GAME_WIDTH / 2,
      406,
      340,
      54,
      t("menu.levelSelect"),
      () => this.scene.start("LevelSelectScene"),
      "secondary",
      21,
      30,
    );

    const unlockedLevel = clamp(this.progress.unlocked, 1, LEVELS.length);
    this.add
      .text(GAME_WIDTH / 2, 458, t("menu.continue", { n: unlockedLevel }), {
        fontFamily: FONT,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#bfe5f5",
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.add
      .text(
        GAME_WIDTH / 2,
        492,
        t("menu.features", { n: LEVELS.length }),
        {
          fontFamily: FONT,
          fontSize: "12px",
          fontStyle: "bold",
          color: "#e6b45c",
          stroke: "#0b1b26",
          strokeThickness: 3,
        },
      )
      .setOrigin(0.5)
      .setLetterSpacing(1)
      .setDepth(20);

    const stars = totalStars(this.progress);
    this.add.image(GAME_WIDTH - 196, 48, "star").setScale(0.85).setDepth(22);
    this.add
      .text(GAME_WIDTH - 176, 48, t("menu.stars", { stars, total: TOTAL_STARS }), {
        fontFamily: FONT,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#f7ead0",
        stroke: "#0b1b26",
        strokeThickness: 5,
      })
      .setOrigin(0, 0.5)
      .setDepth(22);

    const best = totalBestScore(this.progress);
    if (best > 0) {
      this.add
        .text(GAME_WIDTH - 34, 82, t("common.best", { score: best }), {
          fontFamily: FONT,
          fontSize: "14px",
          fontStyle: "bold",
          color: "#ffe9b8",
          stroke: "#0b1b26",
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
      .text(GAME_WIDTH / 2, 658, t("menu.controls"), {
        fontFamily: FONT,
        fontSize: "15px",
        color: "#f3fbff",
        stroke: "#0b1b26",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(22);

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 18, t("menu.footer"), {
        fontFamily: FONT,
        fontSize: "13px",
        color: "#dff3ff",
        stroke: "#0b1b26",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.input.keyboard?.on("keydown-ENTER", () => this.startGame());
    this.input.keyboard?.on("keydown-SPACE", () => this.startGame());
    this.input.on("pointerdown", () => sfx.unlock());
  }

  private drawRange(): void {
    // Fence line
    const fence = this.add.graphics().setDepth(9);
    for (let x = 120; x <= GAME_WIDTH - 80; x += 58) {
      fence.fillStyle(0x2a2018, 0.9);
      fence.fillRoundedRect(x, 548, 7, 60, 2);
      fence.fillStyle(UI.brass, 0.55);
      fence.fillRoundedRect(x, 548, 7, 4, 2);
    }
    fence.fillStyle(0x2a2018, 0.85);
    fence.fillRect(100, 566, GAME_WIDTH - 200, 4);
    fence.fillRect(100, 590, GAME_WIDTH - 200, 4);

    // Bunnies raiding the carrot sacks
    const leftBunny = this.add.image(250, 556, "bunny").setScale(2.1).setDepth(10);
    this.tweens.add({
      targets: leftBunny,
      y: 546,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
    const rightBunny = this.add.image(1030, 566, "bunny").setScale(1.65).setDepth(10);
    this.tweens.add({
      targets: rightBunny,
      y: 558,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
      delay: 260,
    });

    this.add.image(330, 606, "sack").setOrigin(0.5, 1).setScale(1.15).setDepth(11);
    this.add.image(958, 608, "sack").setOrigin(0.5, 1).setScale(0.95).setAngle(-6).setDepth(11);
    this.add
      .image(370, 604, "carrot")
      .setOrigin(0.5, 1)
      .setScale(1.3)
      .setAngle(14)
      .setDepth(11);
    this.add
      .image(900, 606, "carrot")
      .setOrigin(0.5, 1)
      .setScale(1.1)
      .setAngle(-18)
      .setDepth(11);

    // Arrows stuck in the meadow
    this.add.image(436, 590, "arrow").setOrigin(0.5, 0.5).setAngle(62).setDepth(11);
    this.add.image(864, 596, "arrow").setOrigin(0.5, 0.5).setAngle(-28).setDepth(11);
    this.add.image(520, 610, "arrow-bomb").setOrigin(0.5, 0.5).setAngle(8).setDepth(11);

    // A leaning bow, like a range marker
    const bow = this.add.graphics().setDepth(11).setPosition(760, 552);
    bow.lineStyle(8, 0x14242c, 1);
    bow.beginPath();
    bow.arc(0, 0, 58, -1.25, 1.25);
    bow.strokePath();
    bow.lineStyle(3, 0x2f9e93, 1);
    bow.beginPath();
    bow.arc(0, 0, 58, -1.18, 1.18);
    bow.strokePath();
    bow.lineStyle(2, 0xf3e8cd, 0.9);
    bow.lineBetween(18, -56, 18, 56);
    bow.fillStyle(UI.brass, 1);
    bow.fillCircle(18, 0, 4);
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
