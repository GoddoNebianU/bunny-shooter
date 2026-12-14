import { describe, expect, it } from "vitest";
import { blastFalloff, blastForce, insideBlastCore } from "../src/game/blast";

describe("blastFalloff", () => {
  it("is 1 at the centre and 0 at the radius", () => {
    expect(blastFalloff(0, 200)).toBeCloseTo(1);
    expect(blastFalloff(200, 200)).toBe(0);
    expect(blastFalloff(260, 200)).toBe(0);
  });

  it("falls linearly", () => {
    expect(blastFalloff(100, 200)).toBeCloseTo(0.5);
    expect(blastFalloff(50, 200)).toBeCloseTo(0.75);
  });

  it("rejects a degenerate radius", () => {
    expect(blastFalloff(10, 0)).toBe(0);
  });
});

describe("blastForce", () => {
  it("pushes a target away from the blast", () => {
    const force = blastForce(100, 0, 200, 10);
    expect(force.x).toBeGreaterThan(0);
    expect(force.y).toBeLessThan(0);
  });

  it("lifts targets at the exact centre", () => {
    const force = blastForce(0, 0, 200, 10);
    expect(force.x).toBe(0);
    expect(force.y).toBeLessThan(0);
  });

  it("does nothing outside the radius", () => {
    expect(blastForce(300, 0, 200, 10)).toEqual({ x: 0, y: 0 });
  });

  it("scales with mass so heavy and light objects move alike", () => {
    const light = blastForce(80, 40, 200, 1);
    const heavy = blastForce(80, 40, 200, 10);
    expect(heavy.x / light.x).toBeCloseTo(10);
    expect(heavy.y / light.y).toBeCloseTo(10);
  });

  it("throws objects above the blast upward", () => {
    const above = blastForce(0, -20, 200, 5);
    const centre = blastForce(0, 0, 200, 5);
    expect(above.y).toBeLessThan(0);
    expect(above.y).toBeLessThan(centre.y);
  });
});

describe("insideBlastCore", () => {
  it("destroys near targets but not far ones", () => {
    expect(insideBlastCore(10, 200)).toBe(true);
    expect(insideBlastCore(200, 200)).toBe(false);
    expect(insideBlastCore(0, 0)).toBe(false);
  });
});
