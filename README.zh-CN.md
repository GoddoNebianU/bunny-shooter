# 兔子射手

[English](README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Bun](https://img.shields.io/badge/Bun-1.4-000000?logo=bun&logoColor=white)](https://bun.sh/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Phaser](https://img.shields.io/badge/Phaser-3.90-8E44AD)](https://phaser.io/)
[![Matter.js](https://img.shields.io/badge/Matter.js-0.20-4B5563)](https://brm.io/matter-js/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tests](https://img.shields.io/badge/tests-38%20passing-brightgreen)](#测试)
[![Deploy to GitHub Pages](https://github.com/GoddoNebianU/bunny-shooter/actions/workflows/deploy.yml/badge.svg)](https://github.com/GoddoNebianU/bunny-shooter/actions/workflows/deploy.yml)

一款以弓箭与反弹为核心的物理解谜游戏。戴面罩的强盗兔子偷走了胡萝卜；你只有有限的箭袋、一片夜色中的宽阔靶场，以及会把箭弹回来的铁板。借铁板打反弹，把炸弹箭丢进 TNT 连锁，让青色弹珠箭在掩体间来回跳，最后用剩余投射物换取星星。四个地区、二十四张手工关卡、章节式选关、本地保存的星星，以及完整的中文 / English 界面。

**在线游玩：** <https://GoddoNebianU.github.io/bunny-shooter/>

| 主菜单 | 选择关卡 |
| --- | --- |
| ![兔子射手主菜单](screenshots/menu.png) | ![章节式选关](screenshots/level-select.png) |
| **镜草甸的铁板反弹** | **浆果轰鸣的炸弹连锁** |
| ![反弹预览与实弹反弹](screenshots/gameplay-ricochet.png) | ![炸弹箭引爆 TNT](screenshots/bomb-chain.png) |
| **沙漠暮色** | **冰原长夜** |
| ![沙漠章节](screenshots/desert.png) | ![冰原章节](screenshots/frost.png) |

**炸弹箭是冲击型武器：** 爆心会掀飞木石、震碎冰块、消灭核心范围内的兔子并点燃 TNT；真正拆房子的是 TNT。

![炸弹箭掀飞乱麻关卡的木塔](screenshots/bomb-launch.png)

| 中文界面 | 竖屏横屏提示 | 移动横屏 |
| --- | --- | --- |
| <img src="screenshots/chinese-menu.png" width="360" alt="中文主菜单"> | <img src="screenshots/mobile-portrait.png" width="180" alt="竖屏横屏提示"> | <img src="screenshots/mobile-landscape.png" width="360" alt="移动横屏游戏"> |

竖屏会用横屏提示保证靶场可读；`横屏模式` 会请求全屏并尽力锁定方向，`仍然继续` 则保留可玩的竖屏回退。

## 设计调研

原版 **Bunny Shooter**（Best, Cool & Fun Games，2011）是一款物理弹道解谜游戏，而不是“把愤怒的小鸟换成兔子”的换皮游戏。两篇当时的介绍写清了核心循环和道具：

- [Adweek，2011 年 6 月 9 日](https://www.adweek.com/performance-marketing/bunny-shooter-iphone-best-cool-fun-games/)：玩家在 2D 关卡中用**有限数量的子弹**瞄准兔子；挑战更接近解谜，并被明确拿来和《愤怒的小鸟》比较。
- [Download Free Games — Bunny Shooter](https://www.download-free-games.com/mobile/bunny-shooter)：更完整的设计清单：**箭可以打在金属上反弹**、可以打松岩石、射断绳索、引爆炸弹；箭分为**普通箭、爆炸箭、会弹跳的球头箭**；共有 **60 个谜题**，场景包括后院、亚利桑那沙漠、热带海滩和地下巢穴；**用越少的箭通关，星级越高（三星）**。

调研直接决定了本作的方向：

- 保留**弓箭**身份（拉弓，而不是弹弓）和有限弹药的解谜循环。
- 让**铁板成为真正的机制**：斜置铁板会反射箭矢，瞄准时就把反弹路径画出来。
- 实现**三种用途不同的投射物**：普通箭、会产生真实径向冲量并引爆 TNT 的炸弹箭、能在任何表面反弹的弹珠箭。
- 关卡围绕**环境材质与连锁**设计，共 24 个紧凑谜题，分布在四个暮色地区。
- 彻底更换 2011 年的卡通外观：剪纸山脊、衬线故事书式 HUD、黄铜/青绿/珊瑚配色、强盗兔子、章节式选关。

## 特色

### 三种投射物

| 投射物 | 行为 | 适合 |
| --- | --- | --- |
| **普通箭** | 箭头朝前飞行，会插进木头和石头、伤害方块、射爆兔子；铁板以 94% 的速度把它弹回。 | 精确点杀、碎冰、铁板反弹 |
| **炸弹箭** | 首次接触即爆炸，215 px 半径；按质量施加带上升分量的径向冲量，掀飞木石、震碎冰块、消灭爆心兔子并引爆 TNT。 | 掀翻堆叠、炸开地堡、TNT 连锁 |
| **弹珠箭** | 青色球头箭，碰到铁、木、石、冰、地面和其他投射物都会反弹，不会插住。 | 绕过掩体、走廊多段命中、拥挤堡垒 |

每个关卡的箭袋数量固定。点击箭袋格子或按 `1` / `2` / `3` 切换；当前类型耗尽后会自动选择还有库存的类型。

投射物之间也会碰撞。镜头会跟随最新的一发射击，并在约 1.5 秒后回到弓位；因此第一发还在空中时就可以射出第二发，两支箭可能在空中相撞。

### 会改变解法的材质

| 材质 | 耐久 / 行为 | 解谜意义 |
| --- | --- | --- |
| **铁** | 不可破坏；箭与弹珠以 94% 恢复系数反弹；金色人字纹标出反弹面 | 反弹、改向、安全墙 |
| **木** | 52 点耐久；碎成木屑 | 廉价掩体、坍塌、TNT 支架 |
| **石** | 245 点耐久；固定的遗迹和石台免疫伤害 | 庇护所与不可破坏的关卡几何 |
| **冰** | 14 点耐久；一击碎裂，箭会穿透 | 可破坏的门与短暂掩体 |
| **TNT** | 受击或被爆炸波及即爆，235 px 半径，短暂引信后连锁其他 TNT | 大范围破坏与组合解 |

### 世界、进度与表现

- **24 张手工关卡**，四个章节各 6 关：草甸、沙漠、海滩、冰原。每个章节有独立的天空、山脊、地面、道具与光照。战役共有 **94 只兔子**、**105 个投射物槽位** 和 **194 个方块部件**，全部以数据形式写在 `src/levels.ts`。
- **章节式选关**：每章星星总数、未解锁卡牌、最高分，以及 72 星的总进度。进度、星星、最高分、语言和静音状态都保存在 `localStorage`。
- **效率星级**：最后一只兔子被消灭时，根据剩余投射物给 1–3 星；每关阈值手工调整。胜利界面会播放星星动画并显示得分。
- **可读的瞄准**：力度百分比、角度、虚线弧，以及铁板反弹预测（弹珠箭最多预测三次反弹）。炸弹箭会在预测落点显示爆炸半径。
- **完整流程**：主菜单、章节、选关、暂停、胜利、失败、下一关、重玩、重开、返回菜单、静音。
- **双语界面**：默认英文；主菜单、选关、HUD、暂停、胜利和失败界面都能即时切换为中文。选择会持久保存，并更新 `document.documentElement.lang`。
- **移动端处理**：支持触摸拖动瞄准，箭袋和按钮可点按。竖屏手机显示设计过的横屏提示页，附带尽力而为的全屏/横屏按钮和“仍然继续”的回退；横屏是推荐的移动布局。

## 操作

| 输入 | 动作 |
| --- | --- |
| 从弓上向后拖动并松手 | 瞄准并射击；角度、力度和预测路径实时更新 |
| `1` / `2` / `3`，或点按箭袋格子 | 切换普通箭 / 炸弹箭 / 弹珠箭 |
| `P` 或 `Esc` | 暂停 / 继续 |
| `R` | 重开本关 |
| `M` | 静音 / 取消静音 |
| 胜利或失败界面按 `Esc` | 返回主菜单 |
| `Enter` | 从菜单或选关开始 / 继续 |
| 点击 `EN` / `中文` | 立即切换语言；本地保存 |

拖动距离太短不会放箭，普通点击不会浪费投射物。要向右上方射击，就向左下方拖动。

## 关卡一览

| 章节 | 关卡 | 标志性机关 |
| --- | --- | --- |
| **草甸** | 1 第一箭 · 2 木料场 · 3 镜草甸 · 4 浆果轰鸣 · 5 弹跳屋 · 6 乱麻 | 直射、冰墙、第一块铁斜板、第一次炸弹连锁、第一支弹珠箭 |
| **沙漠** | 7 沙丘山脊 · 8 灼热峡谷 · 9 镜面沙海 · 10 仙人掌摇篮 · 11 钢铁台地 · 12 沉没神庙 | 高石台、爆炸坑、斜面镜厅、带 TNT 阁楼的石堡 |
| **海滩** | 13 潮汐线 · 14 栈桥压力 · 15 炮火湾 · 16 贝壳银行 · 17 浮木要塞 · 18 泻湖之门 | 浮木堡垒、浮标铁板、三连 TNT、冰门 |
| **冰原** | 19 初霜 · 20 冰川台阶 · 21 冰封金库 · 22 镜面冰原 · 23 白夜 · 24 长夜 | 冰窖、长距离阶梯反弹、TNT 屋顶、六兔终局 |

## 技术栈

| 层 | 选择 |
| --- | --- |
| 渲染、场景、输入、粒子 | [Phaser 3.90](https://phaser.io/)（WebGL / Canvas 自动） |
| 物理 | [Matter.js 0.20](https://brm.io/matter-js/)；爆炸直接施力，铁板使用自定义反射处理 |
| 语言 | TypeScript 5.9，严格模式 |
| 构建与开发服务器 | [Vite 7.1](https://vite.dev/) + [Bun 1.4](https://bun.sh/) |
| 测试 | [Vitest 5](https://vitest.dev/)，覆盖纯反射、爆炸、射线、计分和关卡校验模块 |
| 音效 | [Howler 2.2](https://howlerjs.com/)；运行时合成 WAV，包括金属反弹“叮”和弹珠箭的弹跳声 |
| UI 与动效 | [GSAP 3](https://gsap.com/) 负责遮罩和得分弹出，其余用 Phaser tween |
| 背景地形 | [simplex-noise 4](https://github.com/jwagner/simplex-noise.js) 生成带种子的剪纸山脊 |
| 存档 | `localStorage` 保存语言、静音、解锁、星星和最高分 |
| 部署 | GitHub Actions Pages；Vite `base: './'` |

## 快速开始

需要 **Bun 1.4+**。这是一个静态 Vite 应用，没有后端。

```bash
bun install
bun run dev        # http://localhost:5174
bun run test       # 38 个单元测试
bun run build      # tsc --noEmit && vite build
bun run preview    # 在 :5174 预览 dist/
```

`bun run check` 会同时运行类型检查和测试。推送到 `main` 后，工作流会运行测试、构建，并把 `dist/` 部署到 GitHub Pages。

## 测试

纯逻辑与 Phaser 分离，放在 `tests/`：

- `reflection.test.ts` — 法线定向、正面/斜面反射、恢复系数、45° 反弹、屏幕坐标角度。
- `blast.test.ts` — 线性衰减、中心上抛、径向方向、质量缩放、爆心、距离外无效。
- `ray.test.ts` — 线段/多边形命中、未命中、最近面、旋转铁板与反射结果。
- `scoring.test.ts` — 星级阈值、箭袋总数、自动选择投射物。
- `levels.test.ts` — 所有正式关卡通过结构校验：编号连续、主题、边界、兔子有支撑、弹药充足、星级阈值合法、材质与机制覆盖。

## 验证记录

- `bun run test`：**5 个文件、38 个测试全部通过**。
- `bun run build`：`tsc --noEmit` 通过；Vite 打包 **675 个模块**，主包 **1,775 kB**（**438 kB gzip**），样式 2.1 kB。
- **24 个关卡都在运行中的游戏里创建过**，浏览器巡检无控制台或页面错误；所有兔子在 1280 px 视野内开局可见。
- 在 Chromium 中实际游玩验证了代表性机制：
  - 铁板反弹：瞄准预览画出金色反弹线，松手后箭矢真的从铁板弹开（镜草甸）；
  - 炸弹掀飞与连锁：乱麻关卡的一枚炸弹把木塔木板掀上天；浆果轰鸣的一枚炸弹打进三箱 TNT，连锁清场并拿到三星；
  - 弹珠箭：借石墙反弹，射爆墙前的兔子（弹跳屋）；
  - 暂停、中英切换、失败、重开、胜利、星星动画、解锁与章节切换都已走通。
- 截图均为运行中的真实画面：桌面 **1280×720**、竖屏 **390×844**（横屏提示）、移动横屏 **844×390**。
- 没有自动求解器能证明全部 24 张手工关卡均可解。所有布局都做了结构校验，后段关卡围绕三种投射物调校；个别星级阈值可能还需更多真人试玩后微调。

## 许可证

[MIT](LICENSE) © 2026 GoddoNebianU

<https://github.com/GoddoNebianU/bunny-shooter>
