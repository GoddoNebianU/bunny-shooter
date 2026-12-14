import { Howl, Howler } from "howler";
import { mulberry32 } from "./textures";

const RATE = 22050;

type Wave = "sine" | "square" | "saw" | "triangle";

interface ToneOpts {
  f0: number;
  f1?: number;
  dur: number;
  delay?: number;
  vol?: number;
  wave?: Wave;
  attack?: number;
  power?: number;
}

interface NoiseOpts {
  dur: number;
  delay?: number;
  vol?: number;
  lowpass?: number;
  highpass?: number;
  attack?: number;
  power?: number;
  seed?: number;
}

class Track {
  readonly data: Float32Array;
  private readonly rand: () => number;

  constructor(seconds: number) {
    this.data = new Float32Array(Math.ceil(seconds * RATE));
    this.rand = mulberry32(0x9e3779b9);
  }

  private sampleWave(wave: Wave, phase: number): number {
    const p = phase % 1;
    switch (wave) {
      case "sine":
        return Math.sin(p * Math.PI * 2);
      case "square":
        return p < 0.5 ? 1 : -1;
      case "saw":
        return p * 2 - 1;
      case "triangle":
        return p < 0.5 ? p * 4 - 1 : 3 - p * 4;
    }
  }

  tone(o: ToneOpts): this {
    const delay = o.delay ?? 0;
    const start = Math.floor(delay * RATE);
    const len = Math.floor(o.dur * RATE);
    const vol = o.vol ?? 0.2;
    const attack = o.attack ?? 0.004;
    const power = o.power ?? 1.8;
    let phase = 0;
    for (let i = 0; i < len; i++) {
      const idx = start + i;
      if (idx >= this.data.length) break;
      const t = i / RATE;
      const k = Math.min(1, t / o.dur);
      const freq = (o.f0 ?? 440) + ((o.f1 ?? o.f0) - (o.f0 ?? 440)) * k;
      phase += freq / RATE;
      const env = Math.min(1, t / attack) * Math.pow(Math.max(0, 1 - t / o.dur), power);
      this.data[idx] += this.sampleWave(o.wave ?? "sine", phase) * env * vol;
    }
    return this;
  }

  noise(o: NoiseOpts): this {
    const delay = o.delay ?? 0;
    const start = Math.floor(delay * RATE);
    const len = Math.floor(o.dur * RATE);
    const vol = o.vol ?? 0.2;
    const attack = o.attack ?? 0.002;
    const power = o.power ?? 1.6;
    const lpK = o.lowpass ?? 1;
    const hpK = o.highpass ?? 0;
    let lp = 0;
    let low = 0;
    for (let i = 0; i < len; i++) {
      const idx = start + i;
      if (idx >= this.data.length) break;
      const t = i / RATE;
      const n = this.rand() * 2 - 1;
      lp += (n - lp) * lpK;
      low += (lp - low) * hpK;
      const shaped = lp - low;
      const env = Math.min(1, t / attack) * Math.pow(Math.max(0, 1 - t / o.dur), power);
      this.data[idx] += shaped * env * vol;
    }
    return this;
  }
}

function toWavDataUri(data: Float32Array): string {
  const bytes = new Uint8Array(44 + data.length * 2);
  const view = new DataView(bytes.buffer);
  const write = (offset: number, text: string): void => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + data.length * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, data.length * 2, true);
  for (let i = 0; i < data.length; i++) {
    const s = Math.max(-1, Math.min(1, data[i] ?? 0));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + chunk, bytes.length)));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function makeDraw(): Float32Array {
  const t = new Track(0.34);
  t.tone({ f0: 210, f1: 130, dur: 0.3, vol: 0.14, wave: "saw", power: 2.2 });
  t.tone({ f0: 320, f1: 190, dur: 0.26, vol: 0.04, wave: "square", power: 2.6 });
  t.noise({ dur: 0.3, vol: 0.1, lowpass: 0.025, power: 2 });
  return t.data;
}

function makeRelease(): Float32Array {
  const t = new Track(0.3);
  t.noise({ dur: 0.28, vol: 0.2, highpass: 0.35, power: 2.4, attack: 0.01 });
  t.tone({ f0: 480, f1: 1100, dur: 0.14, vol: 0.05, wave: "triangle", power: 2 });
  return t.data;
}

function makeThud(): Float32Array {
  const t = new Track(0.22);
  t.tone({ f0: 150, f1: 58, dur: 0.18, vol: 0.3, power: 2.2 });
  t.noise({ dur: 0.12, vol: 0.25, lowpass: 0.42, power: 2.6 });
  return t.data;
}

function makePop(): Float32Array {
  const t = new Track(0.24);
  t.tone({ f0: 980, f1: 240, dur: 0.16, vol: 0.28, power: 1.6 });
  t.tone({ f0: 1500, f1: 600, dur: 0.08, vol: 0.1, wave: "triangle" });
  t.noise({ dur: 0.08, vol: 0.16, highpass: 0.5, power: 2.2 });
  return t.data;
}

function makeWood(): Float32Array {
  const t = new Track(0.32);
  t.noise({ dur: 0.26, vol: 0.28, lowpass: 0.3, power: 2.2 });
  t.tone({ f0: 180, f1: 82, dur: 0.2, vol: 0.16, wave: "triangle", power: 2 });
  t.noise({ dur: 0.05, vol: 0.14, highpass: 0.55, delay: 0.02, power: 2 });
  return t.data;
}

function makeIce(): Float32Array {
  const t = new Track(0.46);
  t.noise({ dur: 0.34, vol: 0.16, highpass: 0.55, power: 1.8 });
  t.tone({ f0: 2400, f1: 1700, dur: 0.3, vol: 0.07, wave: "triangle", power: 2.6 });
  t.tone({ f0: 3100, f1: 2500, dur: 0.22, vol: 0.05, delay: 0.03, power: 2.4 });
  t.tone({ f0: 1260, f1: 900, dur: 0.18, vol: 0.04, delay: 0.05, power: 2.2 });
  return t.data;
}

function makeBoom(): Float32Array {
  const t = new Track(1.05);
  t.tone({ f0: 118, f1: 27, dur: 0.85, vol: 0.5, power: 1.5 });
  t.tone({ f0: 62, f1: 19, dur: 0.9, vol: 0.26, wave: "triangle", power: 1.7 });
  t.noise({ dur: 0.8, vol: 0.42, lowpass: 0.06, power: 1.4, attack: 0.006 });
  t.noise({ dur: 0.16, vol: 0.2, highpass: 0.3, power: 2.4 });
  return t.data;
}

function makeWin(): Float32Array {
  const t = new Track(1.35);
  const notes = [523, 659, 784, 1047];
  notes.forEach((f, i) => {
    t.tone({ f0: f, dur: 0.55, delay: i * 0.12, vol: 0.18, attack: 0.01, power: 1.5 });
    t.tone({ f0: f * 2, dur: 0.3, delay: i * 0.12, vol: 0.04, wave: "triangle", power: 2 });
  });
  t.tone({ f0: 1568, dur: 0.5, delay: 0.56, vol: 0.08, power: 2 });
  return t.data;
}

function makeLose(): Float32Array {
  const t = new Track(1.0);
  const notes = [392, 330, 262];
  notes.forEach((f, i) => {
    t.tone({ f0: f, f1: f * 0.98, dur: 0.4, delay: i * 0.19, vol: 0.17, wave: "triangle", power: 1.6 });
    t.tone({ f0: f / 2, dur: 0.38, delay: i * 0.19, vol: 0.07, power: 1.8 });
  });
  return t.data;
}

function makeClick(): Float32Array {
  const t = new Track(0.09);
  t.tone({ f0: 760, f1: 520, dur: 0.06, vol: 0.1, wave: "triangle", power: 2 });
  t.noise({ dur: 0.03, vol: 0.05, highpass: 0.5, power: 2 });
  return t.data;
}

function makeStar(): Float32Array {
  const t = new Track(0.42);
  t.tone({ f0: 1046, dur: 0.3, vol: 0.1, power: 2.2 });
  t.tone({ f0: 1568, dur: 0.32, delay: 0.05, vol: 0.08, power: 2.2 });
  return t.data;
}

function makeRicochet(): Float32Array {
  const t = new Track(0.3);
  t.tone({ f0: 2500, f1: 1750, dur: 0.18, vol: 0.13, wave: "triangle", power: 2.6 });
  t.tone({ f0: 3700, f1: 3100, dur: 0.08, vol: 0.05, power: 2.1 });
  t.noise({ dur: 0.05, vol: 0.1, highpass: 0.55, power: 2.4 });
  return t.data;
}

function makeBounce(): Float32Array {
  const t = new Track(0.34);
  t.tone({ f0: 190, f1: 540, dur: 0.24, vol: 0.18, wave: "triangle", power: 1.7 });
  t.tone({ f0: 320, f1: 760, dur: 0.14, delay: 0.05, vol: 0.08, power: 2 });
  return t.data;
}

function makeTic(): Float32Array {
  const t = new Track(0.08);
  t.tone({ f0: 1250, f1: 900, dur: 0.05, vol: 0.08, wave: "triangle", power: 2.2 });
  t.noise({ dur: 0.025, vol: 0.04, highpass: 0.5, power: 2 });
  return t.data;
}

const BUILDERS: Record<string, () => Float32Array> = {
  draw: makeDraw,
  release: makeRelease,
  thud: makeThud,
  pop: makePop,
  wood: makeWood,
  ice: makeIce,
  boom: makeBoom,
  win: makeWin,
  lose: makeLose,
  click: makeClick,
  star: makeStar,
  ricochet: makeRicochet,
  bounce: makeBounce,
  tic: makeTic,
};

class Sfx {
  private sounds: Record<string, Howl> = {};
  private ready = false;
  private muted = false;

  init(muted: boolean): void {
    this.muted = muted;
    if (this.ready) return;
    this.ready = true;
    Howler.autoUnlock = true;
    Howler.mute(muted);
    for (const [name, build] of Object.entries(BUILDERS)) {
      const uri = toWavDataUri(build());
      this.sounds[name] = new Howl({
        src: [uri],
        format: ["wav"],
        preload: true,
        volume: 0.85,
      });
    }
  }

  unlock(): void {
    const ctx = Howler.ctx as AudioContext | undefined;
    if (ctx && ctx.state === "suspended") void ctx.resume();
  }

  play(name: string, rate = 1): void {
    if (!this.ready || this.muted) return;
    const sound = this.sounds[name];
    if (!sound) return;
    const id = sound.play();
    if (rate !== 1) sound.rate(rate, id);
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (!muted) this.unlock();
  }

  isMuted(): boolean {
    return this.muted;
  }
}

export const sfx = new Sfx();
