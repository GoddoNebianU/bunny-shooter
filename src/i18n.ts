export type Locale = "en" | "zh-CN";

const STORAGE_KEY = "bunny-shooter-locale-v1";

const EN = {
  "doc.title": "Bunny Shooter",
  "common.soundOn": "SOUND ON",
  "common.soundOff": "SOUND OFF",
  "common.menu": "MENU",
  "common.best": "BEST {score}",

  "menu.title": "BUNNY SHOOTER",
  "menu.tagline": "The carrots are ours.",
  "menu.play": "PLAY",
  "menu.levelSelect": "LEVEL SELECT",
  "menu.continue": "CONTINUE · LEVEL {n}",
  "menu.controls":
    "Drag back from the bow, release to fire. Pop every bunny.  P/Esc pause  ·  R restart  ·  M mute",
  "menu.footer": "A tiny physics archery game",

  "select.title": "LEVEL SELECT",
  "select.stars": "{stars} / 30 STARS",
  "select.earn": "Earn stars by finishing with arrows to spare.",
  "select.footer": "Click a level to play  ·  Esc for menu",
  "select.locked": "LOCKED",
  "select.clearLevel": "Clear level {n}",

  "game.level": "LEVEL {n}",
  "game.restart": "RESTART",
  "game.pause": "PAUSE",
  "game.score": "SCORE {n}",
  "game.boom": "BOOM!",
  "game.winTitle": "LEVEL CLEARED!",
  "game.finalTitle": "KINGDOM SAVED!",
  "game.loseTitle": "OUT OF ARROWS",
  "game.winSubtitle": "{name} — {score} points",
  "game.loseSubtitleOne": "1 bunny still hopping",
  "game.loseSubtitleMany": "{n} bunnies still hopping",
  "game.arrowsLeftScore": "Arrows left: {arrows}   ·   Score: {score}",
  "game.scoreOnly": "Score: {score}",
  "game.newLevel": "NEW LEVEL UNLOCKED",
  "game.newBest": "NEW BEST SCORE",
  "game.nextLevel": "NEXT LEVEL",
  "game.levelSelect": "LEVEL SELECT",
  "game.replay": "REPLAY",
  "game.tryAgain": "TRY AGAIN",

  "pause.title": "PAUSED",
  "pause.hint": "Press P or Esc to resume",
  "pause.resume": "RESUME",
  "pause.restart": "RESTART",
  "pause.menu": "MAIN MENU",

  "level.1.name": "Wake-Up Call",
  "level.1.hint": "Drag back from the bow, then let go.",
  "level.2.name": "Glass Garden",
  "level.2.hint": "Ice shatters in a single hit.",
  "level.3.name": "Boom Juice",
  "level.3.hint": "Red crates go boom. Keep your ears on.",
  "level.4.name": "Twin Towers",
  "level.4.hint": "Hit low and let gravity do the work.",
  "level.5.name": "High Hopes",
  "level.5.hint": "Aim high — the farthest ledge is a moon shot.",
  "level.6.name": "Chain Reaction",
  "level.6.hint": "Three red crates. One very big bang.",
  "level.7.name": "Tower of Fluff",
  "level.7.hint": "That tower is wobbly. Be rude to the base.",
  "level.8.name": "Frozen Fort",
  "level.8.hint": "The cellar is cold. Send in the TNT.",
  "level.9.name": "The Bunker",
  "level.9.hint": "Stone takes a beating. TNT takes a hint.",
  "level.10.name": "Carrot Keep",
  "level.10.hint": "Everything you learned. One last castle.",
};

export type MessageKey = keyof typeof EN;

const ZH: Record<MessageKey, string> = {
  "doc.title": "兔子射手",
  "common.soundOn": "音效开",
  "common.soundOff": "音效关",
  "common.menu": "主菜单",
  "common.best": "最高 {score}",

  "menu.title": "兔子射手",
  "menu.tagline": "胡萝卜是我们的。",
  "menu.play": "开始游戏",
  "menu.levelSelect": "选择关卡",
  "menu.continue": "继续 · 第 {n} 关",
  "menu.controls":
    "从弓上向后拖动，松手放箭。射爆所有兔子。  P/Esc 暂停  ·  R 重开  ·  M 静音",
  "menu.footer": "一款小巧的物理射箭游戏",

  "select.title": "选择关卡",
  "select.stars": "{stars} / 30 颗星",
  "select.earn": "剩余箭矢越多，获得的星星越多。",
  "select.footer": "点击关卡开始  ·  Esc 返回主菜单",
  "select.locked": "未解锁",
  "select.clearLevel": "先通过第 {n} 关",

  "game.level": "第 {n} 关",
  "game.restart": "重开",
  "game.pause": "暂停",
  "game.score": "得分 {n}",
  "game.boom": "轰！",
  "game.winTitle": "关卡通过！",
  "game.finalTitle": "王国得救！",
  "game.loseTitle": "箭已用尽",
  "game.winSubtitle": "{name} — {score} 分",
  "game.loseSubtitleOne": "还有 1 只兔子在蹦跶",
  "game.loseSubtitleMany": "还有 {n} 只兔子在蹦跶",
  "game.arrowsLeftScore": "剩余箭矢：{arrows}   ·   得分：{score}",
  "game.scoreOnly": "得分：{score}",
  "game.newLevel": "解锁新关卡",
  "game.newBest": "新最高分",
  "game.nextLevel": "下一关",
  "game.levelSelect": "选择关卡",
  "game.replay": "重玩",
  "game.tryAgain": "再试一次",

  "pause.title": "已暂停",
  "pause.hint": "按 P 或 Esc 继续",
  "pause.resume": "继续游戏",
  "pause.restart": "重开",
  "pause.menu": "主菜单",

  "level.1.name": "起床号",
  "level.1.hint": "从弓上向后拖动，然后松手。",
  "level.2.name": "玻璃花园",
  "level.2.hint": "冰块一箭就会碎裂。",
  "level.3.name": "爆炸果汁",
  "level.3.hint": "红色木箱会爆炸。捂好耳朵。",
  "level.4.name": "双塔",
  "level.4.hint": "打低处，让重力替你干活。",
  "level.5.name": "高处的希望",
  "level.5.hint": "往高处瞄——最远的石台需要一记登月射击。",
  "level.6.name": "连锁反应",
  "level.6.hint": "三个红色木箱，一声巨响。",
  "level.7.name": "毛绒高塔",
  "level.7.hint": "那座塔摇摇欲坠，对准底部来一下。",
  "level.8.name": "冰封堡垒",
  "level.8.hint": "地窖很冷，送点 TNT 进去。",
  "level.9.name": "地堡",
  "level.9.hint": "石头很抗打，TNT 一点就通。",
  "level.10.name": "胡萝卜要塞",
  "level.10.hint": "用上你学到的一切，攻下最后一座城堡。",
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
