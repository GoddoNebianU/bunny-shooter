# Bunny Shooter

[简体中文](README.zh-CN.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Phaser](https://img.shields.io/badge/Phaser-3.90-8E44AD)](https://phaser.io/)
[![Matter.js](https://img.shields.io/badge/Matter.js-0.20-4B5563)](https://brm.io/matter-js/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tests](https://img.shields.io/badge/tests-38%20passing-brightgreen)](#tests)
[![Deploy to GitHub Pages](https://github.com/GoddoNebianU/bunny-shooter/actions/workflows/deploy.yml/badge.svg)](https://github.com/GoddoNebianU/bunny-shooter/actions/workflows/deploy.yml)

A bow-and-ricochet physics puzzle. Masked bandit rabbits have raided the carrot patch; you have a limited quiver, a broad night-time arena, and iron plates that throw arrows back. Bank shots off steel, drop bomb arrows into TNT chains, bounce teal bolts around bunkers, and earn stars by finishing with projectiles to spare. Twenty-four hand-built levels across four regions, a chapter level select, saved stars, and a complete English / 中文 interface.

**Play online:** <https://GoddoNebianU.github.io/bunny-shooter/>

| Menu | Level select |
| --- | --- |
| ![Bunny Shooter menu](screenshots/menu.png) | ![Chapter level select](screenshots/level-select.png) |
| **Iron bank shot in Mirror Meadow** | **Bomb chain in Boomberry** |
| ![Ricochet preview and shot](screenshots/gameplay-ricochet.png) | ![Bomb arrows chaining TNT](screenshots/bomb-chain.png) |
| **Desert dusk** | **Frost night** |
| ![Desert chapter](screenshots/desert.png) | ![Frost chapter](screenshots/frost.png) |

**Bomb arrows are concussive:** the blast throws timber and stone, shatters ice, pops rabbits in the core and primes TNT; TNT is the demolition tool.

![Bomb arrow launching the Haywire tower](screenshots/bomb-launch.png)

| Chinese interface | Portrait rotate gate | Mobile landscape |
| --- | --- | --- |
| <img src="screenshots/chinese-menu.png" width="360" alt="Chinese menu"> | <img src="screenshots/mobile-portrait.png" width="180" alt="Portrait rotate gate"> | <img src="screenshots/mobile-landscape.png" width="360" alt="Mobile landscape gameplay"> |

Portrait keeps the arena readable by asking for landscape; `Landscape mode` requests fullscreen and a best-effort orientation lock, while `Continue anyway` keeps the portrait fallback playable.

## Design research

The original **Bunny Shooter** (Best, Cool & Fun Games, 2011) is a physics artillery puzzler, not a slingshot game with bunnies swapped in. Two contemporary write-ups describe the loop and the tools:

- [Adweek, 9 June 2011](https://www.adweek.com/performance-marketing/bunny-shooter-iphone-best-cool-fun-games/) — players aim at bunnies across 2D levels with **a finite number of bullets**; the challenge is puzzle-like and was explicitly compared with Angry Birds.
- [Download Free Games — Bunny Shooter](https://www.download-free-games.com/mobile/bunny-shooter) — the fuller design list: **bounce arrows off metal**, shoot loose rocks, cut ropes, set off bombs; arrow types are **regular**, **explosive**, and **bouncy-ball arrows whose tips detach and bounce**; **60 puzzles** across backyard, Arizona desert, tropical beaches and underground lairs; **three stars for spending as few arrows as possible**.

That research drove the direction here:

- Keep the **archery** identity (a drawn bow, not a slingshot) and the finite-ammo puzzle loop.
- Make **iron a real mechanic**: angled plates reflect shots, and the aim preview draws the bank before you release.
- Implement **three projectiles with different jobs**: a normal arrow, an explosive arrow that applies a real radial impulse and chains TNT, and a bouncing bolt that ricochets off any surface.
- Build levels around **environmental materials and chains**, with 24 compact puzzles across four dusk-lit regions.
- Change the presentation completely from the 2011 cartoon look: paper-cut hills, a serif storybook HUD, brass/teal/coral palette, bandit rabbits, and chapter-based level select.

## Features

### Three projectiles

| Projectile | Behaviour | Best used for |
| --- | --- | --- |
| **Arrow** | Flies point-first, sticks in wood and stone, damages blocks, pops bunnies. Iron plates reflect it at 94 % of its speed. | Direct picks, ice, and bank shots |
| **Bomb arrow** | Explodes on first contact with a 215 px blast; a mass-scaled radial impulse with upward lift throws timber and stone, shatters ice, pops rabbits in the core and primes TNT. | Launching stacks, opening bunkers, TNT chains |
| **Bouncing bolt** | A teal ball-tipped bolt that ricochets off iron, wood, stone, ice, the floor and other projectiles; it does not stick. | Around cover, multi-hit corridors, crowded forts |

The quiver is per level. Click a quiver chip or press `1` / `2` / `3` to switch. When a type runs out, the next stocked type is selected automatically.

Projectiles collide with each other as well as with the world. The camera follows the newest shot and returns to the bow after about 1.5 s, so a second shot can be fired while the first is still airborne; two shots can meet mid-air.

### Materials that change the solution

| Material | HP / behaviour | Why it matters |
| --- | --- | --- |
| **Iron** | Indestructible; arrows and bolts reflect with 94 % restitution; gold chevrons mark the bounce faces | Bank shots, redirects, safe walls |
| **Wood** | 52 HP; splinters into debris | Cheap cover, collapse, TNT scaffolding |
| **Stone** | 245 HP; fixed ruins and perches are immune | Shelters and unbreakable geometry |
| **Ice** | 14 HP; shatters in one hit and arrows pass through | Breakable gates and short-lived cover |
| **TNT** | Explodes on impact or blast with a 235 px radius; chains other TNT after a short fuse | Mass destruction and puzzle combos |

### World, progression and presentation

- **24 handcrafted levels**, six in each of four chapters: Meadow, Desert, Beach, Frost. Each chapter has its own sky, hills, ground, props and light. The campaign contains **94 rabbits**, **105 projectile slots** and **194 block parts**, all defined as data in `src/levels.ts`.
- **Chapter level select** with per-chapter star totals, locked cards, best scores, and a 72-star campaign total. Progress, stars, best scores, locale and mute state persist in `localStorage`.
- **Stars from efficiency**: 1–3 stars depend on the projectiles left when the last bunny pops, with hand-tuned thresholds per level. The win screen animates the stars and shows the new score.
- **Readable aiming**: power percentage, angle in degrees, a dotted arc, and a predicted iron bank (up to three bounces for the bouncing bolt). Bomb arrows preview their blast radius at the predicted impact.
- **Full flow**: menu, chapters, level select, pause, win, loss, next level, replay, restart, menu, mute.
- **Bilingual UI**: English is the default and every label switches to Chinese instantly on the menu, level select, HUD, pause, win and loss screens. The language choice persists and updates `document.documentElement.lang`.
- **Mobile handling**: touch drag aiming and tappable quiver/controls. Portrait phones get a designed rotate gate with a best-effort fullscreen/landscape button and a “continue anyway” fallback; landscape is the intended mobile layout.

## Controls

| Input | Action |
| --- | --- |
| Drag back from the bow and release | Aim and fire; angle, power and predicted path update live |
| `1` / `2` / `3`, or tap a quiver chip | Switch arrow / bomb / bouncing bolt |
| `P` or `Esc` | Pause / resume |
| `R` | Restart the level |
| `M` | Mute / unmute |
| `Esc` on a win or loss screen | Return to the menu |
| `Enter` | Start / continue from the menu or level select |
| Click `EN` / `中文` | Switch language immediately; saved locally |

A drag must travel more than a few pixels, so a plain tap does not waste a shot. To shoot up and right, pull down and left.

## Level guide

| Chapter | Levels | Signature pieces |
| --- | --- | --- |
| **Meadow** | 1 First Draw · 2 Timber Yard · 3 Mirror Meadow · 4 Boomberry · 5 Bounce House · 6 Haywire | Direct shots, ice, the first iron ramp, the first bomb chain, the first bouncing bolt |
| **Desert** | 7 Dune Ridge · 8 Scorched Gulch · 9 Mirror Dunes · 10 Cactus Cradle · 11 Iron Mesa · 12 Sunken Temple | High perches, blast pits, angled mirror halls, stone bunkers with TNT attics |
| **Beach** | 13 Tide Line · 14 Pier Pressure · 15 Cannon Cove · 16 Shell Bank · 17 Driftwood Keep · 18 Lagoon Gate | Driftwood forts, buoy plates, triple-TNT piles, ice gates |
| **Frost** | 19 First Frost · 20 Glacier Steps · 21 Frozen Vault · 22 Mirror Ice · 23 Whiteout · 24 The Long Night | Ice vaults, long stair banks, TNT roofs, the six-rabbit finale |

## Tech stack

| Layer | Choice |
| --- | --- |
| Rendering, scenes, input, particles | [Phaser 3.90](https://phaser.io/) (WebGL / Canvas auto) |
| Physics | [Matter.js 0.20](https://brm.io/matter-js/), with direct force application for blasts and custom reflection handling for iron |
| Language | TypeScript 5.9, strict |
| Build and dev server | [Vite 7.1](https://vite.dev/) with [Bun 1.4](https://bun.sh/) |
| Tests | [Vitest 5](https://vitest.dev/) over pure reflection, blast, ray-cast, scoring and level-validation modules |
| Audio | [Howler 2.2](https://howlerjs.com/); WAV effects synthesised at runtime, including a metal ricochet ping and a bouncing-bolt wobble |
| UI and motion | [GSAP 3](https://gsap.com/) for overlays and score pops, Phaser tweens elsewhere |
| Background terrain | [simplex-noise 4](https://github.com/jwagner/simplex-noise.js) for seeded paper-cut ridges |
| Persistence | `localStorage` for locale, mute, unlock progress, stars and best scores |
| Deployment | GitHub Actions Pages workflow; `base: './'` |

## Quick start

Requires **Bun 1.4+**. This is a static Vite app; there is no backend.

```bash
bun install
bun run dev        # http://localhost:5174
bun run test       # 38 unit tests
bun run build      # tsc --noEmit && vite build
bun run preview    # serve dist/ on :5174
```

`bun run check` runs the type check and the tests together. Pushes to `main` run the tests, build, and deploy `dist/` to GitHub Pages through `.github/workflows/deploy.yml`.

## Tests

Pure logic is kept out of Phaser and tested in `tests/`:

- `reflection.test.ts` — normal orientation, head-on and angled reflection, restitution, 45° banks, screen-space angles.
- `blast.test.ts` — linear falloff, centre lift, radial direction, mass scaling, blast core, out-of-range.
- `ray.test.ts` — segment/polygon hits, misses, nearest face, rotated plates, resulting reflection.
- `scoring.test.ts` — star thresholds, quiver totals, automatic projectile selection.
- `levels.test.ts` — all shipped levels pass structural validation: sequential ids, themes, bounds, supported bunnies, enough ammo, valid star thresholds, material and mechanic coverage.

## Verification notes

- `bun run test`: **38 tests in 5 files pass**.
- `bun run build`: `tsc --noEmit` passes; Vite transforms **675 modules** into a **1,775 kB** bundle (**438 kB gzip**) and a 2.1 kB stylesheet.
- **All 24 levels were created in the running game** in a browser sweep with no console or page errors; every bunny starts inside the 1280 px viewport.
- Representative mechanics were played end to end in Chromium:
  - iron bank: the aim preview drew the gold bounce and the released arrow reflected off the plate (Mirror Meadow);
  - bomb launch and chain: a bomb on Haywire threw the tower's planks into the air, and one bomb into the three crates of Boomberry chained the TNT and saved three stars;
  - bouncing bolt: a ricochet off the stone wall popped the rabbit in front of the wall (Bounce House);
  - pause, EN/中文 switching, loss, restart, win, star animation, unlock and level-select chapter switching were exercised.
- Screenshots are real captures of the running game: desktop at **1280×720**, portrait at **390×844** (rotate gate), and mobile landscape at **844×390**.
- Solvability of all 24 handcrafted layouts is not proven by an automated solver. Every layout was structurally checked and the later chapters are tuned around the three projectile types; specific star targets may still move after more human playtesting.

## License

[MIT](LICENSE) © 2026 GoddoNebianU

<https://github.com/GoddoNebianU/bunny-shooter>
