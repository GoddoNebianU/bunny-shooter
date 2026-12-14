import {
  THEME_IDS,
  type LevelSpec,
  type Material,
  type Quiver,
  type ThemeId,
} from "../levels";
import { quiverTotal } from "./scoring";

const GROUND = 664;
const KNOWN_MATERIALS: readonly Material[] = ["wood", "stone", "ice", "tnt", "metal"];

function supportSurface(level: LevelSpec, x: number, surfaceY: number): boolean {
  if (Math.abs(surfaceY - GROUND) <= 10) return true;
  for (const block of level.blocks) {
    if (block.angle && Math.abs(block.angle) > 0.01) continue;
    const top = block.y - block.h / 2;
    if (Math.abs(top - surfaceY) > 12) continue;
    if (Math.abs(block.x - x) <= block.w / 2 + 12) return true;
  }
  return false;
}

function quiverIssue(quiver: Quiver): string | null {
  for (const [type, count] of Object.entries(quiver)) {
    if (!Number.isInteger(count) || count < 0) return `quiver ${type} is not a non-negative integer`;
  }
  return null;
}

/** Returns human-readable problems; an empty array means the set is coherent. */
export function validateLevels(levels: readonly LevelSpec[]): string[] {
  const issues: string[] = [];
  if (levels.length < 20) {
    issues.push(`only ${levels.length} levels; at least 20 are required`);
  }

  const seen = new Set<number>();
  levels.forEach((level, index) => {
    const tag = `level ${level.id} (index ${index})`;
    if (level.id !== index + 1) issues.push(`${tag}: id is not sequential`);
    if (seen.has(level.id)) issues.push(`${tag}: duplicate id`);
    seen.add(level.id);
    if (!THEME_IDS.includes(level.theme)) {
      issues.push(`${tag}: unknown theme ${String(level.theme)}`);
    }
    if (!(level.width > 800)) issues.push(`${tag}: width too small`);
    if (level.bunnies.length === 0) issues.push(`${tag}: has no bunnies`);

    const total = quiverTotal(level.quiver);
    const quiverProblem = quiverIssue(level.quiver);
    if (quiverProblem) issues.push(`${tag}: ${quiverProblem}`);
    if (total < level.bunnies.length) {
      issues.push(`${tag}: ${total} projectiles for ${level.bunnies.length} bunnies`);
    }
    if (level.star2 < 0 || level.star3 < level.star2 || level.star3 > total) {
      issues.push(`${tag}: bad star thresholds ${level.star3}/${level.star2} (total ${total})`);
    }

    for (const block of level.blocks) {
      if (!KNOWN_MATERIALS.includes(block.mat)) {
        issues.push(`${tag}: unknown material ${String(block.mat)}`);
      }
      if (!(block.w > 0) || !(block.h > 0)) issues.push(`${tag}: block with non-positive size`);
      if (block.x - block.w / 2 < -200 || block.x + block.w / 2 > level.width + 200) {
        issues.push(`${tag}: block outside horizontal bounds`);
      }
      if (block.y - block.h / 2 < -400 || block.y + block.h / 2 > 820) {
        issues.push(`${tag}: block outside vertical bounds`);
      }
    }

    for (const bunny of level.bunnies) {
      if (bunny.x < 0 || bunny.x > level.width) {
        issues.push(`${tag}: bunny at x=${bunny.x} outside the level`);
      }
      if (bunny.y < 0 || bunny.y > GROUND + 20) {
        issues.push(`${tag}: bunny at y=${bunny.y} below the floor or above the sky`);
      }
      if (!supportSurface(level, bunny.x, bunny.y + 27)) {
        issues.push(`${tag}: bunny at (${bunny.x}, ${bunny.y}) has no support`);
      }
    }
  });

  const themes = new Set<ThemeId>(levels.map((level) => level.theme));
  for (const theme of THEME_IDS) {
    if (!themes.has(theme)) issues.push(`theme ${theme} has no levels`);
  }

  const metalLevels = levels.filter((level) =>
    level.blocks.some((block) => block.mat === "metal"),
  ).length;
  const tntLevels = levels.filter((level) =>
    level.blocks.some((block) => block.mat === "tnt"),
  ).length;
  const bombLevels = levels.filter((level) => level.quiver.bomb > 0).length;
  const bouncyLevels = levels.filter((level) => level.quiver.bouncy > 0).length;
  if (metalLevels < 4) issues.push(`only ${metalLevels} levels use iron`);
  if (tntLevels < 6) issues.push(`only ${tntLevels} levels use TNT`);
  if (bombLevels < 6) issues.push(`only ${bombLevels} levels offer bomb arrows`);
  if (bouncyLevels < 5) issues.push(`only ${bouncyLevels} levels offer bouncing bolts`);

  return issues;
}
