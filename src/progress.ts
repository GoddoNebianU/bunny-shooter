import { LEVEL_COUNT, TOTAL_STARS } from "./levels";

const STORAGE_KEY = "bunny-shooter-progress-v1";

export interface Progress {
  unlocked: number;
  stars: Record<number, number>;
  best: Record<number, number>;
  muted: boolean;
}

function cloneDefault(): Progress {
  return { unlocked: 1, stars: {}, best: {}, muted: false };
}

function validId(id: number): boolean {
  return Number.isInteger(id) && id >= 1 && id <= LEVEL_COUNT;
}

export function loadProgress(): Progress {
  if (typeof localStorage === "undefined") return cloneDefault();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw) as Partial<Progress>;
    const stars: Record<number, number> = {};
    const best: Record<number, number> = {};
    if (parsed.stars && typeof parsed.stars === "object") {
      for (const [k, v] of Object.entries(parsed.stars)) {
        const id = Number(k);
        if (validId(id) && typeof v === "number") {
          stars[id] = Math.max(0, Math.min(3, Math.round(v)));
        }
      }
    }
    if (parsed.best && typeof parsed.best === "object") {
      for (const [k, v] of Object.entries(parsed.best)) {
        const id = Number(k);
        if (validId(id) && typeof v === "number") {
          best[id] = Math.max(0, Math.round(v));
        }
      }
    }
    const unlocked =
      typeof parsed.unlocked === "number"
        ? Math.max(1, Math.min(LEVEL_COUNT, Math.round(parsed.unlocked)))
        : 1;
    return { unlocked, stars, best, muted: parsed.muted === true };
  } catch {
    return cloneDefault();
  }
}

export function saveProgress(p: Progress): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Storage can be full or blocked; the session still works.
  }
}

export function totalStars(p: Progress): number {
  return Object.values(p.stars).reduce((sum, s) => sum + s, 0);
}

export function totalBestScore(p: Progress): number {
  return Object.values(p.best).reduce((sum, s) => sum + s, 0);
}

export { TOTAL_STARS };

export function recordResult(
  p: Progress,
  levelId: number,
  stars: number,
  score: number,
): { progress: Progress; newBest: boolean; newStars: boolean; unlockedNew: boolean } {
  const previousStars = p.stars[levelId] ?? 0;
  const previousBest = p.best[levelId] ?? 0;
  const newStars = stars > previousStars;
  const newBest = score > previousBest;
  const beforeUnlocked = p.unlocked;
  const next: Progress = {
    ...p,
    stars: { ...p.stars, [levelId]: Math.max(previousStars, stars) },
    best: { ...p.best, [levelId]: Math.max(previousBest, score) },
    unlocked: Math.max(p.unlocked, Math.min(LEVEL_COUNT, levelId + 1)),
  };
  saveProgress(next);
  return {
    progress: next,
    newBest,
    newStars,
    unlockedNew: next.unlocked > beforeUnlocked,
  };
}
