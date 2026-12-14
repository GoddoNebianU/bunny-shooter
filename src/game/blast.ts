import type { Vec2 } from "./reflection";

/**
 * Linear falloff shared by bombs and TNT: 1 at the centre, 0 at the edge.
 */
export function blastFalloff(distance: number, radius: number): number {
  if (!(radius > 0) || !Number.isFinite(distance) || distance >= radius) return 0;
  return 1 - Math.max(0, distance) / radius;
}

/**
 * Impulse for a radial blast, scaled by the target's mass so light and heavy
 * objects receive a comparable velocity change. A small upward lift is mixed
 * in so explosions toss debris into the air instead of only sideways.
 */
export function blastForce(
  dx: number,
  dy: number,
  radius: number,
  mass: number,
  strength = 0.085,
  lift = 0.045,
): Vec2 {
  const distance = Math.hypot(dx, dy);
  const falloff = blastFalloff(distance, radius);
  if (falloff <= 0 || mass <= 0) return { x: 0, y: 0 };
  if (distance < 0.001) {
    return { x: 0, y: -lift * mass * falloff };
  }
  const radial = (strength * mass * falloff) / distance;
  return {
    x: dx * radial,
    y: dy * radial - lift * mass * falloff,
  };
}

/** Entities within the inner radius are destroyed outright, not just thrown. */
export function insideBlastCore(distance: number, radius: number, coreRatio = 0.85): boolean {
  if (!(radius > 0)) return false;
  return distance <= radius * Math.max(0, Math.min(1, coreRatio));
}
