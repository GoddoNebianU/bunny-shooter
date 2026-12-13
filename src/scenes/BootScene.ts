import Phaser from "phaser";
import { buildTextures } from "../textures";
import { sfx } from "../audio";
import { loadProgress } from "../progress";

export default class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  create(): void {
    buildTextures(this);
    sfx.init(loadProgress().muted);
    this.input.once("pointerdown", () => sfx.unlock());
    this.input.keyboard?.once("keydown", () => sfx.unlock());
    this.scene.start("MenuScene");
  }
}
