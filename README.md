# Bunny Shooter

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Phaser](https://img.shields.io/badge/Phaser-3.90-8E44AD)](https://phaser.io/)
[![Matter.js](https://img.shields.io/badge/Matter.js-0.20-4B5563)](https://brm.io/matter-js/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

A Bunny Shooter physics-puzzle remake built with Bun, Phaser 3 and Matter.js. Pink bunnies have stolen the carrots; drag the bowstring, read the dotted arc, and loose a handful of arrows into handcrafted stacks of wood, stone, ice and TNT. Every bunny must pop, arrows are scarce, and the stars are kept in `localStorage`.

| Menu | Aiming in level 1 |
| --- | --- |
| ![Bunny Shooter main menu](screenshots/menu.png) | ![Aiming at the first bunnies](screenshots/gameplay.png) |

## Features

- **Slingshot archery** — drag back from the bow to set angle and power; a dotted trajectory and power ring preview the shot.
- **Matter.js projectiles** — arrows rotate with velocity, stick into wood and stone, and pop bunnies on impact.
- **Destructible level furniture** — wood absorbs damage, stone is heavy and tough, ice shatters in one hit, and TNT throws a radial impulse that can chain.
- **Physics causes wins** — bunnies also pop from falling blocks, collapsing towers and TNT blasts, not only direct hits.
- **Ten handcrafted levels** — from a ground-level warm-up to the Carrot Keep; all layouts are stored as data in `src/levels.ts`.
- **Stars and progression** — 1–3 stars based on arrows left, best score per level, sequential unlocks, and a level-select grid; progress is saved locally.
- **Full game flow** — main menu, level select, win/lose overlays, next level, replay, level select and restart.
- **Camera and feedback** — the camera follows each arrow and pans back to the bow; particles, floating scores, screen shake and camera flash sell the impact.
- **Self-contained presentation** — procedural canvas art for bunnies, carrots, arrows and blocks; WAV sound effects are generated at runtime and played through Howler. No remote images, fonts or audio.

## Controls

| Input | Action |
| --- | --- |
| Press and drag away from the bow | Pull the string; angle, power and predicted arc update |
| Release the drag | Fire the arrow |
| `R` | Restart the current level |
| `M` | Mute / unmute sound |
| `Esc` | Back to the main menu |
| `Enter` | Start / continue from the menu or level select |

A drag must move more than a few pixels, so a plain click does not waste an arrow. To shoot up and to the right, pull down and to the left; the dotted line estimates the gravity arc, not collisions.

## Tech stack

| Layer | Choice |
| --- | --- |
| Rendering, scenes, input, particles | [Phaser 3.90](https://phaser.io/) (WebGL / Canvas auto) |
| Physics | [Matter.js 0.20](https://brm.io/matter-js/), integrated through Phaser Matter plus direct `Body.applyForce` for blasts |
| Language | TypeScript 5.9 in strict mode |
| Build and dev server | [Vite 7.1](https://vite.dev/) with [Bun 1.4](https://bun.sh/) |
| Audio | [Howler 2.2](https://howlerjs.com/); WAV effects synthesised in the browser |
| UI and motion | [GSAP 3.15](https://gsap.com/) for score/overlay animation, Phaser tweens for the rest |
| Background terrain | [simplex-noise 4](https://github.com/jwagner/simplex-noise.js) for seeded parallax hills |
| Utilities | lodash-es 4.18 (`clamp`) |
| Persistence | `localStorage` for stars, best scores, unlocks and mute |

## Quick start

Requires **Bun 1.4+**. The game is a static Vite app; there is no backend to run.

```bash
bun install
bun run dev
```

Open <http://localhost:5174>. The dev server uses the fixed port `5174`.

Production build and preview:

```bash
bun run build      # tsc --noEmit && vite build
bun run preview    # serves dist/ on :5174 (stop the dev server first)
```

The project scripts are `dev`, `build` and `preview`; `build` runs the TypeScript check before Vite.

## Verification notes

- `bun run build` passes: `tsc --noEmit` reports no errors, and Vite transforms 669 modules into a 1,732.83 kB bundle (424.26 kB gzip).
- Browser runs at 1365×768 CSS pixels (1706×960 captured with the 1.25 device pixel ratio). The screenshots above are real captures of the running game, not mockups.
- Verified in the browser: menu and level select, drag aiming with trajectory preview, arrow sticking, bunny pop and scoring, ice shatter, TNT blast and three-crate chain, block/tower collapse, camera follow and return, restart, mute, win screen with stars, lose screen, next-level unlock and localStorage persistence.
- Levels 1–6 and 8 were cleared end to end during testing; all 10 layouts were inspected for spawn stability, and the remaining levels’ TNT/bunker and completion-overlay flows were exercised.
- No console or page errors were observed in either the Vite dev server or the production preview.

## License

[MIT](LICENSE) © 2026 GoddoNebianU

<https://github.com/GoddoNebianU/bunny-shooter>
