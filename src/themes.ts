import type { ThemeId } from "./levels";

export interface WoodPalette {
  light: string;
  mid: string;
  dark: string;
  grain: string;
  edge: string;
}

export interface StonePalette {
  light: string;
  mid: string;
  dark: string;
  crack: string;
  edge: string;
}

export interface ThemeSpec {
  id: ThemeId;
  /** Sky gradient stops, top to horizon. */
  sky: readonly [string, string, string, string];
  celestialTint: number;
  celestialX: number;
  celestialY: number;
  celestialScale: number;
  cloudTint: number;
  cloudAlpha: number;
  hills: readonly [number, number, number];
  dirt: number;
  dirtDeep: number;
  band: number;
  top: number;
  topLight: number;
  edge: number;
  accent: number;
  decor: "flowers" | "cactus" | "shells" | "snow";
  wood: WoodPalette;
  stone: StonePalette;
}

export const THEMES: Record<ThemeId, ThemeSpec> = {
  meadow: {
    id: "meadow",
    sky: ["#0d2b3a", "#1d4f55", "#4c8272", "#e2b978"],
    celestialTint: 0xffd68a,
    celestialX: 1060,
    celestialY: 150,
    celestialScale: 0.78,
    cloudTint: 0xf5e6c8,
    cloudAlpha: 0.36,
    hills: [0x2b5c55, 0x214b47, 0x153937],
    dirt: 0x47362b,
    dirtDeep: 0x31251f,
    band: 0x5c4735,
    top: 0x3d6c4b,
    topLight: 0x679a60,
    edge: 0x274c39,
    accent: 0xe6b45c,
    decor: "flowers",
    wood: {
      light: "#d8a266",
      mid: "#bd8248",
      dark: "#95602f",
      grain: "rgba(105, 58, 22, 0.5)",
      edge: "#6d431f",
    },
    stone: {
      light: "#b8c0c6",
      mid: "#939fa8",
      dark: "#727f89",
      crack: "rgba(55, 66, 75, 0.6)",
      edge: "#4f5a63",
    },
  },
  desert: {
    id: "desert",
    sky: ["#251b3c", "#5b3049", "#b85b4b", "#efa462"],
    celestialTint: 0xffb46b,
    celestialX: 990,
    celestialY: 300,
    celestialScale: 1.02,
    cloudTint: 0xf3c9a2,
    cloudAlpha: 0.28,
    hills: [0x6e3c3c, 0x82473f, 0x4c2c2a],
    dirt: 0x7a4a30,
    dirtDeep: 0x502f20,
    band: 0x8d5a3a,
    top: 0xcb8f58,
    topLight: 0xe4b074,
    edge: 0x9c6b43,
    accent: 0xf0a35e,
    decor: "cactus",
    wood: {
      light: "#d9b381",
      mid: "#b98a58",
      dark: "#8e6238",
      grain: "rgba(105, 60, 26, 0.45)",
      edge: "#6b4526",
    },
    stone: {
      light: "#d6b58b",
      mid: "#b8936a",
      dark: "#957250",
      crack: "rgba(92, 62, 38, 0.6)",
      edge: "#775638",
    },
  },
  beach: {
    id: "beach",
    sky: ["#08202f", "#0d3f4b", "#2f827c", "#f0c386"],
    celestialTint: 0xffe7b0,
    celestialX: 1130,
    celestialY: 210,
    celestialScale: 0.72,
    cloudTint: 0xd8f0e6,
    cloudAlpha: 0.3,
    hills: [0x1b5860, 0x15515c, 0x0d3745],
    dirt: 0xb58a59,
    dirtDeep: 0x88643e,
    band: 0xcaa166,
    top: 0xe2c087,
    topLight: 0xf3dcb0,
    edge: 0xbf9760,
    accent: 0x4fc2b4,
    decor: "shells",
    wood: {
      light: "#c7b49a",
      mid: "#a4907a",
      dark: "#7d6b59",
      grain: "rgba(70, 55, 40, 0.45)",
      edge: "#5c4d3e",
    },
    stone: {
      light: "#c2c3b4",
      mid: "#9fa392",
      dark: "#7e8577",
      crack: "rgba(62, 70, 58, 0.55)",
      edge: "#5d6657",
    },
  },
  frost: {
    id: "frost",
    sky: ["#070e26", "#131e48", "#2f4377", "#8db4d6"],
    celestialTint: 0xd9edff,
    celestialX: 1060,
    celestialY: 140,
    celestialScale: 0.62,
    cloudTint: 0xc9dcf0,
    cloudAlpha: 0.22,
    hills: [0x2a3d62, 0x213354, 0x152440],
    dirt: 0x223246,
    dirtDeep: 0x172434,
    band: 0x314864,
    top: 0xd7e6f2,
    topLight: 0xf0f7ff,
    edge: 0xa7c2da,
    accent: 0x9edcff,
    decor: "snow",
    wood: {
      light: "#8e8a78",
      mid: "#6f6c5d",
      dark: "#4f4e44",
      grain: "rgba(40, 42, 38, 0.5)",
      edge: "#3c3d35",
    },
    stone: {
      light: "#a9bccf",
      mid: "#839cb4",
      dark: "#647d96",
      crack: "rgba(45, 62, 80, 0.55)",
      edge: "#4a6178",
    },
  },
};

export const UI = {
  ink: 0x0b1720,
  panel: 0x132b38,
  panelDeep: 0x0a1c27,
  brass: 0xe6b45c,
  brassDeep: 0xa9792a,
  cream: 0xf7ead0,
  teal: 0x2f9e93,
  tealDeep: 0x1c6b64,
  coral: 0xe8755b,
  coralDeep: 0x9e4636,
  danger: 0xd9564b,
  muted: 0x8fa8b5,
  good: 0x7fe3c2,
} as const;
