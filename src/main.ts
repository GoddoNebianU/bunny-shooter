import Phaser from "phaser";
import "./style.css";
import { GAME_HEIGHT, GAME_WIDTH } from "./constants";
import BootScene from "./scenes/BootScene";
import MenuScene from "./scenes/MenuScene";
import LevelSelectScene from "./scenes/LevelSelectScene";
import GameScene from "./scenes/GameScene";

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: "#8fd4ff",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: "matter",
    matter: {
      gravity: { x: 0, y: 1 },
      enableSleeping: false,
      positionIterations: 8,
      velocityIterations: 6,
      debug: false,
    },
  },
  render: {
    antialias: true,
    roundPixels: false,
    powerPreference: "high-performance",
  },
  scene: [BootScene, MenuScene, LevelSelectScene, GameScene],
});

if (import.meta.env.DEV) {
  (window as Window & { __bunnyGame?: Phaser.Game }).__bunnyGame = game;
}


const continueButton = document.getElementById("rotate-continue");
continueButton?.addEventListener("click", () => {
  document.documentElement.classList.add("portrait-dismissed");
});

const landscapeButton = document.getElementById("rotate-landscape");
landscapeButton?.addEventListener("click", () => {
  void (async () => {
    try {
      await document.documentElement.requestFullscreen?.();
    } catch {
      // Fullscreen can be refused; orientation locking is best-effort.
    }
    try {
      // ScreenOrientation.lock is not in the DOM typings yet.
      const orientation = screen.orientation as
        | (ScreenOrientation & { lock?: (value: string) => Promise<void> })
        | undefined;
      await orientation?.lock?.("landscape");
    } catch {
      // iOS and some browsers do not support orientation locking.
    }
  })();
});
