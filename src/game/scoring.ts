import type { ProjectileType, Quiver } from "../levels";

export const PROJECTILE_ORDER: readonly ProjectileType[] = ["arrow", "bomb", "bouncy"];

export function quiverTotal(quiver: Quiver): number {
  return quiver.arrow + quiver.bomb + quiver.bouncy;
}

export function starsFor(remaining: number, star3: number, star2: number): number {
  if (remaining >= star3) return 3;
  if (remaining >= star2) return 2;
  return 1;
}

/** Next projectile with ammunition, preferring the current one. */
export function nextAvailable(quiver: Quiver, current: ProjectileType): ProjectileType {
  if (quiver[current] > 0) return current;
  for (const type of PROJECTILE_ORDER) {
    if (quiver[type] > 0) return type;
  }
  return current;
}
