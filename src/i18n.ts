export type Locale = "en" | "zh-CN";

const STORAGE_KEY = "bunny-shooter-locale-v1";

const EN = {
  "doc.title": "Bunny Shooter",
  "common.soundOn": "SOUND ON",
  "common.soundOff": "SOUND OFF",
  "common.menu": "MENU",
  "common.best": "BEST {score}",

  "menu.title": "BUNNY SHOOTER",
  "menu.kicker": "A RICOCHET PUZZLE",
  "menu.tagline": "The carrots were never theirs.",
  "menu.play": "PLAY",
  "menu.levelSelect": "LEVEL SELECT",
  "menu.continue": "CONTINUE · LEVEL {n}",
  "menu.stars": "{stars} / {total} STARS",
  "menu.controls":
    "Drag back from the bow, release to fire.  1/2/3 switch quiver  ·  P/Esc pause  ·  R restart  ·  M mute",
  "menu.features": "IRON RICOCHETS  ·  BOMB ARROWS  ·  BOUNCING BOLTS  ·  {n} LEVELS",
  "menu.footer": "Bounce iron. Blast timber. Bring the carrots home.",

  "select.title": "LEVEL SELECT",
  "select.stars": "{stars} / {total} STARS",
  "select.earn": "Three stars for finishing with projectiles to spare.",
  "select.footer": "Choose a chapter, then a level  ·  Esc for menu",
  "select.locked": "LOCKED",
  "select.clearLevel": "Clear level {n}",
  "select.play": "PLAY",
  "select.chapterStars": "{stars} / {total}",

  "theme.meadow": "MEADOW",
  "theme.desert": "DESERT",
  "theme.beach": "BEACH",
  "theme.frost": "FROST",

  "game.level": "LEVEL {n}",
  "game.score": "SCORE {n}",
  "game.boom": "BOOM!",
  "game.winTitle": "LEVEL CLEARED!",
  "game.finalTitle": "LONG NIGHT ENDS!",
  "game.loseTitle": "QUIVER EMPTY",
  "game.winSubtitle": "{name} — {score} points",
  "game.loseSubtitleOne": "1 bunny still hopping",
  "game.loseSubtitleMany": "{n} bunnies still hopping",
  "game.shotsLeftScore": "Shots left: {shots}   ·   Score: {score}",
  "game.scoreOnly": "Score: {score}",
  "game.newLevel": "NEW LEVEL UNLOCKED",
  "game.newBest": "NEW BEST SCORE",
  "game.nextLevel": "NEXT LEVEL",
  "game.levelSelect": "LEVEL SELECT",
  "game.replay": "REPLAY",
  "game.tryAgain": "TRY AGAIN",

  "pause.title": "PAUSED",
  "pause.controls": "1 / 2 / 3 switch arrows   ·   iron plates ricochet",
  "pause.hint": "Drag back from the bow to aim",
  "pause.resume": "RESUME",
  "pause.restart": "RESTART",
  "pause.menu": "MAIN MENU",

  "level.1.name": "First Draw",
  "level.1.hint": "Drag back, release, and read the dotted arc.",
  "level.2.name": "Timber Yard",
  "level.2.hint": "Wood breaks. Ice shatters. Start with the tower.",
  "level.3.name": "Mirror Meadow",
  "level.3.hint": "Iron plates throw arrows back. Bank the shot.",
  "level.4.name": "Boomberry",
  "level.4.hint": "Bomb arrows explode on contact and chain TNT.",
  "level.5.name": "Bounce House",
  "level.5.hint": "The teal bolt ricochets instead of sticking.",
  "level.6.name": "Haywire",
  "level.6.hint": "Mix the quiver: iron, TNT, and a very tall tower.",
  "level.7.name": "Dune Ridge",
  "level.7.hint": "Two ledges, one long bank off the iron.",
  "level.8.name": "Scorched Gulch",
  "level.8.hint": "Drop a bomb into the canyon. Mind the blast.",
  "level.9.name": "Mirror Dunes",
  "level.9.hint": "Two iron mirrors and one hidden rabbit.",
  "level.10.name": "Cactus Cradle",
  "level.10.hint": "A platform, a fuse, and a very cold wall.",
  "level.11.name": "Iron Mesa",
  "level.11.hint": "Every plate is a mirror. Pick your angle.",
  "level.12.name": "Sunken Temple",
  "level.12.hint": "The vault is sealed. The roof is not.",
  "level.13.name": "Tide Line",
  "level.13.hint": "Driftwood stacks and a buoy that bites back.",
  "level.14.name": "Pier Pressure",
  "level.14.hint": "Climb the pier, then crack the ice.",
  "level.15.name": "Cannon Cove",
  "level.15.hint": "Three crates of TNT. Two bombs. Go.",
  "level.16.name": "Shell Bank",
  "level.16.hint": "Iron mirrors, high ledges, one long bank shot.",
  "level.17.name": "Driftwood Keep",
  "level.17.hint": "Break the keep or blow the roof clean off.",
  "level.18.name": "Lagoon Gate",
  "level.18.hint": "The gate is ice. The gatekeeper is TNT.",
  "level.19.name": "First Frost",
  "level.19.hint": "Ice shatters in one hit. Use it.",
  "level.20.name": "Glacier Steps",
  "level.20.hint": "Three ledges, one bouncing bolt.",
  "level.21.name": "Frozen Vault",
  "level.21.hint": "Stone walls, an ice roof, a TNT attic.",
  "level.22.name": "Mirror Ice",
  "level.22.hint": "Iron doesn't freeze. Bank through it.",
  "level.23.name": "Whiteout",
  "level.23.hint": "Everything at once. Keep the quiver straight.",
  "level.24.name": "The Long Night",
  "level.24.hint": "The last rabbit court. Every trick counts.",
};

export type MessageKey = keyof typeof EN;

const ZH: Record<MessageKey, string> = {
  "doc.title": "兔子射手",
  "common.soundOn": "音效开",
  "common.soundOff": "音效关",
  "common.menu": "主菜单",
  "common.best": "最高 {score}",

  "menu.title": "兔子射手",
  "menu.kicker": "反弹解谜",
  "menu.tagline": "胡萝卜从来就不属于它们。",
  "menu.play": "开始游戏",
  "menu.levelSelect": "选择关卡",
  "menu.continue": "继续 · 第 {n} 关",
  "menu.stars": "{stars} / {total} 颗星",
  "menu.controls":
    "从弓上向后拖动，松手放箭。  1/2/3 切换箭袋  ·  P/Esc 暂停  ·  R 重开  ·  M 静音",
  "menu.features": "铁板反弹  ·  爆炸箭  ·  弹珠箭  ·  {n} 关",
  "menu.footer": "弹铁板，炸木箱，把胡萝卜带回家。",

  "select.title": "选择关卡",
  "select.stars": "{stars} / {total} 颗星",
  "select.earn": "剩余投射物越多，获得的星星越多。",
  "select.footer": "先选章节，再选关卡  ·  Esc 返回主菜单",
  "select.locked": "未解锁",
  "select.clearLevel": "先通过第 {n} 关",
  "select.play": "开始",
  "select.chapterStars": "{stars} / {total}",

  "theme.meadow": "草甸",
  "theme.desert": "沙漠",
  "theme.beach": "海滩",
  "theme.frost": "冰原",

  "game.level": "第 {n} 关",
  "game.score": "得分 {n}",
  "game.boom": "轰！",
  "game.winTitle": "关卡通过！",
  "game.finalTitle": "长夜结束！",
  "game.loseTitle": "箭袋空了",
  "game.winSubtitle": "{name} — {score} 分",
  "game.loseSubtitleOne": "还有 1 只兔子在蹦跶",
  "game.loseSubtitleMany": "还有 {n} 只兔子在蹦跶",
  "game.shotsLeftScore": "剩余投射物：{shots}   ·   得分：{score}",
  "game.scoreOnly": "得分：{score}",
  "game.newLevel": "解锁新关卡",
  "game.newBest": "新最高分",
  "game.nextLevel": "下一关",
  "game.levelSelect": "选择关卡",
  "game.replay": "重玩",
  "game.tryAgain": "再试一次",

  "pause.title": "已暂停",
  "pause.controls": "1 / 2 / 3 切换箭矢   ·   铁板会反弹",
  "pause.hint": "从弓上向后拖动来瞄准",
  "pause.resume": "继续游戏",
  "pause.restart": "重开",
  "pause.menu": "主菜单",

  "level.1.name": "第一箭",
  "level.1.hint": "向后拖动，松手放箭，读准虚线弧。",
  "level.2.name": "木料场",
  "level.2.hint": "木头会断，冰块会碎。先拆塔。",
  "level.3.name": "镜草甸",
  "level.3.hint": "铁板会把箭弹回来，打出反弹。",
  "level.4.name": "浆果轰鸣",
  "level.4.hint": "炸弹箭一碰就炸，还能引爆 TNT。",
  "level.5.name": "弹跳屋",
  "level.5.hint": "青色弹珠箭不会插住，它会一直弹。",
  "level.6.name": "乱麻",
  "level.6.hint": "铁板、TNT、木塔，混着用。",
  "level.7.name": "沙丘山脊",
  "level.7.hint": "两层石台，一次长距离铁板反弹。",
  "level.8.name": "灼热峡谷",
  "level.8.hint": "把炸弹丢进峡谷，离爆心远点。",
  "level.9.name": "镜面沙海",
  "level.9.hint": "两面铁镜，一只藏起来的兔子。",
  "level.10.name": "仙人掌摇篮",
  "level.10.hint": "平台、引信，还有一堵冰墙。",
  "level.11.name": "钢铁台地",
  "level.11.hint": "每块铁板都是镜子，角度自己挑。",
  "level.12.name": "沉没神庙",
  "level.12.hint": "地窖封死了，屋顶可没有。",
  "level.13.name": "潮汐线",
  "level.13.hint": "浮木堆和一只会咬人的浮标。",
  "level.14.name": "栈桥压力",
  "level.14.hint": "爬上栈桥，再敲碎冰层。",
  "level.15.name": "炮火湾",
  "level.15.hint": "三箱 TNT，两枚炸弹，动手。",
  "level.16.name": "贝壳银行",
  "level.16.hint": "铁镜、高台，一次长距离反弹。",
  "level.17.name": "浮木要塞",
  "level.17.hint": "拆墙，或者直接掀掉屋顶。",
  "level.18.name": "泻湖之门",
  "level.18.hint": "门是冰做的，守门的是 TNT。",
  "level.19.name": "初霜",
  "level.19.hint": "冰一碰就碎，好好利用。",
  "level.20.name": "冰川台阶",
  "level.20.hint": "三层高台，一颗弹珠。",
  "level.21.name": "冰封金库",
  "level.21.hint": "石墙、冰顶、TNT 阁楼。",
  "level.22.name": "镜面冰原",
  "level.22.hint": "铁板不会结冰，穿过去。",
  "level.23.name": "白夜",
  "level.23.hint": "所有机关一起上，握稳你的箭袋。",
  "level.24.name": "长夜",
  "level.24.hint": "最后一座兔子法庭，每一招都要用上。",
};

const DICTS: Record<Locale, Record<MessageKey, string>> = { en: EN, "zh-CN": ZH };

function readLocale(): Locale {
  if (typeof localStorage === "undefined") return "en";
  try {
    return localStorage.getItem(STORAGE_KEY) === "zh-CN" ? "zh-CN" : "en";
  } catch {
    return "en";
  }
}

let current: Locale = readLocale();
const listeners = new Set<(locale: Locale) => void>();

export function getLocale(): Locale {
  return current;
}

export function t(key: MessageKey, params?: Record<string, string | number>): string {
  const template = DICTS[current][key];
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) => {
    const value = params[name];
    return value === undefined ? `{${name}}` : String(value);
  });
}

export function levelName(id: number): string {
  return t(`level.${id}.name` as MessageKey);
}

export function levelHint(id: number): string {
  return t(`level.${id}.hint` as MessageKey);
}

function applyDocumentLocale(): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = current;
  document.title = t("doc.title");
}

export function setLocale(next: Locale): void {
  if (next !== "en" && next !== "zh-CN") return;
  if (next === current) return;
  current = next;
  try {
    localStorage.setItem(STORAGE_KEY, current);
  } catch {
    // Storage may be blocked; the current session still switches.
  }
  applyDocumentLocale();
  for (const listener of [...listeners]) listener(current);
}

export function onLocaleChange(listener: (locale: Locale) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

applyDocumentLocale();
