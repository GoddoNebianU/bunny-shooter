# Bunny Shooter

[简体中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Phaser](https://img.shields.io/badge/Phaser-3.90-8E44AD)](https://phaser.io/)
[![Matter.js](https://img.shields.io/badge/Matter.js-0.20-4B5563)](https://brm.io/matter-js/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Deploy to GitHub Pages](https://github.com/GoddoNebianU/bunny-shooter/actions/workflows/deploy.yml/badge.svg)](https://github.com/GoddoNebianU/bunny-shooter/actions/workflows/deploy.yml)

A Bunny Shooter physics-puzzle remake built with Bun, Phaser 3 and Matter.js. Pink bunnies have stolen the carrots; drag the bowstring, read the dotted arc, and loose a handful of arrows into handcrafted stacks of wood, stone, ice and TNT. Every bunny must pop, arrows are scarce, and the stars are kept in `localStorage`. The interface is English by default with a one-click EN / 中文 switch on the menu, HUD, pause, victory and game-over screens; Chinese text is complete, not a partial fallback.

**Play online:** <https://GoddoNebianU.github.io/bunny-shooter/>

| Menu | Aiming in level 1 | Chinese menu |
| --- | --- | --- |
| ![Bunny Shooter main menu](screenshots/menu.png) | ![Aiming at the first bunnies](screenshots/gameplay.png) | ![Chinese interface](screenshots/chinese-menu.png) |

## Features

- **Slingshot archery** — drag back from the bow to set angle and power; a dotted trajectory and power ring preview the shot.
- **Matter.js projectiles** — arrows rotate with velocity, stick into wood and stone, and pop bunnies on impact.
- **Destructible level furniture** — wood absorbs damage, stone is heavy and tough, ice shatters in one hit, and TNT throws a radial impulse that can chain.
- **Physics causes wins** — bunnies also pop from falling blocks, collapsing towers and TNT blasts, not only direct hits.
- **Ten handcrafted levels** — from a ground-level warm-up to the Carrot Keep; all layouts are stored as data in `src/levels.ts`.
- **Stars and progression** — 1–3 stars based on arrows left, best score per level, sequential unlocks, and a level-select grid; progress is saved locally.
- **Bilingual interface** — English is the default. The visible EN / 中文 switch is on the main menu, level select, HUD, pause screen, victory screen and game-over screen. Every visible label updates immediately, the choice persists in `localStorage`, and `document.documentElement.lang` follows the selection.
- **Pause and full flow** — main menu, level select, pause overlay, win/lose overlays, next level, replay, level select and restart.
- **Camera and feedback** — the camera follows each arrow and pans back to the bow; particles, floating scores, screen shake and camera flash sell the impact.
- **Self-contained presentation** — procedural canvas art for bunnies, carrots, arrows and blocks; WAV sound effects are generated at runtime and played through Howler. No remote images, fonts or audio.

## Controls

| Input | Action |
| --- | --- |
| Press and drag away from the bow | Pull the string; angle, power and predicted arc update |
| Release the drag | Fire the arrow |
| `P` or `Esc` | Pause; press again to resume |
| `R` | Restart the current level |
| `M` | Mute / unmute sound |
| `Esc` while paused | Resume |
| `Esc` on a win/lose screen | Return to the main menu |
| `Enter` | Start / continue from the menu or level select |
| Click `EN` / `中文` | Switch the interface language; saved locally |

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
| Localisation | In-repo English/Chinese dictionary in `src/i18n.ts`; locale, stars, best scores, unlocks and mute in `localStorage` |
| Deployment | GitHub Actions Pages workflow with `actions/configure-pages`, `actions/upload-pages-artifact` and `actions/deploy-pages`; Vite `base: './'` |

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

The project scripts are `dev`, `build` and `preview`; `build` runs the TypeScript check before Vite. Pushes to `main` deploy the built `dist/` to GitHub Pages through `.github/workflows/deploy.yml`.

## Verification notes

- `bun run build` passes: `tsc --noEmit` reports no errors, and Vite transforms 670 modules into a 1,742.25 kB bundle (427.72 kB gzip).
- Browser runs at 1365×768 CSS pixels (1706×960 captured with the 1.25 device pixel ratio). The screenshots above are real captures of the running game.
- English is the default on clean storage. Switching to 中文 updates the menu, level select, HUD, pause, victory and game-over screens immediately, sets `document.documentElement.lang` to `zh-CN`, and persists across reloads.
- Verified in the browser: menu and level select, drag aiming with trajectory preview, arrow sticking, bunny pop and scoring, ice shatter, TNT blast and three-crate chain, block/tower collapse, camera follow and return, restart, mute, pause and resume, win screen with stars, lose screen, next-level unlock and localStorage persistence.
- Levels 1–6 and 8 were cleared end to end during gameplay testing; all 10 layouts were inspected for spawn stability, and the remaining levels’ TNT/bunker and completion-overlay flows were exercised.
- No console or page errors were observed in the Vite dev server or the production preview during the localisation pass.
- GitHub Pages serves the same build from `https://GoddoNebianU.github.io/bunny-shooter/`; the workflow runs on every push to `main` and can also be started manually.

## License

[MIT](LICENSE) © 2026 GoddoNebianU

<https://github.com/GoddoNebianU/bunny-shooter>
