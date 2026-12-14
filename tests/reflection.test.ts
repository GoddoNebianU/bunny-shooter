import { describe, expect, it } from "vitest";
import {
  angleDegrees,
  normalAgainst,
  reflectVelocity,
  speedOf,
} from "../src/game/reflection";

describe("normalAgainst", () => {
  it("flips a normal that points along the incoming velocity", () => {
    const flipped = normalAgainst({ x: 4, y: 0 }, { x: 1, y: 0 });
    expect(flipped.x).toBe(-1);
    expect(flipped.y).toBeCloseTo(0);
  });

  it("keeps a normal that already faces the incoming velocity", () => {
    const kept = normalAgainst({ x: 4, y: 0 }, { x: -1, y: 0 });
    expect(kept.x).toBe(-1);
    expect(kept.y).toBeCloseTo(0);
  });
});

describe("reflectVelocity", () => {
  it("reverses the normal component of a head-on hit", () => {
    const out = reflectVelocity({ x: 10, y: 0 }, { x: 1, y: 0 });
    expect(out.x).toBeCloseTo(-10);
    expect(out.y).toBeCloseTo(0);
  });

  it("mirrors a falling arrow off a floor", () => {
    const out = reflectVelocity({ x: 8, y: 5 }, { x: 0, y: -1 });
    expect(out.x).toBeCloseTo(8);
    expect(out.y).toBeCloseTo(-5);
  });

  it("works when Matter hands the normal in the other direction", () => {
    const a = reflectVelocity({ x: 8, y: 5 }, { x: 0, y: 1 });
    const b = reflectVelocity({ x: 8, y: 5 }, { x: 0, y: -1 });
    expect(a).toEqual(b);
  });

  it("damps the normal component by restitution", () => {
    const out = reflectVelocity({ x: 10, y: 0 }, { x: -1, y: 0 }, 0.5);
    expect(out.x).toBeCloseTo(-5);
  });

  it("preserves speed at restitution 1", () => {
    const input = { x: 13, y: -7 };
    const out = reflectVelocity(input, { x: 0.6, y: 0.8 }, 1);
    expect(speedOf(out)).toBeCloseTo(speedOf(input));
  });

  it("keeps a 45-degree bank predictable", () => {
    const out = reflectVelocity({ x: 10, y: 0 }, { x: -Math.SQRT1_2, y: -Math.SQRT1_2 });
    expect(out.x).toBeCloseTo(0);
    expect(out.y).toBeCloseTo(-10);
  });
});

describe("angleDegrees", () => {
  it("uses screen coordinates", () => {
    expect(angleDegrees({ x: 1, y: 0 })).toBeCloseTo(0);
    expect(angleDegrees({ x: 0, y: 1 })).toBeCloseTo(90);
    expect(angleDegrees({ x: -1, y: 0 })).toBeCloseTo(180);
  });
});
