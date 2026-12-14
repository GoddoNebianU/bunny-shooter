import { describe, expect, it } from "vitest";
import { nextAvailable, quiverTotal, starsFor } from "../src/game/scoring";

describe("starsFor", () => {
  it("awards stars from shots remaining", () => {
    expect(starsFor(3, 2, 1)).toBe(3);
    expect(starsFor(2, 2, 1)).toBe(3);
    expect(starsFor(1, 2, 1)).toBe(2);
    expect(starsFor(0, 2, 1)).toBe(1);
  });

  it("never drops below one star for a win", () => {
    expect(starsFor(0, 0, 0)).toBe(3);
    expect(starsFor(0, 2, 0)).toBe(2);
  });
});

describe("quiverTotal", () => {
  it("sums all projectile types", () => {
    expect(quiverTotal({ arrow: 2, bomb: 1, bouncy: 1 })).toBe(4);
    expect(quiverTotal({ arrow: 0, bomb: 0, bouncy: 0 })).toBe(0);
  });
});

describe("nextAvailable", () => {
  it("keeps the current type when it still has ammo", () => {
    expect(nextAvailable({ arrow: 1, bomb: 2, bouncy: 0 }, "bomb")).toBe("bomb");
  });

  it("falls through to the next stocked type", () => {
    expect(nextAvailable({ arrow: 0, bomb: 0, bouncy: 2 }, "arrow")).toBe("bouncy");
    expect(nextAvailable({ arrow: 0, bomb: 2, bouncy: 0 }, "arrow")).toBe("bomb");
  });

  it("returns the current type when the quiver is empty", () => {
    expect(nextAvailable({ arrow: 0, bomb: 0, bouncy: 0 }, "arrow")).toBe("arrow");
  });
});
