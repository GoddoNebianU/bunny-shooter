import Phaser from "phaser";
import Matter from "matter-js";
import { gsap } from "gsap";
import { clamp } from "lodash-es";
import {
  BOMB_RADIUS,
  BOUNCY_RESTITUTION,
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
  MAX_RICOCHETS,
  MAX_SPEED,
  METAL_RESTITUTION,
  MIN_PULL,
  MIN_SPEED,
  TITLE_FONT,
  TNT_RADIUS,
} from "../constants";
import {
  LEVELS,
  type BlockSpec,
  type LevelSpec,
  type Material,
  type ProjectileType,
  type Quiver,
} from "../levels";
import { THEMES, UI, type ThemeSpec } from "../themes";
import { paintBackdrop } from "../backdrop";
import { drawBlockTexture, projectileIcon, projectileTexture } from "../textures";
import { sfx } from "../audio";
import { loadProgress, recordResult, saveProgress, type Progress } from "../progress";
import {
  makeButton,
  makeIconButton,
  makeLanguageSwitch,
  makeStars,
  panelGraphics,
  refreshLanguageSwitch,
  setIconButton,
} from "../ui";
import { levelHint, levelName, onLocaleChange, t } from "../i18n";
import {
  nextAvailable,
  quiverTotal,
  starsFor as computeStars,
  PROJECTILE_ORDER,
} from "../game/scoring";
import { blastForce, insideBlastCore } from "../game/blast";
import { angleDegrees, reflectVelocity, type Vec2 } from "../game/reflection";
import { rayPolygon } from "../game/ray";

type MatterImage = Phaser.Physics.Matter.Image;

interface PairLike {
  bodyA: MatterJS.BodyType;
  bodyB: MatterJS.BodyType;
  collision?: {
    normal: Vec2;
    supports?: Vec2[];
  };
}

interface AimShot {
  dirX: number;
  dirY: number;
  power: number;
  speed: number;
  angle: number;
}

interface PendingBounce {
  shot: MatterImage;
  vx: number;
  vy: number;
  nx: number;
  ny: number;
  restitution: number;
  x: number;
  y: number;
  metallic: boolean;
}

interface QuiverChip {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  count: Phaser.GameObjects.Text;
  icon: Phaser.GameObjects.Image;
}

interface Solid {
  vertices: Vec2[];
  metal: boolean;
}

const HUD_BLOCK_HEIGHT = 84;

const BLOCK_DENSITY: Record<Material, number> = {
  wood: 0.004,
  stone: 0.02,
  ice: 0.0025,
  tnt: 0.006,
  metal: 0.02,
};

const BLOCK_HP: Record<Material, number> = {
  wood: 52,
  stone: 245,
  ice: 14,
  tnt: 1,
  metal: 9999,
};

const DEBRIS_TINT: Record<Material, number[]> = {
  wood: [0xd8a05e, 0xb57a3f, 0x8f5a2b],
  stone: [0xb4bdc6, 0x8b959f, 0x6d7781],
  ice: [0xd8f8ff, 0xa7e8fa, 0x78cdec],
  tnt: [0xffb258, 0xff7a3d, 0xffd27a],
  metal: [0xd7e6f0, 0x8fa3b4, 0xe6b45c],
};

const CHIP_X: Record<ProjectileType, number> = {
  arrow: 386,
  bomb: 480,
  bouncy: 574,
};

export default class GameScene extends Phaser.Scene {
  private levelIndex = 0;
  private level!: LevelSpec;
  private theme!: ThemeSpec;
  private progress: Progress = loadProgress();
  private quiver: Quiver = { arrow: 0, bomb: 0, bouncy: 0 };
  private selected: ProjectileType = "arrow";
  private bunniesLeft = 0;
  private score = 0;
  private finished = false;
  private paused = false;
  private aiming = false;
  private aimPointerX = 0;
  private aimPointerY = 0;
  private aimStartX = 0;
  private aimStartY = 0;
  private activeShots: MatterImage[] = [];
  private blocks: MatterImage[] = [];
  private bunnies = new Set<MatterImage>();
  private pendingPops = new Set<MatterImage>();
  private pendingBreaks = new Set<MatterImage>();
  private pendingExplosions = new Set<MatterImage>();
  private pendingDetonations = new Set<MatterImage>();
  private pendingBounces: PendingBounce[] = [];
  private loseTimer?: Phaser.Time.TimerEvent;
  private bowGfx!: Phaser.GameObjects.Graphics;
  private stringGfx!: Phaser.GameObjects.Graphics;
  private aimGfx!: Phaser.GameObjects.Graphics;
  private nockArrow!: Phaser.GameObjects.Image;
  private aimLabel!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private bunniesText!: Phaser.GameObjects.Text;
  private levelLabel!: Phaser.GameObjects.Text;
  private levelNameText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private soundButton!: Phaser.GameObjects.Container;
  private languageSwitch!: Phaser.GameObjects.Container;
  private quiverChips = new Map<ProjectileType, QuiverChip>();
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
    this.theme = THEMES[this.level.theme];
    this.progress = loadProgress();
    this.quiver = { ...this.level.quiver };
    this.selected = nextAvailable(this.quiver, "arrow");
    this.bunniesLeft = this.level.bunnies.length;
    this.score = 0;
    this.finished = false;
    this.paused = false;
    this.aiming = false;
    this.activeShots = [];
    this.blocks = [];
    this.bunnies = new Set();
    this.pendingPops = new Set();
    this.pendingBreaks = new Set();
    this.pendingExplosions = new Set();
    this.pendingDetonations = new Set();
    this.pendingBounces = [];
    this.quiverChips = new Map();
    this.overlay = undefined;
    this.overlayData = undefined;
    this.pauseOverlay = undefined;
    this.loseTimer = undefined;
    this.unsubscribeLocale = onLocaleChange(() => this.applyLocale());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.cameras?.main?.stopFollow();
      for (const shot of [...this.activeShots]) {
        const trail = shot.getData("trail") as
          | Phaser.GameObjects.Particles.ParticleEmitter
          | undefined;
        trail?.destroy();
        if (shot.active) shot.destroy();
      }
      this.activeShots = [];
      this.unsubscribeLocale?.();
    });

    this.matter.world.setGravity(0, 1);
    this.cameras.main.setBounds(0, 0, this.level.width, GAME_HEIGHT);
    this.cameras.main.setScroll(0, 0);
    this.cameras.main.setZoom(1);
    this.cameras.main.setBackgroundColor(Phaser.Display.Color.IntegerToColor(this.theme.hills[2]).rgba);

    paintBackdrop(this, {
      theme: this.theme,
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
    stand.fillStyle(0x000000, 0.28);
    stand.fillEllipse(BOW_X + 4, GROUND_TOP - 1, 90, 14);
    stand.fillStyle(0x2a2018, 1);
    stand.fillRoundedRect(BOW_X - 12, BOW_Y + 36, 24, GROUND_TOP - BOW_Y - 36, 6);
    stand.fillStyle(0x3f3122, 1);
    for (let y = BOW_Y + 52; y < GROUND_TOP - 8; y += 24) {
      stand.fillRect(BOW_X - 12, y, 24, 3);
    }
    stand.fillStyle(UI.brass, 0.9);
    stand.fillRoundedRect(BOW_X - 20, BOW_Y + 38, 40, 8, 3);
    stand.fillRoundedRect(BOW_X - 8, GROUND_TOP - 30, 16, 6, 2);

    this.bowGfx = this.add.graphics().setPosition(BOW_X, BOW_Y).setDepth(9);
    this.bowGfx.lineStyle(9, 0x14242c, 1);
    this.bowGfx.beginPath();
    this.bowGfx.arc(0, 0, 46, -1.16, 1.16);
    this.bowGfx.strokePath();
    this.bowGfx.lineStyle(4, 0x2f9e93, 1);
    this.bowGfx.beginPath();
    this.bowGfx.arc(0, 0, 46, -1.1, 1.1);
    this.bowGfx.strokePath();
    this.bowGfx.lineStyle(2, UI.brass, 0.85);
    this.bowGfx.beginPath();
    this.bowGfx.arc(0, 0, 50, -1.12, 1.12);
    this.bowGfx.strokePath();
    this.bowGfx.lineStyle(7, 0x14242c, 1);
    this.bowGfx.lineBetween(18, -40, 18, -13);
    this.bowGfx.lineBetween(18, 13, 18, 40);
    this.bowGfx.fillStyle(0x0e1c24, 1);
    this.bowGfx.fillRoundedRect(10, -14, 16, 28, 4);
    this.bowGfx.fillStyle(UI.brass, 0.95);
    this.bowGfx.fillRoundedRect(11, -3.5, 14, 7, 3);
    this.bowGfx.fillStyle(0xf7ead0, 0.35);
    this.bowGfx.fillRoundedRect(12, -2.5, 12, 1.4, 0.7);

    this.stringGfx = this.add.graphics().setPosition(BOW_X, BOW_Y).setDepth(9);
    this.drawIdleString();

    this.nockArrow = this.add
      .image(BOW_X, BOW_Y, projectileTexture(this.selected))
      .setOrigin(0.15, 0.5)
      .setDepth(10)
      .setVisible(false);

    this.aimGfx = this.add.graphics().setDepth(19);
    this.aimLabel = this.add
      .text(BOW_X + 42, BOW_Y - 96, "", {
        fontFamily: FONT,
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f7ead0",
        stroke: "#0b1b26",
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
    const texture = drawBlockTexture(this, this.theme, spec.mat, spec.w, spec.h);
    const metal = spec.mat === "metal";
    const img = this.matter.add.image(spec.x, spec.y, texture, undefined, {
      isStatic: spec.fixed === true,
      friction: spec.mat === "ice" ? 0.08 : metal ? 0.01 : 0.9,
      frictionStatic: spec.mat === "ice" ? 0.15 : metal ? 0.01 : 1.2,
      frictionAir: 0.004,
      restitution: metal ? METAL_RESTITUTION : 0.02,
      density: BLOCK_DENSITY[spec.mat],
    });
    img.setDepth(6);
    if (spec.angle !== undefined) {
      img.setRotation(spec.angle);
      const body = img.body as MatterJS.BodyType | null;
      if (body) Matter.Body.setAngle(body as unknown as Matter.Body, spec.angle);
    }
    img.setData("kind", "block");
    img.setData("mat", spec.mat);
    img.setData("hp", BLOCK_HP[spec.mat]);
    img.setData("maxHp", BLOCK_HP[spec.mat]);
    img.setData("fixed", spec.fixed === true);
    img.setData("doomed", false);
    img.setData("fuse", false);
    this.blocks.push(img);

    if (spec.mat === "tnt") {
      img.setData(
        "glow",
        this.time.addEvent({
          delay: 780,
          loop: true,
          callback: () => {
            if (!img.active) return;
            if (img.tintTopLeft === 0xffffff) img.setTint(0xffd9a0);
            else img.clearTint();
          },
        }),
      );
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
    bar.fillStyle(0x050e15, 0.35);
    bar.fillRoundedRect(16, 16, 1252, 58, 16);
    bar.fillStyle(0x0b1c27, 0.82);
    bar.fillRoundedRect(14, 12, 1252, 58, 16);
    bar.lineStyle(1.6, 0x527183, 0.6);
    bar.strokeRoundedRect(14, 12, 1252, 58, 16);
    bar.fillStyle(UI.brass, 0.85);
    bar.fillRoundedRect(14, 66, 1252, 3, 1.5);

    this.levelLabel = this.add
      .text(36, 41, t("game.level", { n: this.level.id }), {
        fontFamily: FONT,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e6b45c",
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(42);
    this.levelNameText = this.add
      .text(108, 41, levelName(this.level.id).toUpperCase(), {
        fontFamily: FONT,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#f7ead0",
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(42);

    for (const type of PROJECTILE_ORDER) {
      this.quiverChips.set(type, this.createQuiverChip(type, CHIP_X[type], 41));
    }

    this.add
      .image(658, 44, "bunny")
      .setScale(0.46)
      .setScrollFactor(0)
      .setDepth(42);
    this.bunniesText = this.add
      .text(680, 41, "", {
        fontFamily: FONT,
        fontSize: "21px",
        fontStyle: "bold",
        color: "#f7ead0",
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(42);

    this.scoreText = this.add
      .text(742, 41, t("game.score", { n: 0 }), {
        fontFamily: FONT,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#9fd8ec",
      })
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(42);

    this.languageSwitch = makeLanguageSwitch(this, 925, 41, 43);
    makeIconButton(this, 1012, 41, 54, 40, "pause", () => this.togglePause(), 43);
    makeIconButton(this, 1074, 41, 54, 40, "restart", () => this.restartLevel(), 43);
    makeIconButton(this, 1136, 41, 54, 40, "menu", () => this.goMenu(), 43);
    this.soundButton = makeIconButton(
      this,
      1198,
      41,
      54,
      40,
      sfx.isMuted() ? "soundOff" : "sound",
      () => this.toggleMute(),
      43,
    );

    this.hintText = this.add
      .text(GAME_WIDTH / 2, 108, levelHint(this.level.id), {
        fontFamily: FONT,
        fontSize: "19px",
        fontStyle: "bold",
        color: "#f7ead0",
        stroke: "#0b1b26",
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(42);
  }

  private createQuiverChip(
    type: ProjectileType,
    x: number,
    y: number,
  ): QuiverChip {
    const container = this.add.container(x, y).setScrollFactor(0).setDepth(42);
    const bg = this.add.graphics();
    const icon = this.add.image(-26, 0, projectileIcon(type)).setScale(0.95);
    const count = this.add
      .text(6, 0, "", {
        fontFamily: FONT,
        fontSize: "19px",
        fontStyle: "bold",
        color: "#f7ead0",
      })
      .setOrigin(0, 0.5);
    container.add([bg, icon, count]);
    container.setSize(88, 44);
    container.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, 88, 44),
      Phaser.Geom.Rectangle.Contains,
    );
    if (container.input) container.input.cursor = "pointer";
    container.on("pointerup", () => this.selectProjectile(type));
    return { container, bg, count, icon };
  }

  private paintQuiverChips(): void {
    for (const type of PROJECTILE_ORDER) {
      const chip = this.quiverChips.get(type);
      if (!chip) continue;
      const count = this.quiver[type];
      const active = this.selected === type;
      chip.bg.clear();
      chip.bg.fillStyle(0x060f16, 0.35);
      chip.bg.fillRoundedRect(-42, -19, 88, 44, 10);
      chip.bg.fillStyle(active ? 0x27414f : 0x122630, 0.96);
      chip.bg.fillRoundedRect(-44, -22, 88, 44, 10);
      chip.bg.lineStyle(active ? 2.4 : 1.2, active ? UI.brass : 0x3d5a6b, active ? 1 : 0.7);
      chip.bg.strokeRoundedRect(-44, -22, 88, 44, 10);
      chip.count.setText(`× ${count}`);
      chip.count.setColor(count === 0 ? "#8fa8b5" : "#f7ead0");
      chip.icon.setAlpha(count === 0 ? 0.7 : 1);
      chip.container.setAlpha(count === 0 ? 0.88 : 1);
    }
  }

  private selectProjectile(type: ProjectileType): void {
    if (this.quiver[type] <= 0 || this.aiming || this.finished || this.paused || this.overlay) {
      return;
    }
    this.selected = type;
    this.nockArrow.setTexture(projectileTexture(type));
    this.paintQuiverChips();
    if (this.aiming) this.drawAim();
    sfx.play("click");
  }

  private dismissHint(): void {
    if (!this.hintText.active) return;
    this.tweens.add({
      targets: this.hintText,
      alpha: 0,
      y: this.hintText.y - 8,
      duration: 900,
      delay: 4600,
      ease: "Sine.inOut",
    });
  }

  private updateHud(): void {
    if (!this.bunniesText) return;
    this.paintQuiverChips();
    this.bunniesText.setText(`× ${this.bunniesLeft}`);
    this.scoreText.setText(t("game.score", { n: this.score }));
  }

  private toggleMute(): void {
    const muted = !sfx.isMuted();
    sfx.setMuted(muted);
    setIconButton(this.soundButton, muted ? "soundOff" : "sound");
    this.progress = { ...this.progress, muted };
    saveProgress(this.progress);
  }

  private applyLocale(): void {
    if (!this.level) return;
    this.levelLabel.setText(t("game.level", { n: this.level.id }));
    this.levelNameText.setText(levelName(this.level.id).toUpperCase());
    this.hintText.setText(levelHint(this.level.id));
    refreshLanguageSwitch(this.languageSwitch);
    this.updateHud();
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
    this.cameras.main.stopFollow();
    this.time.paused = false;
    this.matter.world.resume();
    this.scene.restart({ index: this.levelIndex });
  }

  private goMenu(): void {
    this.cameras.main.stopFollow();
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
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x02080c, 0.7)
      .setScrollFactor(0)
      .setInteractive();
    overlay.add(dim);

    overlay.add(panelGraphics(this, GAME_WIDTH / 2, 372, 620, 486, 121, UI.panel, UI.brass));

    const title = this.add
      .text(GAME_WIDTH / 2, 196, t("pause.title"), {
        fontFamily: TITLE_FONT,
        fontSize: "46px",
        fontStyle: "bold",
        color: "#f7ead0",
        stroke: "#0b1b26",
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setScrollFactor(0);
    overlay.add(title);

    overlay.add(
      this.add
        .text(GAME_WIDTH / 2, 244, levelName(this.level.id), {
          fontFamily: FONT,
          fontSize: "18px",
          color: "#e6b45c",
        })
        .setOrigin(0.5)
        .setScrollFactor(0),
    );
    overlay.add(
      this.add
        .text(GAME_WIDTH / 2, 274, t("pause.controls"), {
          fontFamily: FONT,
          fontSize: "15px",
          color: "#bfe5f5",
        })
        .setOrigin(0.5)
        .setScrollFactor(0),
    );
    overlay.add(
      this.add
        .text(GAME_WIDTH / 2, 298, t("pause.hint"), {
          fontFamily: FONT,
          fontSize: "14px",
          color: "#8fa8b5",
        })
        .setOrigin(0.5)
        .setScrollFactor(0),
    );

    overlay.add(
      makeButton(
        this,
        GAME_WIDTH / 2,
        354,
        280,
        54,
        t("pause.resume"),
        () => this.resumeGame(),
        "primary",
        23,
        122,
      ),
    );
    overlay.add(
      makeButton(
        this,
        GAME_WIDTH / 2,
        424,
        280,
        46,
        t("pause.restart"),
        () => this.restartLevel(),
        "ghost",
        17,
        122,
      ),
    );
    overlay.add(
      makeButton(
        this,
        GAME_WIDTH / 2,
        488,
        280,
        46,
        t("pause.menu"),
        () => this.goMenu(),
        "ghost",
        17,
        122,
      ),
    );
    overlay.add(makeLanguageSwitch(this, 874, 150, 122));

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
    this.input.keyboard?.on("keydown-ONE", () => this.selectProjectile("arrow"));
    this.input.keyboard?.on("keydown-TWO", () => this.selectProjectile("bomb"));
    this.input.keyboard?.on("keydown-THREE", () => this.selectProjectile("bouncy"));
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
      quiverTotal(this.quiver) > 0 &&
      this.cameras.main.scrollX <= 2
    );
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (pointer.rightButtonDown()) return;
    if (pointer.y < HUD_BLOCK_HEIGHT) return;
    if (this.paused || this.overlay) return;
    if (!this.canAim()) return;
    if (this.quiver[this.selected] <= 0) {
      this.selected = nextAvailable(this.quiver, this.selected);
      this.nockArrow.setTexture(projectileTexture(this.selected));
      this.paintQuiverChips();
    }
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
    const aimDegrees = Math.round(-angleDegrees({ x: dirX, y: dirY }));
    this.aimLabel
      .setVisible(power > 0.03)
      .setText(`${Math.round(power * 100)}%  ·  ${aimDegrees}°`)
      .setPosition(BOW_X - dirX * 26, BOW_Y - dirY * 26 - 98)
      .setColor(power > 0.86 ? "#ffcf8a" : "#f7ead0");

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
      .setTexture(projectileTexture(this.selected))
      .setVisible(power > 0.03)
      .setPosition(BOW_X + nockX + dirX * 6, BOW_Y + nockY + dirY * 6)
      .setRotation(angle);

    this.drawPreview(dirX, dirY, speed);

    const gaugeAlpha = 0.25 + power * 0.65;
    this.aimGfx.lineStyle(5, power > 0.86 ? UI.coral : UI.brass, gaugeAlpha);
    this.aimGfx.beginPath();
    this.aimGfx.arc(BOW_X, BOW_Y, 66, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * power);
    this.aimGfx.strokePath();
  }

  private previewSolids(): Solid[] {
    const solids: Solid[] = [];
    for (const block of this.blocks) {
      if (!block.active) continue;
      const body = block.body as MatterJS.BodyType | null;
      if (!body?.vertices) continue;
      solids.push({
        vertices: body.vertices.map((v) => ({ x: v.x, y: v.y })),
        metal: block.getData("mat") === "metal",
      });
    }
    return solids;
  }

  private drawPreview(dirX: number, dirY: number, speed: number): void {
    const solids = this.previewSolids();
    let px = BOW_X + dirX * 54;
    let py = BOW_Y + dirY * 54;
    let vx = dirX * speed;
    let vy = dirY * speed;
    let dots = 0;
    let bounces = 0;
    let color = 0xf7ead0;
    let firstHit: { x: number; y: number } | null = null;

    for (let step = 1; step <= 280 && dots < 52; step++) {
      const nx = px + vx;
      const ny = py + vy;
      let hit: { x: number; y: number; nx: number; ny: number; metal: boolean; t: number } | null = null;
      for (const solid of solids) {
        const result = rayPolygon(px, py, nx, ny, solid.vertices);
        if (result && (!hit || result.t < hit.t)) {
          hit = {
            x: result.x,
            y: result.y,
            nx: result.normal.x,
            ny: result.normal.y,
            metal: solid.metal,
            t: result.t,
          };
        }
      }

      if (hit) {
        firstHit ??= { x: hit.x, y: hit.y };
        const canBounce =
          this.selected === "bouncy" || (this.selected === "arrow" && hit.metal);
        if (this.selected !== "bomb" && canBounce && bounces < 3) {
          const reflected = reflectVelocity(
            { x: vx, y: vy },
            { x: hit.nx, y: hit.ny },
            this.selected === "bouncy" ? BOUNCY_RESTITUTION : METAL_RESTITUTION,
          );
          this.aimGfx.lineStyle(2, UI.brass, 0.9);
          this.aimGfx.strokeCircle(hit.x, hit.y, 7);
          this.aimGfx.lineBetween(hit.x, hit.y, hit.x + reflected.x * 3, hit.y + reflected.y * 3);
          vx = reflected.x;
          vy = reflected.y;
          px = hit.x + hit.nx * 3;
          py = hit.y + hit.ny * 3;
          bounces++;
          color = UI.brass;
          continue;
        }
        break;
      }

      px = nx;
      py = ny;
      vy += GRAVITY_STEP;
      if (py > GROUND_TOP - 2) {
        firstHit ??= { x: px, y: GROUND_TOP };
        break;
      }
      if (px > this.level.width - 4 || px < 0 || py < -600) break;
      if (step % 4 === 0) {
        this.aimGfx.fillStyle(color, Math.max(0.25, 0.85 - dots * 0.012));
        this.aimGfx.fillCircle(px, py, Math.max(1.4, 4.1 - dots * 0.035));
        dots++;
      }
    }

    if (this.selected === "bomb" && firstHit) {
      this.aimGfx.fillStyle(0xffb347, 0.05);
      this.aimGfx.fillCircle(firstHit.x, firstHit.y, BOMB_RADIUS);
      this.aimGfx.lineStyle(2, 0xffb347, 0.42);
      this.aimGfx.strokeCircle(firstHit.x, firstHit.y, BOMB_RADIUS);
      this.aimGfx.lineStyle(2, 0xf7ead0, 0.8);
      this.aimGfx.strokeCircle(firstHit.x, firstHit.y, 6);
    }
  }

  private fire(shot: AimShot): void {
    if (this.finished) return;
    const type = this.selected;
    if (this.quiver[type] <= 0) return;
    const startX = BOW_X + shot.dirX * 54;
    const startY = BOW_Y + shot.dirY * 54;
    const common = {
      frictionAir: type === "arrow" ? 0.00008 : type === "bomb" ? 0.00012 : 0.00006,
      friction: 0.7,
      restitution: 0.3,
      density: type === "arrow" ? 0.004 : type === "bomb" ? 0.006 : 0.003,
      collisionFilter: { category: 0x0002, mask: 0xffffffff },
    } as const;
    const bodyOpts =
      type === "bouncy"
        ? { ...common, shape: { type: "circle" as const, radius: 9 }, restitution: BOUNCY_RESTITUTION }
        : type === "bomb"
          ? { ...common, shape: { type: "rectangle" as const, width: 70, height: 14 } }
          : { ...common, shape: { type: "rectangle" as const, width: 64, height: 8 } };

    const projectile = this.matter.add.image(startX, startY, projectileTexture(type), undefined, bodyOpts);
    projectile.setDepth(10);
    projectile.setRotation(shot.angle);
    projectile.setFixedRotation();
    projectile.setVelocity(shot.dirX * shot.speed, shot.dirY * shot.speed);
    projectile.setData("kind", "shot");
    projectile.setData("type", type);
    projectile.setData("spent", false);
    projectile.setData("ricochets", 0);
    projectile.setData("lastSpeed", shot.speed);
    projectile.setData("bornAt", this.time.now);
    projectile.setData("restSince", 0);
    this.activeShots.push(projectile);

    const tint =
      type === "bomb" ? [0xffb347, 0xff7a3d] : type === "bouncy" ? [0x7ff0e2, 0x2f9e93] : [0xf7ead0];
    const trail = this.add
      .particles(0, 0, "particle", {
        follow: projectile,
        speed: { min: 8, max: 34 },
        scale: { start: 0.55, end: 0 },
        lifespan: { min: 180, max: 340 },
        frequency: 28,
        tint,
        alpha: { start: 0.65, end: 0 },
      })
      .setDepth(9);
    projectile.setData("trail", trail);

    this.quiver[type]--;
    if (this.quiver[type] <= 0) {
      this.selected = nextAvailable(this.quiver, type);
      this.nockArrow.setTexture(projectileTexture(this.selected));
    }
    this.updateHud();
    this.cameras.main.stopFollow();
    this.cameras.main.startFollow(projectile, false, 0.13, 0.13);
    this.time.delayedCall(1500, () => this.returnCamera(true));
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
    this.applyBounces();
    if (this.aiming) this.drawAim();
    this.updateShots();
  }

  private flushQueues(): void {
    let guard = 0;
    while (
      guard++ < 6 &&
      (this.pendingDetonations.size > 0 ||
        this.pendingExplosions.size > 0 ||
        this.pendingPops.size > 0 ||
        this.pendingBreaks.size > 0)
    ) {
      if (this.pendingDetonations.size > 0) {
        const list = [...this.pendingDetonations];
        this.pendingDetonations.clear();
        for (const shot of list) {
          if (!shot.active) continue;
          const body = shot.body as MatterJS.BodyType | null;
          const x = body?.position.x ?? shot.x;
          const y = body?.position.y ?? shot.y;
          this.removeShot(shot, true);
          this.detonate(x, y, BOMB_RADIUS, "bomb");
        }
      }
      if (this.pendingExplosions.size > 0) {
        const list = [...this.pendingExplosions];
        this.pendingExplosions.clear();
        for (const tnt of list) this.explodeTnt(tnt);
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
  }

  private updateShots(): void {
    for (const shot of [...this.activeShots]) {
      if (!shot.active) {
        this.removeFromActive(shot);
        continue;
      }
      if (shot.getData("spent") === true) continue;
      const body = shot.body as MatterJS.BodyType | null;
      if (!body) continue;
      const speed = Math.hypot(body.velocity.x, body.velocity.y);
      shot.setData("lastSpeed", speed);
      if (speed > 0.08) {
        shot.setRotation(Math.atan2(body.velocity.y, body.velocity.x));
      }
      const type = shot.getData("type") as ProjectileType;
      const restSpeed = type === "arrow" ? 0.35 : 0.55;
      if (speed < restSpeed) {
        const restSince = (shot.getData("restSince") as number | undefined) ?? 0;
        if (restSince === 0) {
          shot.setData("restSince", this.time.now);
        } else if (this.time.now - restSince > (type === "bomb" ? 500 : 700)) {
          if (type === "bomb") {
            this.queueDetonation(shot);
          } else if (type === "arrow") {
            this.stickArrow(shot);
          } else {
            this.removeShot(shot);
          }
          continue;
        }
      } else {
        shot.setData("restSince", 0);
      }
      if (
        body.position.x > this.level.width + 380 ||
        body.position.x < -380 ||
        body.position.y > 960 ||
        body.position.y < -1400
      ) {
        this.removeShot(shot);
        continue;
      }
      if (this.time.now - (shot.getData("bornAt") as number) > 10000) {
        this.removeShot(shot);
      }
    }
    if (!this.aiming && this.activeShots.length === 0 && !this.finished) {
      this.scheduleLose();
    }
  }

  // -------------------------------------------------------------------------
  // Collisions
  // -------------------------------------------------------------------------

  private onCollisionStart(event: { pairs: PairLike[] }): void {
    for (const pair of event.pairs) {
      const a = this.imageFromBody(pair.bodyA);
      const b = this.imageFromBody(pair.bodyB);
      const aKind = a?.getData("kind") as string | undefined;
      const bKind = b?.getData("kind") as string | undefined;
      const rel = Math.hypot(
        pair.bodyA.velocity.x - pair.bodyB.velocity.x,
        pair.bodyA.velocity.y - pair.bodyB.velocity.y,
      );

      if (aKind === "shot" && a) this.onShotHit(a, b, rel, pair);
      if (bKind === "shot" && b) this.onShotHit(b, a, rel, pair);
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

  private contactOf(shot: MatterImage, pair: PairLike): Vec2 {
    const support = pair.collision?.supports?.[0];
    if (support) return { x: support.x, y: support.y };
    const body = shot.body as MatterJS.BodyType | null;
    return body ? { x: body.position.x, y: body.position.y } : { x: shot.x, y: shot.y };
  }

  private normalFor(shot: MatterImage, pair: PairLike): Vec2 {
    const normal = pair.collision?.normal ?? { x: 0, y: -1 };
    const shotIsA = pair.bodyA === (shot.body as MatterJS.BodyType | null);
    return shotIsA ? { x: normal.x, y: normal.y } : { x: -normal.x, y: -normal.y };
  }

  private onShotHit(
    shot: MatterImage,
    other: MatterImage | null,
    rel: number,
    pair: PairLike,
  ): void {
    if (!shot.active || shot.getData("spent") === true) return;
    const type = shot.getData("type") as ProjectileType;
    if (type === "bomb") {
      this.queueDetonation(shot);
      return;
    }
    const stored = (shot.getData("lastSpeed") as number | undefined) ?? 0;
    const speed = Math.max(stored, rel);
    if (speed < 0.5) return;
    const otherKind = other?.getData("kind") as string | undefined;
    const contact = this.contactOf(shot, pair);
    const normal = this.normalFor(shot, pair);

    if (type === "bouncy") {
      if (otherKind === "bunny" && other) {
        if (speed > BUNNY_HIT_SPEED) this.queuePop(other);
        sfx.play("pop", 0.9 + Math.random() * 0.2);
      } else if (otherKind === "block" && other) {
        const mat = other.getData("mat") as Material;
        if (mat === "tnt") {
          this.primeTnt(other);
        } else if (mat !== "metal") {
          this.damageBlock(other, 26);
        }
        sfx.play(mat === "metal" ? "ricochet" : "bounce", 0.95 + Math.random() * 0.12);
      } else if (otherKind === "shot") {
        sfx.play("tic", 0.9 + Math.random() * 0.2);
      } else {
        sfx.play("bounce", 0.9 + Math.random() * 0.2);
      }
      this.queueBounce(
        shot,
        normal,
        otherKind === "block" && other?.getData("mat") === "metal"
          ? METAL_RESTITUTION
          : BOUNCY_RESTITUTION,
        contact,
        other?.getData("mat") === "metal",
      );
      return;
    }

    if (otherKind === "bunny" && other) {
      if (speed > BUNNY_HIT_SPEED) this.queuePop(other);
      return;
    }
    if (otherKind === "shot") {
      sfx.play("tic", 0.9 + Math.random() * 0.2);
      return;
    }
    if (otherKind === "block" && other) {
      const mat = other.getData("mat") as Material;
      if (mat === "metal") {
        this.queueBounce(shot, normal, METAL_RESTITUTION, contact, true);
        return;
      }
      if (mat === "tnt") {
        this.primeTnt(other);
        this.consumeArrow(shot);
        return;
      }
      const destroyed = this.damageBlock(other, speed * 2.4 + 8);
      if (mat === "ice") {
        sfx.play("ice", 0.95 + Math.random() * 0.15);
        if (destroyed) this.passThrough(shot, speed);
        else this.stickArrow(shot);
        return;
      }
      sfx.play(mat === "stone" ? "thud" : "wood", 0.95 + Math.random() * 0.12);
      if (destroyed) this.passThrough(shot, speed);
      else this.stickArrow(shot);
      return;
    }

    this.stickArrow(shot);
    sfx.play("thud", 0.92 + Math.random() * 0.12);
  }

  private queueBounce(
    shot: MatterImage,
    normal: Vec2,
    restitution: number,
    contact: Vec2,
    metallic: boolean,
  ): void {
    const body = shot.body as MatterJS.BodyType | null;
    const vx = body ? body.velocity.x : 0;
    const vy = body ? body.velocity.y : 0;
    if (Math.hypot(vx, vy) < 0.3) return;
    this.pendingBounces.push({
      shot,
      vx,
      vy,
      nx: normal.x,
      ny: normal.y,
      restitution,
      x: contact.x,
      y: contact.y,
      metallic,
    });
  }

  private applyBounces(): void {
    if (this.pendingBounces.length === 0) return;
    const bounces = this.pendingBounces.splice(0);
    for (const bounce of bounces) {
      const shot = bounce.shot;
      if (!shot.active) continue;
      const type = shot.getData("type") as ProjectileType;
      if (type === "bomb" || shot.getData("spent") === true) continue;
      const reflected = reflectVelocity(
        { x: bounce.vx, y: bounce.vy },
        { x: bounce.nx, y: bounce.ny },
        bounce.restitution,
      );
      const speed = Math.hypot(reflected.x, reflected.y);
      shot.setVelocity(reflected.x, reflected.y);
      shot.setData("lastSpeed", speed);
      const ricochets = ((shot.getData("ricochets") as number | undefined) ?? 0) + 1;
      shot.setData("ricochets", ricochets);
      this.burst(
        bounce.x,
        bounce.y,
        bounce.metallic ? [0xffe6a0, 0xffffff, UI.brass] : [0xffffff, 0x9fd8ec],
        bounce.metallic ? 12 : 7,
        bounce.metallic ? 210 : 130,
      );
      sfx.play(
        bounce.metallic ? "ricochet" : "bounce",
        0.92 + Math.random() * 0.16,
      );
      if (bounce.metallic) {
        this.cameras.main.shake(60, 0.0018);
      }
      if (ricochets >= MAX_RICOCHETS || speed < 2.2) {
        this.time.delayedCall(140, () => {
          if (!shot.active) return;
          if (type === "arrow") this.stickArrow(shot);
          else this.removeShot(shot);
        });
      }
    }
  }

  private onBunnyHit(
    bunny: MatterImage,
    other: MatterImage | null,
    rel: number,
  ): void {
    if (!bunny.active || bunny.getData("doomed") === true) return;
    const otherKind = other?.getData("kind") as string | undefined;
    if (otherKind === "shot") return;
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
    const mat = block.getData("mat") as Material;
    if (mat === "tnt") {
      this.primeTnt(block);
      return false;
    }
    if (mat === "metal" || block.getData("fixed") === true) return false;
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

  private explodeTnt(tnt: MatterImage): void {
    if (!tnt.active) return;
    const body = tnt.body as MatterJS.BodyType | null;
    const x = body?.position.x ?? tnt.x;
    const y = body?.position.y ?? tnt.y;
    const glow = tnt.getData("glow") as Phaser.Time.TimerEvent | undefined;
    glow?.remove();
    tnt.destroy();
    this.removeBlock(tnt);
    this.score += 50;
    this.detonate(x, y, TNT_RADIUS, "tnt");
  }

  private detonate(x: number, y: number, radius: number, source: "tnt" | "bomb"): void {
    this.burst(x, y, [0xffd27a, 0xff9f45, 0xff6a3d, 0x7a3b1c], 34, 470);
    this.burst(x, y, [0xffffff, 0xffe9b0], 16, 250);
    const ring = this.add
      .circle(x, y, 16, 0xffb347, 0.5)
      .setDepth(18)
      .setScale(0.2);
    ring.setStrokeStyle(5, 0xffe6a8, 0.9);
    this.tweens.add({
      targets: ring,
      scale: radius / 16,
      alpha: 0,
      duration: 440,
      ease: "Cubic.out",
      onComplete: () => ring.destroy(),
    });
    this.cameras.main.shake(source === "tnt" ? 300 : 230, source === "tnt" ? 0.014 : 0.01);
    this.cameras.main.flash(160, 255, 226, 160, false);
    sfx.play("boom", 0.95 + Math.random() * 0.1);
    this.floatText(x, y - 30, t("game.boom"), "#ffd27a");
    this.updateHud();

    const bodies = this.matter.world.getAllBodies();
    for (const targetBody of bodies) {
      const dx = targetBody.position.x - x;
      const dy = targetBody.position.y - y;
      const dist = Math.hypot(dx, dy);
      if (dist > radius || dist < 0.001) continue;
      const obj = this.imageFromBody(targetBody);
      const fixed = obj?.getData("fixed") === true;
      if (!targetBody.isStatic && !fixed) {
        const force = blastForce(dx, dy, radius, targetBody.mass);
        Matter.Body.applyForce(targetBody as unknown as Matter.Body, targetBody.position, force);
      }
      if (!obj) continue;
      const kind = obj.getData("kind") as string | undefined;
      if (kind === "bunny") {
        if (insideBlastCore(dist, radius)) this.queuePop(obj);
      } else if (kind === "block") {
        const mat = obj.getData("mat") as Material;
        if (mat === "metal" || fixed) continue;
        const falloff = 1 - dist / radius;
        if (mat === "tnt") {
          if (obj.getData("fuse") !== true) {
            this.time.delayedCall(90 + Math.random() * 80, () => this.primeTnt(obj));
          }
        } else {
          // Bomb arrows are concussive: they launch wood/stone and shatter ice.
          // TNT is the demolition tool and keeps the heavier damage.
          this.damageBlock(obj, (source === "bomb" ? 36 : 290) * falloff);
        }
      } else if (kind === "shot") {
        const type = obj.getData("type") as ProjectileType;
        if (type === "bomb" && obj.getData("spent") !== true) {
          this.time.delayedCall(140 + Math.random() * 90, () => {
            if (obj.active) this.queueDetonation(obj);
          });
        }
      }
    }
  }

  private queueDetonation(shot: MatterImage): void {
    if (!shot.active || shot.getData("spent") === true) return;
    shot.setData("spent", true);
    this.pendingDetonations.add(shot);
  }

  private breakBlockNow(block: MatterImage): void {
    if (!block.active) return;
    const mat = block.getData("mat") as Material;
    const body = block.body as MatterJS.BodyType | null;
    const x = body?.position.x ?? block.x;
    const y = body?.position.y ?? block.y;
    block.destroy();
    this.removeBlock(block);
    this.score += 25;
    this.burst(x, y, DEBRIS_TINT[mat], mat === "stone" ? 16 : 12, mat === "ice" ? 300 : 230);
    sfx.play(mat === "ice" ? "ice" : "wood", mat === "ice" ? 1.1 : 0.85 + Math.random() * 0.2);
    this.updateHud();
  }

  private removeBlock(block: MatterImage): void {
    const idx = this.blocks.indexOf(block);
    if (idx >= 0) this.blocks.splice(idx, 1);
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
    this.burst(x, y, [0xff9ec4, 0xffd6e6, 0xffffff, 0xff7fae], 20, 310);
    this.dropCarrot(x, y);
    this.floatText(x, y - 16, "+100", "#ffe9a8");
    sfx.play("pop", 0.88 + Math.random() * 0.28);
    this.updateHud();
    this.checkEnd();
  }

  // -------------------------------------------------------------------------
  // Projectile lifecycle
  // -------------------------------------------------------------------------

  private stickArrow(shot: MatterImage): void {
    if (!shot.active || shot.getData("spent") === true) return;
    const body = shot.body as MatterJS.BodyType | null;
    if (!body) return;
    const speed = Math.hypot(body.velocity.x, body.velocity.y);
    if (speed > 1.6) {
      shot.setRotation(Math.atan2(body.velocity.y, body.velocity.x));
    }
    shot.setData("spent", true);
    shot.setStatic(true);
    shot.setVelocity(0, 0);
    shot.setAngularVelocity(0);
    this.cameras.main.stopFollow();
    this.finishTrail(shot);
    this.removeFromActive(shot);
    this.time.delayedCall(450, () => this.returnCamera());
    this.scheduleLose();
  }

  private passThrough(shot: MatterImage, speed: number): void {
    const body = shot.body as MatterJS.BodyType | null;
    if (!body) return;
    const angle = Math.atan2(body.velocity.y, body.velocity.x);
    const keep = Math.max(3, speed * 0.62);
    shot.setVelocity(Math.cos(angle) * keep, Math.sin(angle) * keep);
    shot.setData("lastSpeed", keep);
  }

  private consumeArrow(shot: MatterImage): void {
    this.removeShot(shot, true);
  }

  private removeShot(shot: MatterImage, _immediate = false): void {
    this.removeFromActive(shot);
    this.finishTrail(shot);
    this.cameras.main.stopFollow();
    if (shot.active) shot.destroy();
    this.returnCameraSoon();
    this.scheduleLose();
  }

  private finishTrail(shot: MatterImage): void {
    const trail = shot.getData("trail") as Phaser.GameObjects.Particles.ParticleEmitter | undefined;
    if (trail) {
      trail.stop();
      this.time.delayedCall(400, () => trail.destroy());
      shot.setData("trail", undefined);
    }
  }

  private removeFromActive(shot: MatterImage): void {
    const idx = this.activeShots.indexOf(shot);
    if (idx >= 0) this.activeShots.splice(idx, 1);
  }

  private returnCameraSoon(): void {
    this.time.delayedCall(450, () => this.returnCamera());
  }

  private returnCamera(force = false): void {
    if (this.finished || this.aiming || this.overlay) return;
    if (!force && this.activeShots.length > 0) return;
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
    if (quiverTotal(this.quiver) > 0 || this.activeShots.length > 0) return;
    this.loseTimer = this.time.delayedCall(1200, () => {
      this.loseTimer = undefined;
      if (
        !this.finished &&
        this.bunniesLeft > 0 &&
        quiverTotal(this.quiver) === 0 &&
        this.activeShots.length === 0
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

  private showWin(): void {
    if (this.overlay) return;
    const remaining = quiverTotal(this.quiver);
    const stars = computeStars(remaining, this.level.star3, this.level.star2);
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
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x02080c, 0.66)
      .setScrollFactor(0)
      .setInteractive();
    overlay.add(dim);

    const panel = panelGraphics(
      this,
      GAME_WIDTH / 2,
      366,
      620,
      476,
      101,
      kind === "win" ? UI.panel : 0x2c1f24,
      kind === "win" ? UI.brass : UI.coral,
    );
    overlay.add(panel);

    const titleText =
      kind === "win"
        ? this.levelIndex === LEVELS.length - 1
          ? t("game.finalTitle")
          : t("game.winTitle")
        : t("game.loseTitle");
    const title = this.add
      .text(GAME_WIDTH / 2, 190, titleText, {
        fontFamily: TITLE_FONT,
        fontSize: kind === "win" ? "44px" : "42px",
        fontStyle: "bold",
        color: kind === "win" ? "#f7ead0" : "#ffdada",
        stroke: "#0b1b26",
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setScrollFactor(0);
    overlay.add(title);

    const subtitle = this.add
      .text(
        GAME_WIDTH / 2,
        238,
        kind === "win"
          ? t("game.winSubtitle", { name: levelName(this.level.id), score: this.score })
          : t(
              this.bunniesLeft === 1 ? "game.loseSubtitleOne" : "game.loseSubtitleMany",
              { n: this.bunniesLeft },
            ),
        {
          fontFamily: FONT,
          fontSize: "18px",
          color: kind === "win" ? "#bfe5f5" : "#e7c6c6",
        },
      )
      .setOrigin(0.5)
      .setScrollFactor(0);
    overlay.add(subtitle);

    if (kind === "win") {
      const starsRow = makeStars(this, GAME_WIDTH / 2, 306, stars, 1.8, 74, 102);
      overlay.add(starsRow);
      starsRow.list.forEach((child, i) => {
        const star = child as Phaser.GameObjects.Image;
        if (i < stars && animate) {
          star.setScale(0);
          gsap.to(star, {
            scale: 1.8,
            duration: 0.38,
            delay: 0.18 + i * 0.18,
            ease: "back.out(2)",
            onStart: () => sfx.play("star"),
          });
        } else {
          star.setScale(1.8);
        }
      });

      const scoreLine = this.add
        .text(
          GAME_WIDTH / 2,
          372,
          t("game.shotsLeftScore", { shots: quiverTotal(this.quiver), score: this.score }),
          {
            fontFamily: FONT,
            fontSize: "19px",
            fontStyle: "bold",
            color: "#ffe9b8",
          },
        )
        .setOrigin(0.5)
        .setScrollFactor(0);
      overlay.add(scoreLine);

      if (unlockedNew && this.levelIndex < LEVELS.length - 1) {
        overlay.add(
          this.add
            .text(GAME_WIDTH / 2, 404, t("game.newLevel"), {
              fontFamily: FONT,
              fontSize: "15px",
              fontStyle: "bold",
              color: "#7fe3c2",
            })
            .setOrigin(0.5)
            .setScrollFactor(0),
        );
      } else if (newBest) {
        overlay.add(
          this.add
            .text(GAME_WIDTH / 2, 404, t("game.newBest"), {
              fontFamily: FONT,
              fontSize: "15px",
              fontStyle: "bold",
              color: "#7fe3c2",
            })
            .setOrigin(0.5)
            .setScrollFactor(0),
        );
      }

      const last = this.levelIndex === LEVELS.length - 1;
      overlay.add(
        makeButton(
          this,
          GAME_WIDTH / 2,
          462,
          280,
          56,
          last ? t("game.levelSelect") : t("game.nextLevel"),
          () => {
            if (last) this.scene.start("LevelSelectScene");
            else this.scene.restart({ index: this.levelIndex + 1 });
          },
          "primary",
          23,
          103,
        ),
      );
      overlay.add(
        makeButton(
          this,
          552,
          542,
          140,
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
          736,
          542,
          140,
          44,
          t("common.menu"),
          () => this.goMenu(),
          "ghost",
          16,
          103,
        ),
      );
    } else {
      overlay.add(
        this.add
          .text(GAME_WIDTH / 2, 326, t("game.scoreOnly", { score: this.score }), {
            fontFamily: FONT,
            fontSize: "22px",
            fontStyle: "bold",
            color: "#ffe9b8",
          })
          .setOrigin(0.5)
          .setScrollFactor(0),
      );
      overlay.add(
        makeButton(
          this,
          GAME_WIDTH / 2,
          408,
          280,
          56,
          t("game.tryAgain"),
          () => this.restartLevel(),
          "primary",
          23,
          103,
        ),
      );
      overlay.add(
        makeButton(
          this,
          GAME_WIDTH / 2,
          478,
          280,
          44,
          t("game.levelSelect"),
          () => this.scene.start("LevelSelectScene"),
          "ghost",
          17,
          103,
        ),
      );
    }

    overlay.add(makeLanguageSwitch(this, 880, 544, 104));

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
