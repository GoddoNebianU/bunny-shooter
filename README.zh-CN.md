# 兔子射手

[English](README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Phaser](https://img.shields.io/badge/Phaser-3.90-8E44AD)](https://phaser.io/)
[![Matter.js](https://img.shields.io/badge/Matter.js-0.20-4B5563)](https://brm.io/matter-js/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Deploy to GitHub Pages](https://github.com/GoddoNebianU/bunny-shooter/actions/workflows/deploy.yml/badge.svg)](https://github.com/GoddoNebianU/bunny-shooter/actions/workflows/deploy.yml)

《兔子射手》是一个用 Bun、Phaser 3 和 Matter.js 制作的物理益智重制版。粉色兔子偷走了胡萝卜：拉开弓弦，看清虚线弹道，把有限的箭射向由木头、石头、冰块和 TNT 搭成的关卡。每只兔子都必须被消灭，箭矢数量有限，星星和最高分保存在 `localStorage`。界面默认使用英文，并在主菜单、HUD、暂停、胜利和失败界面提供一键 EN / 中文 切换；中文文本是完整翻译，不是部分回退。

**在线游玩：** <https://GoddoNebianU.github.io/bunny-shooter/>

| 主菜单 | 第 1 关瞄准 | 中文主菜单 |
| --- | --- | --- |
| ![兔子射手主菜单](screenshots/menu.png) | ![瞄准第一批兔子](screenshots/gameplay.png) | ![中文界面](screenshots/chinese-menu.png) |

## 功能

- **弹弓射箭** — 从弓上向后拖动来调整角度和力度；虚线弹道和力度圆环会预览这一箭。
- **Matter.js 投掷物** — 箭会随速度旋转，插进木头和石头，并在命中时打爆兔子。
- **可破坏的关卡结构** — 木头能吸收伤害，石头沉重坚硬，冰块一击即碎，TNT 会产生可连锁的径向冲击。
- **物理也能通关** — 兔子不只会被箭直接命中，还会被掉落的方块、倒塌的高塔和 TNT 爆炸消灭。
- **十个手工关卡** — 从地面热身到“胡萝卜要塞”；所有布局都以数据形式保存在 `src/levels.ts`。
- **星星与进度** — 根据剩余箭矢获得 1–3 颗星，记录每关最高分，按顺序解锁，并提供选关网格；进度保存在本地。
- **双语界面** — 默认英文。主菜单、选关、HUD、暂停、胜利和失败界面都有可见的 EN / 中文 切换。所有可见文字会立即更新，选择保存在 `localStorage`，`document.documentElement.lang` 也会同步变化。
- **暂停与完整流程** — 主菜单、选关、暂停覆盖层、胜利/失败覆盖层、下一关、重玩、选关和重开。
- **镜头与反馈** — 镜头跟随箭矢，再移回弓的位置；粒子、飘分、屏幕震动和闪光强化命中感。
- **自包含表现** — 兔子、胡萝卜、箭和方块都由 Canvas 程序化绘制；WAV 音效在运行时生成，并通过 Howler 播放。没有远程图片、字体或音频。

## 操作

| 输入 | 动作 |
| --- | --- |
| 从弓上按下并向后拖动 | 拉弓；角度、力度和预测弹道会实时变化 |
| 松开拖动 | 放箭 |
| `P` 或 `Esc` | 暂停；再按一次继续 |
| `R` | 重开当前关卡 |
| `M` | 静音 / 取消静音 |
| 暂停时按 `Esc` | 继续游戏 |
| 胜利/失败界面按 `Esc` | 返回主菜单 |
| `Enter` | 从主菜单或选关界面开始 / 继续 |
| 点击 `EN` / `中文` | 切换界面语言；保存在本地 |

拖动必须超过几个像素，普通点击不会浪费箭。想往右上射，就向左下拉；虚线只估算重力弧线，不计算碰撞。

## 技术栈

| 层级 | 选择 |
| --- | --- |
| 渲染、场景、输入、粒子 | [Phaser 3.90](https://phaser.io/)（WebGL / Canvas 自动选择） |
| 物理 | [Matter.js 0.20](https://brm.io/matter-js/)，通过 Phaser Matter 集成，爆炸直接调用 `Body.applyForce` |
| 语言 | TypeScript 5.9，严格模式 |
| 构建与开发服务器 | [Vite 7.1](https://vite.dev/) + [Bun 1.4](https://bun.sh/) |
| 音频 | [Howler 2.2](https://howlerjs.com/)；WAV 音效在浏览器中合成 |
| UI 与动效 | [GSAP 3.15](https://gsap.com/) 负责分数/覆盖层动画，其余使用 Phaser 补间 |
| 背景地形 | [simplex-noise 4](https://github.com/jwagner/simplex-noise.js) 生成带种子的视差山丘 |
| 工具库 | lodash-es 4.18（`clamp`） |
| 本地化 | `src/i18n.ts` 中的英中词典；语言、星星、最高分、解锁和静音保存在 `localStorage` |
| 部署 | GitHub Actions Pages 工作流，使用 `actions/configure-pages`、`actions/upload-pages-artifact` 和 `actions/deploy-pages`；Vite `base: './'` |

## 快速开始

需要 **Bun 1.4+**。这是一个静态 Vite 应用，没有需要运行的后端。

```bash
bun install
bun run dev
```

打开 <http://localhost:5174>。开发服务器固定使用 `5174` 端口。

生产构建与预览：

```bash
bun run build      # tsc --noEmit && vite build
bun run preview    # 在 :5174 上提供 dist/（先停止开发服务器）
```

项目脚本是 `dev`、`build` 和 `preview`；`build` 会先运行 TypeScript 检查，再交给 Vite。推送到 `main` 后，`.github/workflows/deploy.yml` 会把构建好的 `dist/` 部署到 GitHub Pages。

## 验证记录

- `bun run build` 通过：`tsc --noEmit` 没有报错，Vite 转换了 670 个模块，产物为 1,742.25 kB（gzip 427.72 kB）。
- 浏览器以 1365×768 CSS 像素运行（1.25 设备像素比下截图 1706×960）。上面的截图都是运行中游戏的真实截图。
- 清空存储后默认显示英文。切换到中文后，主菜单、选关、HUD、暂停、胜利和失败界面会立即更新，`document.documentElement.lang` 变为 `zh-CN`，刷新后仍然保持。
- 已在浏览器中验证：主菜单与选关、拖动瞄准与弹道预览、箭矢插住、兔子爆掉与计分、冰块碎裂、TNT 爆炸与三箱连锁、方块/高塔倒塌、镜头跟随与回位、重开、静音、暂停与继续、带星星的胜利界面、失败界面、下一关解锁和 localStorage 持久化。
- 游戏测试期间完整通关了第 1–6 关和第 8 关；检查了全部 10 关的初始稳定性，并验证了其余关卡的 TNT/地堡和通关覆盖层流程。
- 本地化修改期间，Vite 开发服务器和生产预览都没有出现控制台或页面错误。
- GitHub Pages 从 `https://GoddoNebianU.github.io/bunny-shooter/` 提供同一份构建；工作流在每次推送到 `main` 时运行，也可以手动触发。

## 许可证

[MIT](LICENSE) © 2026 GoddoNebianU

<https://github.com/GoddoNebianU/bunny-shooter>
