export interface Vec2 {
  x: number;
  y: number;
}

/**
 * A collision normal can point either way depending on the body order Matter
 * reports. Flip it so it always faces the incoming velocity.
 */
export function normalAgainst(velocity: Vec2, normal: Vec2): Vec2 {
  const dot = velocity.x * normal.x + velocity.y * normal.y;
  return dot > 0 ? { x: -normal.x, y: -normal.y } : { x: normal.x, y: normal.y };
}

/**
 * Mirror a velocity around a surface. The normal is oriented automatically, so
 * callers can pass Matter's raw pair normal without worrying about body order.
 * `restitution` 1 keeps the speed, values below 1 damp the normal component.
 */
export function reflectVelocity(
  velocity: Vec2,
  normal: Vec2,
  restitution = 1,
): Vec2 {
  const n = normalAgainst(velocity, normal);
  const vn = velocity.x * n.x + velocity.y * n.y;
  const factor = (1 + restitution) * vn;
  return {
    x: velocity.x - factor * n.x,
    y: velocity.y - factor * n.y,
  };
}

export function speedOf(v: Vec2): number {
  return Math.hypot(v.x, v.y);
}

/** Angle in degrees, screen coordinates (positive y points down). */
export function angleDegrees(v: Vec2): number {
  return (Math.atan2(v.y, v.x) * 180) / Math.PI;
}
