export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const GROUND_TOP = 664;
export const BOW_X = 250;
export const BOW_Y = 552;

/** Matter velocity gained per 60 Hz step at world gravity y = 1. */
export const GRAVITY_STEP = 0.2778;

export const MIN_PULL = 20;
export const MAX_PULL = 240;
export const MIN_SPEED = 7;
export const MAX_SPEED = 23;

export const BUNNY_RADIUS = 26;
export const BUNNY_HIT_SPEED = 3.2;
export const BUNNY_CRUSH_SPEED = 5.5;
export const BUNNY_FALL_SPEED = 11.5;

export const TNT_RADIUS = 225;

export const FONT =
  '"Trebuchet MS", Verdana, "Noto Sans SC", "PingFang SC", "Microsoft YaHei", "WenQuanYi Micro Hei", system-ui, sans-serif';
export const TITLE_FONT =
  '"Arial Black", Impact, "Trebuchet MS", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
export const COLORS = {
  hillBack: 0xa8dd86,
  hillFront: 0x82c95f,
  grass: 0x78c74d,
  grassDark: 0x5aa93a,
  dirt: 0x9a663c,
  dirtDark: 0x7c4f2c,
} as const;
