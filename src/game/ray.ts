import type { Vec2 } from "./reflection";

export interface RayHit {
  /** Fraction along the ray segment, 0 at the start and 1 at the end. */
  t: number;
  x: number;
  y: number;
  /** Unit normal facing back toward the ray origin. */
  normal: Vec2;
}

/**
 * Segment (A→B) against a convex or concave polygon. Returns the nearest
 * intersection, or null. Used by the aim preview to spot metal plates.
 */
export function rayPolygon(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  vertices: readonly Vec2[],
): RayHit | null {
  if (vertices.length < 3) return null;
  const rx = bx - ax;
  const ry = by - ay;
  if (rx === 0 && ry === 0) return null;
  let best: RayHit | null = null;

  for (let i = 0; i < vertices.length; i++) {
    const c = vertices[i] as Vec2;
    const d = vertices[(i + 1) % vertices.length] as Vec2;
    const sx = d.x - c.x;
    const sy = d.y - c.y;
    const denom = rx * sy - ry * sx;
    if (Math.abs(denom) < 1e-9) continue;
    const qx = c.x - ax;
    const qy = c.y - ay;
    const t = (qx * sy - qy * sx) / denom;
    const u = (qx * ry - qy * rx) / denom;
    if (t < -1e-9 || t > 1 + 1e-9 || u < -1e-9 || u > 1 + 1e-9) continue;
    if (best && t >= best.t) continue;

    let nx = -sy;
    let ny = sx;
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    if (rx * nx + ry * ny > 0) {
      nx = -nx;
      ny = -ny;
    }
    const clampedT = Math.max(0, Math.min(1, t));
    best = {
      t: clampedT,
      x: ax + rx * clampedT,
      y: ay + ry * clampedT,
      normal: { x: nx, y: ny },
    };
  }
  return best;
}

export function rectangleVertices(
  cx: number,
  cy: number,
  width: number,
  height: number,
  angle: number,
): Vec2[] {
  const hw = width / 2;
  const hh = height / 2;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ].map(([x, y]) => ({
    x: cx + (x as number) * cos - (y as number) * sin,
    y: cy + (x as number) * sin + (y as number) * cos,
  }));
}
