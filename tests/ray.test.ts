import { describe, expect, it } from "vitest";
import { rayPolygon, rectangleVertices } from "../src/game/ray";
import { reflectVelocity } from "../src/game/reflection";

const square = rectangleVertices(100, 100, 40, 40, 0);

describe("rayPolygon", () => {
  it("hits the near face of a square", () => {
    const hit = rayPolygon(0, 100, 200, 100, square);
    expect(hit).not.toBeNull();
    expect(hit?.x).toBeCloseTo(80);
    expect(hit?.y).toBeCloseTo(100);
    expect(hit?.normal.x).toBeCloseTo(-1);
  });

  it("misses a square", () => {
    expect(rayPolygon(0, 0, 200, 0, square)).toBeNull();
  });

  it("stops at the nearest edge", () => {
    const hit = rayPolygon(100, 0, 100, 200, square);
    expect(hit?.y).toBeCloseTo(80);
    expect(hit?.normal.y).toBeCloseTo(-1);
  });

  it("works on a rotated plate", () => {
    const plate = rectangleVertices(200, 200, 200, 16, -Math.PI / 4);
    const hit = rayPolygon(0, 100, 400, 300, plate);
    expect(hit).not.toBeNull();
    const reflected = reflectVelocity(
      { x: 1, y: 0.5 },
      { x: hit?.normal.x ?? 0, y: hit?.normal.y ?? 0 },
    );
    // A plate tilted "/" sends a descending shot back up and to the left.
    expect(reflected.x).toBeLessThan(0);
  });

  it("returns t inside the segment", () => {
    const hit = rayPolygon(0, 100, 200, 100, square);
    expect(hit?.t).toBeGreaterThan(0);
    expect(hit?.t).toBeLessThan(1);
  });
});
