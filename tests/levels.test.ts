import { describe, expect, it } from "vitest";
import { LEVELS, THEME_IDS, TOTAL_STARS } from "../src/levels";
import { validateLevels } from "../src/game/validate";
import { quiverTotal } from "../src/game/scoring";

describe("shipped levels", () => {
  it("pass structural validation", () => {
    expect(validateLevels(LEVELS)).toEqual([]);
  });

  it("has at least 20 levels across four environments", () => {
    expect(LEVELS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(LEVELS.map((level) => level.theme))).toEqual(new Set(THEME_IDS));
    for (const theme of THEME_IDS) {
      expect(LEVELS.filter((level) => level.theme === theme).length).toBeGreaterThanOrEqual(6);
    }
    expect(TOTAL_STARS).toBe(LEVELS.length * 3);
  });

  it("offers every projectile type across the campaign", () => {
    expect(LEVELS.filter((level) => level.quiver.arrow > 0).length).toBeGreaterThan(10);
    expect(LEVELS.filter((level) => level.quiver.bomb > 0).length).toBeGreaterThanOrEqual(6);
    expect(LEVELS.filter((level) => level.quiver.bouncy > 0).length).toBeGreaterThanOrEqual(5);
  });

  it("spreads iron, TNT and ice across the campaign", () => {
    const withMaterial = (mat: string): number =>
      LEVELS.filter((level) => level.blocks.some((block) => block.mat === mat)).length;
    expect(withMaterial("metal")).toBeGreaterThanOrEqual(6);
    expect(withMaterial("tnt")).toBeGreaterThanOrEqual(8);
    expect(withMaterial("ice")).toBeGreaterThanOrEqual(6);
    expect(withMaterial("stone")).toBeGreaterThanOrEqual(10);
  });

  it("always gives enough shots for every bunny", () => {
    for (const level of LEVELS) {
      expect(quiverTotal(level.quiver)).toBeGreaterThanOrEqual(level.bunnies.length);
      expect(level.star3).toBeLessThanOrEqual(quiverTotal(level.quiver));
    }
  });

  it("ramps difficulty by the star targets", () => {
    expect(LEVELS[0]?.star3).toBeLessThanOrEqual(1);
    expect(LEVELS[LEVELS.length - 1]?.star3).toBeGreaterThanOrEqual(2);
  });
});

describe("validateLevels", () => {
  it("reports an under-supplied level", () => {
    const broken = structuredClone(LEVELS[0]!);
    broken.quiver = { arrow: 1, bomb: 0, bouncy: 0 };
    const issues = validateLevels([broken]);
    expect(issues.some((issue) => issue.includes("projectiles for"))).toBe(true);
  });

  it("reports an unsupported bunny", () => {
    const broken = structuredClone(LEVELS[0]!);
    broken.bunnies[0]!.y = 120;
    const issues = validateLevels([broken]);
    expect(issues.some((issue) => issue.includes("no support"))).toBe(true);
  });

  it("reports bad star thresholds", () => {
    const broken = structuredClone(LEVELS[0]!);
    broken.star3 = 99;
    const issues = validateLevels([broken]);
    expect(issues.some((issue) => issue.includes("star thresholds"))).toBe(true);
  });
});
