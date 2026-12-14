> **Superseded:** this was the Wave 1 brief (10 levels, bright meadow). Wave 2 expands the game to 24 levels with iron ricochets, three projectile types and four environments; see `README.md` for the current design.

# BRIEF: Bunny Shooter clone (兔子射手)

Build a complete, playable physics-puzzle archery game in THIS folder only. Work autonomously end to end. Never ask for confirmation; decide and proceed. Do not read or modify sibling project folders.

## Concept
Classic Bunny Shooter: pink bunnies stole the carrots. You shoot arrows from a bow on the left to pop every bunny on each level. Blocks topple, crates explode, bunnies get crushed. Limited arrows per level; stars for efficiency.

## Stack (required)
- Bun for install/scripts/dev/build. Vite + TypeScript.
- Phaser 3 rendering/scenes + Matter.js physics (blocks, bunnies, arrows, TNT).
- Use at least 5 real third-party libs where they earn their place: phaser, matter-js, howler, gsap, and one more (e.g. simplex-noise, lodash-es) actually used.
- `bun install` works clean. Dev server on port 5174. `bun run build` passes.

## Gameplay (must all work)
- Drag from the bow to aim: show power/angle, dotted predicted trajectory, release to fire a physics arrow that rotates with velocity and sticks into wood.
- Arrows are limited per level. All bunnies must be popped (direct hit, falling block crush, TNT blast) to win.
- Destructible materials: wood (breaks after enough impact), stone (heavy, tough), ice (shatters easily), TNT (explodes with radial impulse + damage).
- 10 handcrafted levels of increasing difficulty, defined as data (JSON/TS). Ground, platforms, stacks, bunnies on perches, carrots as decoration/loot.
- Win screen: 1–3 stars based on arrows remaining, Next Level. Lose screen (out of arrows with bunnies left): Retry.
- Level select grid showing unlocked levels and star totals, progress in localStorage. Main menu, restart, mute.
- Scoring/stars persisted; smooth camera that follows the arrow and pans the level.
- Visuals: bright meadow, vector/procedural bunnies (ears, eyes, pink), carrots, wood/stone/ice textures via Graphics, particle debris, floating score, screen shake on TNT. No external copyrighted assets.
- Audio: bow draw/release, arrow hit, bunny pop, wood break, ice shatter, TNT boom, win/lose jingles. Howler/WebAudio generated or tiny local assets; no remote URLs.

## Acceptance
- `bun run build` passes with zero TypeScript errors.
- Dev server serves the game; keyboard/mouse playable. Verify collisions and level flow in a browser if tooling available (screenshot evidence); otherwise state what was verified.
- No TODOs, stubs, or fake buttons. All 10 levels reachable after unlock progression.
- Short README with controls and run commands.

Start by scaffolding, then implement and verify incrementally. Do not stop until the game is fully playable and the build passes.
