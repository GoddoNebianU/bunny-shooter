import Phaser from "phaser";
import Matter from "matter-js";
import { gsap } from "gsap";
import { clamp } from "lodash-es";
import {
  BOW_X,
  BOW_Y,
  BUNNY_CRUSH_SPEED,
  BUNNY_FALL_SPEED,
  BUNNY_HIT_SPEED,
  BUNNY_RADIUS,
  FONT,
  GAME_HEIGHT,
  GAME_WIDTH,
  GRAVITY_STEP,
  GROUND_TOP,
  MAX_PULL,
  MAX_SPEED,
  MIN_PULL,
  MIN_SPEED,
  TITLE_FONT,
  TNT_RADIUS,
} from "../constants";
import { LEVELS, type BlockSpec, type LevelSpec, type Material } from "../levels";
import { paintBackdrop } from "../backdrop";
import { drawBlockTexture } from "../textures";
import { sfx } from "../audio";
import {
  loadProgress,
  recordResult,
  saveProgress,
  type Progress,
} from "../progress";
import {
  makeButton,
  makeLanguageSwitch,
  makeStars,
  panelGraphics,
  refreshLanguageSwitch,
  setButtonLabel,
} from "../ui";
import { levelHint, levelName, onLocaleChange, t } from "../i18n";

type MatterImage = Phaser.Physics.Matter.Image;

interface CollisionPairLike {
  bodyA: MatterJS.BodyType;
  bodyB: MatterJS.BodyType;
}

interface AimShot {
  dirX: number;
  dirY: number;
  power: number;
  speed: number;
  angle: number;
}

const HUD_BLOCK_HEIGHT = 86;

const BLOCK_DENSITY: Record<Material, number> = {
  wood: 0.004,
  stone: 0.02,
  ice: 0.0025,
  tnt: 0.006,
};

const BLOCK_HP: Record<Material, number> = {
  wood: 52,
  stone: 245,
  ice: 14,
  tnt: 1,
};

const DEBRIS_TINT: Record<Material, number[]> = {
  wood: [0xd8a05e, 0xb57a3f, 0x8f5a2b],
  stone: [0xb4bdc6, 0x8b959f, 0x6d7781],
  ice: [0xd8f8ff, 0xa7e8fa, 0x78cdec],
  tnt: [0xffb258, 0xff7a3d, 0xffd27a],
};

export default class GameScene extends Phaser.Scene {
  private levelIndex = 0;
  private level!: LevelSpec;
  private progress: Progress = loadProgress();
  private arrowsLeft = 0;
  private bunniesLeft = 0;
  private score = 0;
  private finished = false;
  private paused = false;
  private aiming = false;
  private aimPointerX = 0;
  private aimPointerY = 0;
  private aimStartX = 0;
  private aimStartY = 0;
  private activeArrows: MatterImage[] = [];
  private bunnies = new Set<MatterImage>();
  private pendingPops = new Set<MatterImage>();
  private pendingBreaks = new Set<MatterImage>();
  private pendingExplosions = new Set<MatterImage>();
  private loseTimer?: Phaser.Time.TimerEvent;
  private bowGfx!: Phaser.GameObjects.Graphics;
  private stringGfx!: Phaser.GameObjects.Graphics;
  private aimGfx!: Phaser.GameObjects.Graphics;
  private nockArrow!: Phaser.GameObjects.Image;
  private aimLabel!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private arrowsText!: Phaser.GameObjects.Text;
  private bunniesText!: Phaser.GameObjects.Text;
  private levelLabel!: Phaser.GameObjects.Text;
  private levelNameText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private soundButton!: Phaser.GameObjects.Container;
  private restartButton!: Phaser.GameObjects.Container;
  private menuButton!: Phaser.GameObjects.Container;
  private pauseButton!: Phaser.GameObjects.Container;
  private languageSwitch!: Phaser.GameObjects.Container;
  private overlay?: Phaser.GameObjects.Container;
  private overlayData?: {
    kind: "win" | "lose";
    stars: number;
    unlockedNew: boolean;
    newBest: boolean;
  };
  private pauseOverlay?: Phaser.GameObjects.Container;
  private unsubscribeLocale?: () => void;

  constructor() {
    super("GameScene");
  }

  init(data: { index?: number }): void {
    this.levelIndex = clamp(data?.index ?? 0, 0, LEVELS.length - 1);
  }

  create(): void {
    this.level = LEVELS[this.levelIndex] as LevelSpec;
    this.progress = loadProgress();
    this.arrowsLeft = this.level.arrows;
    this.bunniesLeft = this.level.bunnies.length;
    this.score = 0;
    this.finished = false;
    this.paused = false;
    this.aiming = false;
    this.activeArrows = [];
    this.bunnies = new Set();
    this.pendingPops = new Set();
    this.pendingBreaks = new Set();
    this.pendingExplosions = new Set();
    this.overlay = undefined;
    this.overlayData = undefined;
    this.pauseOverlay = undefined;
    this.loseTimer = undefined;
    this.unsubscribeLocale = onLocaleChange(() => this.applyLocale());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.unsubscribeLocale?.());

    this.matter.world.setGravity(0, 1);
    this.cameras.main.setBounds(0, 0, this.level.width, GAME_HEIGHT);
    this.cameras.main.setScroll(0, 0);
    this.cameras.main.setZoom(1);
    this.cameras.main.setBackgroundColor("#8fd4ff");

    paintBackdrop(this, {
      width: this.level.width,
      groundY: GROUND_TOP,
      seed: this.level.id * 137 + 11,
      parallax: true,
    });

    this.matter.add.rectangle(
      this.level.width / 2,
      GROUND_TOP + 220,
      this.level.width + 1600,
      440,
      { isStatic: true, friction: 0.95, restitution: 0, label: "ground" },
    );

    this.createDecor();
    this.createBow();
    this.createLevelObjects();
    this.createHud();
    this.bindInput();

    const world = this.matter.world;
    world.on("collisionstart", this.onCollisionStart, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      world.off("collisionstart", this.onCollisionStart, this);
      this.time.paused = false;
    });

    this.updateHud();
    this.time.delayedCall(500, () => this.dismissHint());
  }

  // -------------------------------------------------------------------------
  // Level construction
  // -------------------------------------------------------------------------

  private createDecor(): void {
    for (const carrot of this.level.carrots) {
      const img = this.add
        .image(carrot.x, (carrot.y ?? GROUND_TOP) + 3, "carrot")
        .setOrigin(0.5, 1)
        .setScale(1.25)
        .setDepth(5)
        .setAngle(((carrot.x * 7) % 9) - 4);
      this.tweens.add({
        targets: img,
        angle: img.angle + 3,
        duration: 1800 + (carrot.x % 500),
        yoyo: true,
        repeat: -1,
        ease: "Sine.inOut",
      });
    }
  }

  private createBow(): void {
    const stand = this.add.graphics().setDepth(4);
    stand.fillStyle(0x000000, 0.12);
    stand.fillEllipse(BOW_X + 4, GROUND_TOP - 1, 86, 14);
    stand.fillStyle(0x8b5a33, 1);
    stand.fillRoundedRect(BOW_X - 13, BOW_Y + 36, 26, GROUND_TOP - BOW_Y - 36, 7);
    stand.fillStyle(0x6d4426, 1);
    for (let y = BOW_Y + 52; y < GROUND_TOP - 8; y += 24) {
      stand.fillRect(BOW_X - 13, y, 26, 3);
    }
    stand.fillStyle(0xa97446, 1);
    stand.fillRoundedRect(BOW_X - 24, BOW_Y + 38, 48, 12, 5);

    this.bowGfx = this.add.graphics().setPosition(BOW_X, BOW_Y).setDepth(9);
    this.bowGfx.lineStyle(8, 0x7a4a26, 1);
    this.bowGfx.beginPath();
    this.bowGfx.arc(0, 0, 46, -1.14, 1.14);
    this.bowGfx.strokePath();
    this.bowGfx.lineStyle(4, 0xc98a4b, 1);
    this.bowGfx.beginPath();
    this.bowGfx.arc(0, 0, 46, -1.1, 1.1);
    this.bowGfx.strokePath();
    this.bowGfx.fillStyle(0x5c3418, 1);
    this.bowGfx.fillRoundedRect(-9, -12, 14, 24, 4);
    this.bowGfx.lineStyle(2, 0x3f2410, 1);
    for (let i = -2; i <= 2; i++) {
      this.bowGfx.lineBetween(-9, i * 4, 5, i * 4);
    }

    this.stringGfx = this.add.graphics().setPosition(BOW_X, BOW_Y).setDepth(9);
    this.drawIdleString();

    this.nockArrow = this.add
      .image(BOW_X, BOW_Y, "arrow")
      .setOrigin(0.13, 0.5)
      .setDepth(10)
      .setVisible(false);

    this.aimGfx = this.add.graphics().setDepth(19);
    this.aimLabel = this.add
      .text(BOW_X + 42, BOW_Y - 92, "", {
        fontFamily: FONT,
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fff6e0",
        stroke: "#3d2410",
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(22)
      .setVisible(false);
  }

  private drawIdleString(): void {
    this.stringGfx.clear();
    this.stringGfx.lineStyle(2, 0xf3e8cd, 0.95);
    this.stringGfx.lineBetween(20, -41, 20, 41);
    this.stringGfx.fillStyle(0xf3e8cd, 0.9);
    this.stringGfx.fillCircle(20, 0, 1.8);
  }

  private createLevelObjects(): void {
    for (const block of this.level.blocks) {
      this.spawnBlock(block);
    }
    for (const bunny of this.level.bunnies) {
      this.spawnBunny(bunny.x, bunny.y);
    }
  }

  private spawnBlock(spec: BlockSpec): void {
    const texture = drawBlockTexture(this, spec.mat, spec.w, spec.h);
    const img = this.matter.add.image(spec.x, spec.y, texture, undefined, {
      isStatic: spec.fixed === true,
      friction: spec.mat === "ice" ? 0.1 : 0.9,
      frictionStatic: spec.mat === "ice" ? 0.15 : 1.2,
      frictionAir: 0.004,
      restitution: 0.02,
      density: BLOCK_DENSITY[spec.mat],
    });
    img.setDepth(6);
    img.setData("kind", "block");
    img.setData("mat", spec.mat);
    img.setData("hp", BLOCK_HP[spec.mat]);
    img.setData("maxHp", BLOCK_HP[spec.mat]);
    img.setData("fixed", spec.fixed === true);
    img.setData("doomed", false);
    img.setData("fuse", false);

    if (spec.mat === "tnt") {
      img.setData("glow", this.time.addEvent({
        delay: 780,
        loop: true,
        callback: () => {
          if (!img.active) return;
          if (img.tintTopLeft === 0xffffff) img.clearTint();
          else img.setTint(0xffd9a0);
        },
      }));
    }
  }

  private spawnBunny(x: number, y: number): void {
    const img = this.matter.add.image(x, y, "bunny", undefined, {
      shape: { type: "circle", radius: BUNNY_RADIUS },
      friction: 0.82,
      frictionStatic: 1,
      frictionAir: 0.014,
      restitution: 0.08,
      density: 0.0018,
    });
    img.setDepth(7);
    img.setData("kind", "bunny");
    img.setData("alive", true);
    img.setData("doomed", false);
    this.bunnies.add(img);
  }

  // -------------------------------------------------------------------------
  // HUD
  // -------------------------------------------------------------------------

  private createHud(): void {
    const bar = this.add.graphics().setScrollFactor(0).setDepth(40);
    bar.fillStyle(0x10202f, 0.55);
    bar.fillRoundedRect(14, 12, 1252, 58, 18);
    bar.lineStyle(2, 0xffffff, 0.14);
    bar.strokeRoundedRect(14, 12, 1252, 58, 18);

    this.levelLabel = this.add
      .text(38, 41, t("game.level", { n: this.level.id }), {
        fontFamily: FONT,
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffd88a",
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(42);
    this.levelNameText = this.add
      .text(120, 41, levelName(this.level.id).toUpperCase(), {
        fontFamily: FONT,
        fontSize: "19px",
        fontStyle: "bold",
        color: "#fff6e0",
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(42);

    this.add
      .image(404, 41, "arrow")
      .setScale(0.68)
      .setAngle(-8)
      .setScrollFactor(0)
      .setDepth(42);
    this.arrowsText = this.add
      .text(436, 41, "", {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: "#fff6e0",
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(42);

    this.add
      .image(508, 43, "bunny")
      .setScale(0.47)
      .setScrollFactor(0)
      .setDepth(42);
    this.bunniesText = this.add
      .text(530, 41, "", {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: "#fff6e0",
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(42);

    this.scoreText = this.add
      .text(630, 41, t("game.score", { n: 0 }), {
        fontFamily: FONT,
        fontSize: "19px",
        fontStyle: "bold",
        color: "#b9e8ff",
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(42);

    this.languageSwitch = makeLanguageSwitch(this, 840, 41, 43);
    this.pauseButton = makeButton(
      this,
      946,
      41,
      74,
      34,
      t("game.pause"),
      () => this.togglePause(),
      "ghost",
      13,
      43,
    );
    this.restartButton = makeButton(
      this,
      1038,
      41,
      92,
      34,
      t("game.restart"),
      () => this.restartLevel(),
      "ghost",
      13,
      43,
    );
    this.menuButton = makeButton(
      this,
      1128,
      41,
      76,
      34,
      t("common.menu"),
      () => this.goMenu(),
      "ghost",
      13,
      43,
    );
    this.soundButton = makeButton(
      this,
      1220,
      41,
      88,
      34,
      sfx.isMuted() ? t("common.soundOff") : t("common.soundOn"),
      () => this.toggleMute(),
      "ghost",
      12,
      43,
    );

    this.hintText = this.add
      .text(GAME_WIDTH / 2, 112, levelHint(this.level.id), {
        fontFamily: FONT,
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fff6e0",
        stroke: "#2b1d0d",
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(42);

  }

  private dismissHint(): void {
    if (!this.hintText.active) return;
    this.tweens.add({
      targets: this.hintText,
      alpha: 0,
      y: this.hintText.y - 8,
      duration: 900,
      delay: 4200,
      ease: "Sine.inOut",
    });
  }

  private updateHud(): void {
    if (!this.arrowsText) return;
    this.arrowsText.setText(`× ${this.arrowsLeft}`);
    this.arrowsText.setColor(this.arrowsLeft === 0 ? "#ff9d9d" : "#fff6e0");
    this.bunniesText.setText(`× ${this.bunniesLeft}`);
    this.scoreText.setText(t("game.score", { n: this.score }));
  }

  private toggleMute(): void {
    const muted = !sfx.isMuted();
    sfx.setMuted(muted);
    setButtonLabel(this.soundButton, muted ? t("common.soundOff") : t("common.soundOn"));
    this.progress = { ...this.progress, muted };
    saveProgress(this.progress);
  }

  private applyLocale(): void {
    if (!this.level) return;
    this.levelLabel.setText(t("game.level", { n: this.level.id }));
    this.levelNameText.setText(levelName(this.level.id).toUpperCase());
    this.hintText.setText(levelHint(this.level.id));
    this.updateHud();
    setButtonLabel(this.pauseButton, t("game.pause"));
    setButtonLabel(this.restartButton, t("game.restart"));
    setButtonLabel(this.menuButton, t("common.menu"));
    setButtonLabel(
      this.soundButton,
      sfx.isMuted() ? t("common.soundOff") : t("common.soundOn"),
    );
    refreshLanguageSwitch(this.languageSwitch);

    if (this.pauseOverlay) {
      this.pauseOverlay.destroy();
      this.pauseOverlay = undefined;
      this.buildPauseOverlay();
    }
    if (this.overlay) {
      const data = this.overlayData;
      this.overlay.destroy();
      this.overlay = undefined;
      if (data) {
        this.createOverlay(data.kind, data.stars, data.unlockedNew, data.newBest, false);
      }
    }
  }

  private restartLevel(): void {
    this.time.paused = false;
    this.matter.world.resume();
    this.scene.restart({ index: this.levelIndex });
  }

  private goMenu(): void {
    this.time.paused = false;
    this.matter.world.resume();
    this.scene.start("MenuScene");
  }

  private togglePause(): void {
    if (this.paused) this.resumeGame();
    else this.pauseGame();
  }

  private pauseGame(): void {
    if (this.paused || this.finished || this.overlay) return;
    this.paused = true;
    this.aiming = false;
    this.clearAimVisuals();
    this.matter.world.pause();
    this.time.paused = true;
    this.buildPauseOverlay();
  }

  private resumeGame(): void {
    if (!this.paused) return;
    this.paused = false;
    this.pauseOverlay?.destroy();
    this.pauseOverlay = undefined;
    this.time.paused = false;
    this.matter.world.resume();
  }

  private buildPauseOverlay(): void {
    const overlay = this.add.container(0, 0).setDepth(120).setScrollFactor(0);
    this.pauseOverlay = overlay;

    const dim = this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x08121c, 0.66)
      .setScrollFactor(0)
      .setInteractive();
    overlay.add(dim);

    overlay.add(panelGraphics(this, GAME_WIDTH / 2, 368, 560, 420, 121, 0x1f3446, 0xffd88a));

    const title = this.add
      .text(GAME_WIDTH / 2, 210, t("pause.title"), {
        fontFamily: TITLE_FONT,
        fontSize: "44px",
        fontStyle: "bold",
        color: "#fff4d6",
        stroke: "#3a2412",
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setScrollFactor(0);
    overlay.add(title);

    overlay.add(
      this.add
        .text(GAME_WIDTH / 2, 262, t("pause.hint"), {
          fontFamily: FONT,
          fontSize: "18px",
          color: "#bfe5f5",
        })
        .setOrigin(0.5)
        .setScrollFactor(0),
    );

    overlay.add(
      makeButton(
        this,
        GAME_WIDTH / 2,
        330,
        260,
        56,
        t("pause.resume"),
        () => this.resumeGame(),
        "primary",
        24,
        122,
      ),
    );
    overlay.add(
      makeButton(
        this,
        GAME_WIDTH / 2,
        408,
        260,
        48,
        t("pause.restart"),
        () => this.restartLevel(),
        "ghost",
        18,
        122,
      ),
    );
    overlay.add(
      makeButton(
        this,
        GAME_WIDTH / 2,
        478,
        260,
        48,
        t("pause.menu"),
        () => this.goMenu(),
        "ghost",
        18,
        122,
      ),
    );
    overlay.add(makeLanguageSwitch(this, 858, 180, 122));

    gsap.from(overlay, { alpha: 0, duration: 0.18, ease: "power1.out" });
    title.setScale(0.88);
    gsap.to(title, { scale: 1, duration: 0.3, ease: "back.out(2)", delay: 0.04 });
  }

  // -------------------------------------------------------------------------
  // Input / aiming
  // -------------------------------------------------------------------------

  private bindInput(): void {
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => this.onPointerDown(pointer));
    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => this.onPointerMove(pointer));
    this.input.on("pointerup", (pointer: Phaser.Input.Pointer) => this.onPointerUp(pointer));
    this.input.on("pointerupoutside", (pointer: Phaser.Input.Pointer) => this.onPointerUp(pointer));

    this.input.keyboard?.on("keydown-R", () => {
      if (!this.finished) this.restartLevel();
    });
    this.input.keyboard?.on("keydown-P", () => this.togglePause());
    this.input.keyboard?.on("keydown-M", () => this.toggleMute());
    this.input.keyboard?.on("keydown-ESC", () => {
      if (this.paused) this.resumeGame();
      else if (this.overlay) this.goMenu();
      else this.pauseGame();
    });
    this.input.setDefaultCursor("crosshair");
  }

  private canAim(): boolean {
    return (
      !this.finished &&
      !this.paused &&
      !this.overlay &&
      !this.aiming &&
      this.arrowsLeft > 0 &&
      this.activeArrows.length === 0 &&
      this.cameras.main.scrollX <= 2
    );
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (pointer.rightButtonDown()) return;
    if (pointer.y < HUD_BLOCK_HEIGHT) return;
    if (this.paused || this.overlay) return;
    if (!this.canAim()) return;
    sfx.unlock();
    this.aiming = true;
    this.aimStartX = pointer.worldX;
    this.aimStartY = pointer.worldY;
    this.aimPointerX = pointer.worldX;
    this.aimPointerY = pointer.worldY;
    this.aimLabel.setVisible(true);
    this.nockArrow.setVisible(true);
    sfx.play("draw");
    this.drawAim();
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.aiming) return;
    this.aimPointerX = pointer.worldX;
    this.aimPointerY = pointer.worldY;
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.aiming) return;
    this.aimPointerX = pointer.worldX;
    this.aimPointerY = pointer.worldY;
    const shot = this.computeShot();
    const drag = Math.hypot(
      this.aimStartX - this.aimPointerX,
      this.aimStartY - this.aimPointerY,
    );
    this.aiming = false;
    this.clearAimVisuals();
    if (shot && drag > 26 && shot.power >= 0.1) this.fire(shot);
  }

  private computeShot(): AimShot | null {
    const dxRaw = this.aimStartX - this.aimPointerX;
    const dyRaw = this.aimStartY - this.aimPointerY;
    const distance = Math.hypot(dxRaw, dyRaw);
    if (distance < 4) return null;
    const power = clamp((distance - MIN_PULL) / (MAX_PULL - MIN_PULL), 0, 1);
    let dirX = dxRaw / distance;
    let dirY = dyRaw / distance;
    dirX = Math.max(dirX, 0.2);
    dirY = clamp(dirY, -0.985, 0.62);
    const len = Math.hypot(dirX, dirY) || 1;
    dirX /= len;
    dirY /= len;
    const speed = MIN_SPEED + power * (MAX_SPEED - MIN_SPEED);
    return {
      dirX,
      dirY,
      power,
      speed,
      angle: Math.atan2(dirY, dirX),
    };
  }

  private clearAimVisuals(): void {
    this.aimGfx.clear();
    this.aimLabel.setVisible(false);
    this.nockArrow.setVisible(false);
    this.drawIdleString();
  }

  private drawAim(): void {
    const shot = this.computeShot();
    this.aimGfx.clear();
    if (!shot) {
      this.aimLabel.setVisible(false);
      this.nockArrow.setVisible(false);
      this.drawIdleString();
      return;
    }
    const { dirX, dirY, power, speed, angle } = shot;
    this.aimLabel
      .setVisible(power > 0.03)
      .setText(`${Math.round(power * 100)}%`)
      .setPosition(BOW_X - dirX * 26, BOW_Y - dirY * 26 - 96)
      .setColor(power > 0.86 ? "#ffcf8a" : "#fff6e0");

    // Pulled string
    const pull = 10 + power * 34;
    const nockX = 20 - dirX * pull;
    const nockY = -dirY * pull;
    this.stringGfx.clear();
    this.stringGfx.lineStyle(2, 0xf3e8cd, 0.98);
    this.stringGfx.lineBetween(20, -41, nockX, nockY);
    this.stringGfx.lineBetween(20, 41, nockX, nockY);
    this.stringGfx.fillStyle(0xf3e8cd, 1);
    this.stringGfx.fillCircle(nockX, nockY, 2);

    this.nockArrow
      .setVisible(power > 0.03)
      .setPosition(BOW_X + nockX + dirX * 6, BOW_Y + nockY + dirY * 6)
      .setRotation(angle)
      .setScale(0.92);

    // Predicted trajectory
    let px = BOW_X + dirX * 54;
    let py = BOW_Y + dirY * 54;
    let vx = dirX * speed;
    let vy = dirY * speed;
    let dots = 0;
    for (let step = 1; step <= 210 && dots < 44; step++) {
      px += vx;
      py += vy;
      vy += GRAVITY_STEP;
      if (px > this.level.width - 4 || px < 0 || py > GROUND_TOP - 2) break;
      if (step % 5 === 0) {
        const t = dots / 44;
        this.aimGfx.fillStyle(0xffffff, 0.78 - t * 0.52);
        this.aimGfx.fillCircle(px, py, Math.max(1.3, 4.2 - t * 2.6));
        dots++;
      }
    }

    const gaugeAlpha = 0.25 + power * 0.65;
    this.aimGfx.lineStyle(5, power > 0.86 ? 0xffb04a : 0xffffff, gaugeAlpha);
    this.aimGfx.beginPath();
    this.aimGfx.arc(BOW_X, BOW_Y, 66, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * power);
    this.aimGfx.strokePath();
  }

  private fire(shot: AimShot): void {
    if (this.finished) return;
    const startX = BOW_X + shot.dirX * 54;
    const startY = BOW_Y + shot.dirY * 54;
    const arrow = this.matter.add.image(startX, startY, "arrow", undefined, {
      shape: { type: "rectangle", width: 64, height: 8 },
      collisionFilter: { category: 0x0002, mask: 0x0001 },
      frictionAir: 0.00008,
      friction: 0.7,
      restitution: 0.05,
      density: 0.004,
    });
    arrow.setDepth(10);
    arrow.setRotation(shot.angle);
    arrow.setFixedRotation();
    arrow.setVelocity(shot.dirX * shot.speed, shot.dirY * shot.speed);
    arrow.setData("kind", "arrow");
    arrow.setData("spent", false);
    arrow.setData("lastSpeed", shot.speed);
    arrow.setData("bornAt", this.time.now);
    this.activeArrows.push(arrow);
    this.arrowsLeft--;
    this.updateHud();
    this.cameras.main.stopFollow();
    this.cameras.main.startFollow(arrow, false, 0.13, 0.13);
    sfx.play("release");
    this.puff(startX, startY, [0xffffff, 0xffe6b0], 7, 110);

    this.tweens.add({
      targets: this.bowGfx,
      scaleX: 0.9,
      scaleY: 0.9,
      duration: 60,
      yoyo: true,
      ease: "Quad.out",
    });
  }

  // -------------------------------------------------------------------------
  // Frame update
  // -------------------------------------------------------------------------

  override update(): void {
    if (this.paused) return;
    this.flushQueues();
    if (this.aiming) this.drawAim();
    this.updateArrows();
  }

  private updateArrows(): void {
    for (const arrow of [...this.activeArrows]) {
      if (!arrow.active) {
        this.removeFromActive(arrow);
        continue;
      }
      if (arrow.getData("spent") === true) continue;
      const body = arrow.body as MatterJS.BodyType | null;
      if (!body) continue;
      const speed = Math.hypot(body.velocity.x, body.velocity.y);
      arrow.setData("lastSpeed", speed);
      if (speed > 0.08) {
        arrow.setRotation(Math.atan2(body.velocity.y, body.velocity.x));
      }
      if (speed < 0.35) {
        const restSince = (arrow.getData("restSince") as number | undefined) ?? 0;
        if (restSince === 0) {
          arrow.setData("restSince", this.time.now);
        } else if (this.time.now - restSince > 650) {
          this.stickArrow(arrow);
          continue;
        }
      } else {
        arrow.setData("restSince", 0);
      }
      if (
        body.position.x > this.level.width + 380 ||
        body.position.x < -380 ||
        body.position.y > 960 ||
        body.position.y < -1400
      ) {
        this.removeArrow(arrow);
        continue;
      }
      if (this.time.now - (arrow.getData("bornAt") as number) > 8000) {
        this.removeArrow(arrow);
      }
    }
    if (!this.aiming && this.activeArrows.length === 0 && !this.finished) {
      this.scheduleLose();
    }
  }

  private flushQueues(): void {
    if (this.pendingExplosions.size > 0) {
      const list = [...this.pendingExplosions];
      this.pendingExplosions.clear();
      for (const tnt of list) this.explode(tnt);
    }
    if (this.pendingPops.size > 0) {
      const list = [...this.pendingPops];
      this.pendingPops.clear();
      for (const bunny of list) this.popBunnyNow(bunny);
    }
    if (this.pendingBreaks.size > 0) {
      const list = [...this.pendingBreaks];
      this.pendingBreaks.clear();
      for (const block of list) this.breakBlockNow(block);
    }
  }

  // -------------------------------------------------------------------------
  // Collisions
  // -------------------------------------------------------------------------

  private onCollisionStart(event: { pairs: CollisionPairLike[] }): void {
    for (const pair of event.pairs) {
      const a = this.imageFromBody(pair.bodyA);
      const b = this.imageFromBody(pair.bodyB);
      const aKind = a?.getData("kind") as string | undefined;
      const bKind = b?.getData("kind") as string | undefined;
      const rel = Math.hypot(
        pair.bodyA.velocity.x - pair.bodyB.velocity.x,
        pair.bodyA.velocity.y - pair.bodyB.velocity.y,
      );

      if (aKind === "arrow" && a) this.onArrowHit(a, b, rel);
      if (bKind === "arrow" && b) this.onArrowHit(b, a, rel);
      if (aKind === "bunny" && a) this.onBunnyHit(a, b, rel);
      if (bKind === "bunny" && b) this.onBunnyHit(b, a, rel);
      if (aKind === "block" && a) this.onBlockImpact(a, rel);
      if (bKind === "block" && b) this.onBlockImpact(b, rel);
    }
  }

  private imageFromBody(body: MatterJS.BodyType): MatterImage | null {
    const holder = body as MatterJS.BodyType & {
      gameObject?: Phaser.GameObjects.GameObject;
    };
    const go = holder.gameObject;
    if (!go) return null;
    return go as MatterImage;
  }

  private onArrowHit(arrow: MatterImage, target: MatterImage | null, rel: number): void {
    if (!arrow.active || arrow.getData("spent") === true) return;
    const stored = (arrow.getData("lastSpeed") as number | undefined) ?? 0;
    const speed = Math.max(stored, rel);
    if (speed < 0.5) return;
    const kind = target?.getData("kind") as string | undefined;

    if (kind === "bunny" && target) {
      if (speed > BUNNY_HIT_SPEED) this.queuePop(target);
      return;
    }

    if (kind === "block" && target) {
      const mat = target.getData("mat") as Material;
      if (mat === "tnt") {
        this.primeTnt(target);
        this.consumeArrow(arrow);
        return;
      }
      const destroyed = this.damageBlock(target, speed * 2.4 + 8);
      if (mat === "ice") {
        sfx.play("ice", 0.95 + Math.random() * 0.15);
        if (destroyed) this.passThrough(arrow, speed);
        else this.stickArrow(arrow);
        return;
      }
      sfx.play(mat === "stone" ? "thud" : "wood", 0.95 + Math.random() * 0.12);
      if (destroyed) this.passThrough(arrow, speed);
      else this.stickArrow(arrow);
      return;
    }

    if (kind === "arrow") return;
    this.stickArrow(arrow);
    sfx.play("thud", 0.92 + Math.random() * 0.12);
  }

  private onBunnyHit(
    bunny: MatterImage,
    other: MatterImage | null,
    rel: number,
  ): void {
    if (!bunny.active || bunny.getData("doomed") === true) return;
    const otherKind = other?.getData("kind") as string | undefined;
    if (otherKind === "arrow") return;
    if (otherKind === "bunny") return;
    if (otherKind === "block" && rel > BUNNY_CRUSH_SPEED) {
      this.queuePop(bunny);
      return;
    }
    if (!other && rel > BUNNY_FALL_SPEED) {
      this.queuePop(bunny);
    }
  }

  private onBlockImpact(block: MatterImage, rel: number): void {
    if (!block.active) return;
    if (block.getData("mat") === "tnt" && rel > 3.4) {
      this.primeTnt(block);
    }
  }

  // -------------------------------------------------------------------------
  // Damage, breaking, explosions
  // -------------------------------------------------------------------------

  private damageBlock(block: MatterImage, damage: number): boolean {
    if (!block.active || block.getData("doomed") === true) return false;
    if (block.getData("mat") === "tnt") {
      this.primeTnt(block);
      return false;
    }
    const hp = (block.getData("hp") as number) - damage;
    block.setData("hp", hp);
    if (hp <= 0) {
      block.setData("doomed", true);
      this.pendingBreaks.add(block);
      return true;
    }
    block.setTint(0xffd9b0);
    this.time.delayedCall(70, () => {
      if (block.active) block.clearTint();
    });
    return false;
  }

  private primeTnt(tnt: MatterImage): void {
    if (!tnt.active || tnt.getData("fuse") === true) return;
    tnt.setData("fuse", true);
    tnt.setTint(0xffd06a);
    this.pendingExplosions.add(tnt);
  }

  private breakBlockNow(block: MatterImage): void {
    if (!block.active) return;
    const mat = block.getData("mat") as Material;
    const body = block.body as MatterJS.BodyType | null;
    const x = body?.position.x ?? block.x;
    const y = body?.position.y ?? block.y;
    block.destroy();
    this.score += 25;
    this.burst(x, y, DEBRIS_TINT[mat], mat === "stone" ? 16 : 12, mat === "ice" ? 300 : 230);
    sfx.play(mat === "ice" ? "ice" : "wood", mat === "ice" ? 1.1 : 0.85 + Math.random() * 0.2);
    this.updateHud();
  }

  private queuePop(bunny: MatterImage): void {
    if (!bunny.active || bunny.getData("doomed") === true) return;
    bunny.setData("doomed", true);
    this.pendingPops.add(bunny);
  }

  private popBunnyNow(bunny: MatterImage): void {
    if (!bunny.active) return;
    const body = bunny.body as MatterJS.BodyType | null;
    const x = body?.position.x ?? bunny.x;
    const y = body?.position.y ?? bunny.y;
    bunny.destroy();
    this.bunnies.delete(bunny);
    this.bunniesLeft = Math.max(0, this.bunniesLeft - 1);
    this.score += 100;
    this.burst(x, y, [0xff9ec4, 0xffd6e6, 0xffffff, 0xff7fae], 20, 300);
    this.dropCarrot(x, y);
    this.floatText(x, y - 16, "+100", "#ffe9a8");
    sfx.play("pop", 0.88 + Math.random() * 0.28);
    this.updateHud();
    this.checkEnd();
  }

  private explode(tnt: MatterImage): void {
    if (!tnt.active) return;
    const body = tnt.body as MatterJS.BodyType | null;
    const x = body?.position.x ?? tnt.x;
    const y = body?.position.y ?? tnt.y;
    tnt.setData("fuse", true);
    const glow = tnt.getData("glow") as Phaser.Time.TimerEvent | undefined;
    glow?.remove();
    tnt.destroy();
    this.score += 50;

    this.burst(x, y, [0xffd27a, 0xff9f45, 0xff6a3d, 0x7a3b1c], 34, 460);
    this.burst(x, y, [0xffffff, 0xffe9b0], 16, 240);
    const ring = this.add
      .circle(x, y, 16, 0xffb347, 0.55)
      .setDepth(18)
      .setScale(0.2);
    ring.setStrokeStyle(5, 0xffe6a8, 0.9);
    this.tweens.add({
      targets: ring,
      scale: TNT_RADIUS / 16,
      alpha: 0,
      duration: 420,
      ease: "Cubic.out",
      onComplete: () => ring.destroy(),
    });
    this.cameras.main.shake(280, 0.014);
    this.cameras.main.flash(160, 255, 226, 160, false);
    sfx.play("boom", 0.95 + Math.random() * 0.1);
    this.floatText(x, y - 30, t("game.boom"), "#ffd27a");
    this.updateHud();

    const bodies = this.matter.world.getAllBodies();
    for (const targetBody of bodies) {
      if (targetBody === body) continue;
      const dx = targetBody.position.x - x;
      const dy = targetBody.position.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist > TNT_RADIUS || dist < 0.001) continue;
      const falloff = 1 - dist / TNT_RADIUS;
      if (!targetBody.isStatic) {
        const nx = dx / dist;
        const ny = dy / dist;
        const strength = 0.048 * falloff * targetBody.mass;
        Matter.Body.applyForce(targetBody as unknown as Matter.Body, targetBody.position, {
          x: nx * strength,
          y: ny * strength - 0.018 * falloff * targetBody.mass,
        });
      }
      const obj = this.imageFromBody(targetBody);
      if (!obj) continue;
      const kind = obj.getData("kind") as string | undefined;
      if (kind === "bunny" && dist < TNT_RADIUS - 18) {
        this.queuePop(obj);
      } else if (kind === "block") {
        const mat = obj.getData("mat") as Material;
        if (mat === "tnt") {
          if (obj.getData("fuse") !== true && obj.getData("chain") !== true) {
            obj.setData("chain", true);
            this.time.delayedCall(90 + Math.random() * 80, () => this.primeTnt(obj));
          }
        } else {
          this.damageBlock(obj, 290 * falloff);
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // Arrow lifecycle
  // -------------------------------------------------------------------------

  private stickArrow(arrow: MatterImage): void {
    if (!arrow.active || arrow.getData("spent") === true) return;
    const body = arrow.body as MatterJS.BodyType | null;
    if (!body) return;
    const speed = Math.hypot(body.velocity.x, body.velocity.y);
    if (speed > 1.6) {
      arrow.setRotation(Math.atan2(body.velocity.y, body.velocity.x));
    }
    arrow.setData("spent", true);
    arrow.setStatic(true);
    arrow.setVelocity(0, 0);
    arrow.setAngularVelocity(0);
    this.removeFromActive(arrow);
    this.time.delayedCall(450, () => this.returnCamera());
    this.scheduleLose();
  }

  private passThrough(arrow: MatterImage, speed: number): void {
    const body = arrow.body as MatterJS.BodyType | null;
    if (!body) return;
    const angle = Math.atan2(body.velocity.y, body.velocity.x);
    const keep = Math.max(3, speed * 0.62);
    arrow.setVelocity(Math.cos(angle) * keep, Math.sin(angle) * keep);
    arrow.setData("lastSpeed", keep);
  }

  private consumeArrow(arrow: MatterImage): void {
    this.removeFromActive(arrow);
    this.cameras.main.stopFollow();
    if (arrow.active) arrow.destroy();
    this.time.delayedCall(500, () => this.returnCamera());
    this.scheduleLose();
  }

  private removeArrow(arrow: MatterImage): void {
    this.removeFromActive(arrow);
    if (arrow.active) arrow.destroy();
    this.time.delayedCall(500, () => this.returnCamera());
    this.scheduleLose();
  }

  private removeFromActive(arrow: MatterImage): void {
    const idx = this.activeArrows.indexOf(arrow);
    if (idx >= 0) this.activeArrows.splice(idx, 1);
  }

  private returnCamera(): void {
    if (this.finished || this.aiming || this.activeArrows.length > 0) return;
    const camera = this.cameras.main;
    camera.stopFollow();
    if (camera.scrollX > 4) {
      camera.pan(640, GAME_HEIGHT / 2, 450, "Sine.easeInOut");
    }
  }

  // -------------------------------------------------------------------------
  // End states
  // -------------------------------------------------------------------------

  private scheduleLose(): void {
    if (this.finished || this.loseTimer) return;
    if (this.bunniesLeft <= 0) return;
    if (this.arrowsLeft > 0 || this.activeArrows.length > 0) return;
    this.loseTimer = this.time.delayedCall(1200, () => {
      this.loseTimer = undefined;
      if (
        !this.finished &&
        this.bunniesLeft > 0 &&
        this.arrowsLeft === 0 &&
        this.activeArrows.length === 0
      ) {
        this.showLose();
      }
    });
  }

  private checkEnd(): void {
    if (this.finished) return;
    if (this.bunniesLeft <= 0) {
      this.finished = true;
      this.aiming = false;
      this.clearAimVisuals();
      this.cameras.main.stopFollow();
      this.time.delayedCall(620, () => this.showWin());
      return;
    }
    this.scheduleLose();
  }

  private starsFor(remaining: number): number {
    if (remaining >= this.level.star3) return 3;
    if (remaining >= this.level.star2) return 2;
    return 1;
  }

  private showWin(): void {
    if (this.overlay) return;
    const remaining = Math.max(0, this.arrowsLeft);
    const stars = this.starsFor(remaining);
    this.score += remaining * 50;
    const result = recordResult(this.progress, this.level.id, stars, this.score);
    this.progress = result.progress;
    this.updateHud();
    sfx.play("win");
    this.createOverlay("win", stars, result.unlockedNew, result.newBest);
  }

  private showLose(): void {
    if (this.overlay) return;
    this.finished = true;
    this.aiming = false;
    this.clearAimVisuals();
    this.cameras.main.stopFollow();
    sfx.play("lose");
    this.createOverlay("lose", 0, false, false);
  }

  private createOverlay(
    kind: "win" | "lose",
    stars: number,
    unlockedNew: boolean,
    newBest: boolean,
    animate = true,
  ): void {
    const overlay = this.add.container(0, 0).setDepth(100).setScrollFactor(0);
    this.overlay = overlay;
    this.overlayData = { kind, stars, unlockedNew, newBest };

    const dim = this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x08121c, 0.62)
      .setScrollFactor(0)
      .setInteractive();
    overlay.add(dim);

    const panel = panelGraphics(
      this,
      GAME_WIDTH / 2,
      368,
      600,
      454,
      101,
      kind === "win" ? 0x1f3446 : 0x2c2330,
      kind === "win" ? 0xffd88a : 0xf2a0a0,
    );
    overlay.add(panel);

    const titleText =
      kind === "win"
        ? this.levelIndex === LEVELS.length - 1
          ? t("game.finalTitle")
          : t("game.winTitle")
        : t("game.loseTitle");
    const title = this.add
      .text(GAME_WIDTH / 2, 196, titleText, {
          fontFamily: TITLE_FONT,
          fontSize: kind === "win" ? "46px" : "42px",
          fontStyle: "bold",
          color: kind === "win" ? "#fff4d6" : "#ffdada",
          stroke: "#3a2412",
          strokeThickness: 7,
        },
      )
      .setOrigin(0.5)
      .setScrollFactor(0);
    overlay.add(title);

    const subtitle = this.add
      .text(
        GAME_WIDTH / 2,
        244,
        kind === "win"
          ? t("game.winSubtitle", { name: levelName(this.level.id), score: this.score })
          : t(
              this.bunniesLeft === 1 ? "game.loseSubtitleOne" : "game.loseSubtitleMany",
              { n: this.bunniesLeft },
            ),
        {
          fontFamily: FONT,
          fontSize: "19px",
          color: kind === "win" ? "#bfe5f5" : "#e7c6c6",
        },
      )
      .setOrigin(0.5)
      .setScrollFactor(0);
    overlay.add(subtitle);

    if (kind === "win") {
      const starsRow = makeStars(this, GAME_WIDTH / 2, 316, stars, 1.9, 76, 102);
      overlay.add(starsRow);
      starsRow.list.forEach((child, i) => {
        const star = child as Phaser.GameObjects.Image;
        if (i < stars && animate) {
          star.setScale(0);
          gsap.to(star, {
            scale: 1.9,
            duration: 0.38,
            delay: 0.18 + i * 0.18,
            ease: "back.out(2)",
            onStart: () => sfx.play("star"),
          });
        } else {
          star.setScale(1.9);
        }
      });

      const scoreLine = this.add
        .text(
          GAME_WIDTH / 2,
          386,
          t("game.arrowsLeftScore", { arrows: this.arrowsLeft, score: this.score }),
          {
            fontFamily: FONT,
            fontSize: "21px",
            fontStyle: "bold",
            color: "#ffe9b8",
          },
        )
        .setOrigin(0.5)
        .setScrollFactor(0);
      overlay.add(scoreLine);

      if (unlockedNew && this.levelIndex < LEVELS.length - 1) {
        const unlocked = this.add
          .text(GAME_WIDTH / 2, 420, t("game.newLevel"), {
            fontFamily: FONT,
            fontSize: "16px",
            fontStyle: "bold",
            color: "#7fe3c2",
          })
          .setOrigin(0.5)
          .setScrollFactor(0);
        overlay.add(unlocked);
      } else if (newBest) {
        const best = this.add
          .text(GAME_WIDTH / 2, 420, t("game.newBest"), {
            fontFamily: FONT,
            fontSize: "16px",
            fontStyle: "bold",
            color: "#7fe3c2",
          })
          .setOrigin(0.5)
          .setScrollFactor(0);
        overlay.add(best);
      }

      const last = this.levelIndex === LEVELS.length - 1;
      const nextLabel = last ? t("game.levelSelect") : t("game.nextLevel");
      overlay.add(
        makeButton(
          this,
          GAME_WIDTH / 2,
          472,
          260,
          58,
          nextLabel,
          () => {
            if (last) this.scene.start("LevelSelectScene");
            else this.scene.restart({ index: this.levelIndex + 1 });
          },
          "primary",
          24,
          103,
        ),
      );
      overlay.add(
        makeButton(
          this,
          548,
          552,
          132,
          44,
          t("game.replay"),
          () => this.restartLevel(),
          "ghost",
          16,
          103,
        ),
      );
      overlay.add(
        makeButton(
          this,
          732,
          552,
          132,
          44,
          t("common.menu"),
          () => this.goMenu(),
          "ghost",
          16,
          103,
        ),
      );
    } else {
      const scoreLine = this.add
        .text(GAME_WIDTH / 2, 330, t("game.scoreOnly", { score: this.score }), {
          fontFamily: FONT,
          fontSize: "22px",
          fontStyle: "bold",
          color: "#ffe9b8",
        })
        .setOrigin(0.5)
        .setScrollFactor(0);
      overlay.add(scoreLine);

      overlay.add(
        makeButton(
          this,
          GAME_WIDTH / 2,
          434,
          260,
          58,
          t("game.tryAgain"),
          () => this.restartLevel(),
          "primary",
          24,
          103,
        ),
      );
      overlay.add(
        makeButton(
          this,
          GAME_WIDTH / 2,
          514,
          260,
          46,
          t("game.levelSelect"),
          () => this.scene.start("LevelSelectScene"),
          "ghost",
          18,
          103,
        ),
      );
    }

    overlay.add(makeLanguageSwitch(this, 880, 552, 104));

    if (animate) {
      gsap.from(overlay, {
        alpha: 0,
        duration: 0.22,
        ease: "power1.out",
      });
      title.setScale(0.85);
      gsap.to(title, { scale: 1, duration: 0.35, ease: "back.out(2)", delay: 0.05 });
    } else {
      title.setScale(1);
    }
  }

  // -------------------------------------------------------------------------
  // Effects
  // -------------------------------------------------------------------------

  private burst(x: number, y: number, tints: number[], count: number, speed: number): void {
    const emitter = this.add.particles(x, y, "particle", {
      emitting: false,
      speed: { min: 50, max: speed },
      angle: { min: 0, max: 360 },
      scale: { start: 1.1, end: 0 },
      lifespan: { min: 260, max: 780 },
      gravityY: 620,
      tint: tints,
      rotate: { min: 0, max: 360 },
    });
    emitter.setDepth(20);
    emitter.explode(count);
    this.time.delayedCall(1000, () => emitter.destroy());
  }

  private puff(x: number, y: number, tints: number[], count: number, speed: number): void {
    const emitter = this.add.particles(x, y, "particle", {
      emitting: false,
      speed: { min: 20, max: speed },
      angle: { min: -40, max: 40 },
      scale: { start: 0.9, end: 0 },
      lifespan: { min: 180, max: 420 },
      tint: tints,
    });
    emitter.setDepth(20);
    emitter.explode(count);
    this.time.delayedCall(600, () => emitter.destroy());
  }

  private dropCarrot(x: number, y: number): void {
    const carrot = this.add
      .image(x, y, "carrot")
      .setOrigin(0.5, 1)
      .setScale(1.25)
      .setDepth(21);
    this.tweens.add({
      targets: carrot,
      y: y - 46,
      angle: 160,
      alpha: 0,
      duration: 760,
      ease: "Cubic.out",
      onComplete: () => carrot.destroy(),
    });
  }

  private floatText(x: number, y: number, text: string, color: string): void {
    const labelText = this.add
      .text(x, y, text, {
        fontFamily: FONT,
        fontSize: "26px",
        fontStyle: "bold",
        color,
        stroke: "#35230f",
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(30);
    gsap.to(labelText, {
      y: y - 58,
      alpha: 0,
      duration: 0.95,
      ease: "power1.out",
      onComplete: () => labelText.destroy(),
    });
  }
}
