/**
 * The instruments of "O Palco", built from arithmetic when the game needs them: no audio file, no
 * recording. Each one is a short wave we calculate once and then play at any pitch, which costs a
 * phone much less than dozens of live oscillators. (The lead voice, the bass and the 808 are live
 * oscillators, because they bend and slide: see mixer.ts.)
 *
 * Three recipes:
 *  - drums: noise and falling sines through filters;
 *  - struck sounds (electric piano, bell, pluck): a sum of partials, each fading at its own speed;
 *  - the distorted guitar of the rebel single: an ensemble of a string, its fifth and its octave, pushed until it
 *    breaks and heard through a cabinet;
 *  - sustained sounds (pads, strings, choir, brass): every harmonic is spread into a narrow band
 *    with random phases and turned into a perfect loop with an inverse FFT, like many players at once.
 */

import type { Concept } from "../../debut.ts";
import type { SongStyle } from "../contract.ts";
import type { Instrument, ScoreNote } from "./song.ts";
import { seededRandom } from "./theory.ts";

export const KIT_RATE = 44100;
/** `root`: MIDI pitch it was calculated at. `loop`: it can repeat without a seam. */
export type Wave = { rate: number; channels: Float32Array[]; root: number; loop?: boolean };

const TAU = Math.PI * 2;
export const midiToHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const samples = (seconds: number, rate = KIT_RATE) => Math.max(1, Math.round(seconds * rate));

/* ------------------------------------------------------------------ small tools */

type FilterType = "low" | "high" | "band" | "peak";
/** Second-order filter over a whole buffer, in place. `gain` in dB for "peak". */
function filter(x: Float32Array, type: FilterType, hz: number, q = 0.707, gain = 0, rate = KIT_RATE): Float32Array {
  const w = (TAU * Math.min(hz, rate * 0.45)) / rate, cos = Math.cos(w), alpha = Math.sin(w) / (2 * q), A = 10 ** (gain / 40);
  let b0 = 1, b1 = 0, b2 = 0, a0 = 1 + alpha, a2 = 1 - alpha;
  const a1 = -2 * cos;
  if (type === "low") { b1 = 1 - cos; b0 = b2 = b1 / 2; }
  else if (type === "high") { b1 = -(1 + cos); b0 = b2 = (1 + cos) / 2; }
  else if (type === "band") { b0 = alpha; b2 = -alpha; }
  else { b0 = 1 + alpha * A; b1 = a1; b2 = 1 - alpha * A; a0 = 1 + alpha / A; a2 = 1 - alpha / A; }
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i += 1) {
    const v = x[i];
    const y = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y;
  }
  return x;
}

const noise = (n: number, random: () => number) => { const x = new Float32Array(n); for (let i = 0; i < n; i += 1) x[i] = random() * 2 - 1; return x; };
const shape = (x: Float32Array, envelope: (t: number) => number, rate = KIT_RATE) => { for (let i = 0; i < x.length; i += 1) x[i] *= envelope(i / rate); return x; };
const mix = (into: Float32Array, from: Float32Array, gain: number, offset = 0) => { for (let i = 0; i < from.length && i + offset < into.length; i += 1) into[i + offset] += from[i] * gain; return into; };
const fall = (seconds: number) => (t: number) => Math.exp(-t / seconds);

/** Brings the loudest sample to `peak` and rounds off the last milliseconds. */
function finish(channels: Float32Array[], peak = 0.9, fadeEnd = 0.008): Float32Array[] {
  let top = 1e-9;
  for (const x of channels) for (let i = 0; i < x.length; i += 1) top = Math.max(top, Math.abs(x[i]));
  for (const x of channels) {
    const fade = Math.min(x.length, samples(fadeEnd));
    for (let i = 0; i < x.length; i += 1) x[i] *= (peak / top) * Math.min(1, (x.length - i) / fade);
  }
  return channels;
}
const drum = (channels: Float32Array[], peak = 0.9, fadeEnd = 0.008): Wave => ({ rate: KIT_RATE, channels: finish(channels, peak, fadeEnd), root: 0 });

/** A sine that falls in pitch, softly saturated: kicks and toms. */
function thump(seconds: number, hz: (t: number) => number, envelope: (t: number) => number, drive: number): Float32Array {
  const x = new Float32Array(samples(seconds));
  let phase = 0;
  for (let i = 0; i < x.length; i += 1) {
    const t = i / KIT_RATE;
    phase += (TAU * hz(t)) / KIT_RATE;
    x[i] = Math.tanh(Math.sin(phase) * envelope(t) * drive);
  }
  return x;
}

/** Six square waves that never agree: the metal in hats and cymbals. */
function metal(seconds: number, scale: number): Float32Array {
  const x = new Float32Array(samples(seconds));
  for (const hz of [205.3, 304.4, 369.6, 522.7, 540, 800]) {
    let phase = 0;
    const step = (hz * scale) / KIT_RATE;
    for (let i = 0; i < x.length; i += 1) { phase += step; if (phase >= 1) phase -= 1; x[i] += phase < 0.5 ? 0.16 : -0.16; }
  }
  return x;
}

/* ------------------------------------------------------------------ drums */

function kick(style: SongStyle, random: () => number): Wave {
  const [seconds, base, sweep, sweepTime, decay, drive, click] = style === "ballad"
    ? [0.42, 54, 70, 0.03, 0.13, 1.5, 0.12] : style === "dance" ? [0.36, 50, 150, 0.026, 0.135, 2.6, 0.4] : [0.3, 54, 190, 0.018, 0.09, 2.8, 0.42];
  return kickOf([seconds, base, sweep, sweepTime, decay, drive, click], style === "ballad", random);
}
/** The kick and the snare of each concept: how long, how low, how broken. */
const KICKS: Record<Concept, number[]> = {
  elegant: [0.36, 52, 90, 0.028, 0.12, 1.8, 0.2], rebel: [0.36, 50, 230, 0.018, 0.12, 4.6, 0.6], colorful: [0.32, 53, 170, 0.022, 0.1, 2.6, 0.45],
  retro: [0.26, 60, 95, 0.02, 0.075, 2.4, 0.5], dreamy: [0.4, 50, 80, 0.032, 0.14, 1.4, 0.12],
};
function kickOf([seconds, base, sweep, sweepTime, decay, drive, click]: number[], soft: boolean, random: () => number): Wave {
  const x = thump(seconds, (t) => base + sweep * Math.exp(-t / sweepTime) + sweep * 2 * Math.exp(-t / 0.004), (t) => Math.min(1, t / 0.0012) * Math.exp(-Math.max(0, t - 0.02) / decay), drive);
  // The click is what a phone speaker can actually play of a kick.
  const tick = shape(filter(noise(samples(0.02), random), "band", soft ? 1400 : 2600, 0.8), fall(0.0035));
  mix(x, tick, click * 2.4);
  if (!soft) filter(x, "peak", 120, 0.9, 2.5);
  return drum([x]);
}

function snare(style: SongStyle, random: () => number): Wave {
  const ballad = style === "ballad";
  const seconds = ballad ? 0.42 : 0.3;
  const body = thump(seconds, (t) => (ballad ? 172 : 190) + 90 * Math.exp(-t / 0.012), fall(ballad ? 0.085 : 0.06), 1.6);
  const ring = thump(seconds, (t) => (ballad ? 318 : 345) + 40 * Math.exp(-t / 0.01), fall(0.045), 1);
  return drum([0, 1].map(() => {
    const wires = filter(filter(noise(samples(seconds), random), "high", ballad ? 1100 : 1700), "peak", ballad ? 3200 : 4600, 0.8, 4);
    if (ballad) filter(wires, "low", 8500);
    shape(wires, (t) => Math.min(1, t / 0.0008) * (0.72 * Math.exp(-t / 0.045) + 0.42 * Math.exp(-t / (ballad ? 0.13 : 0.085))));
    return mix(mix(wires, body, 0.62), ring, 0.3);
  }));
}

/** Rebel: a big drum hit hard. Retro: the room of the 80s, loud and then cut with a knife. Dreamy: a brush far away. */
function snareOf(concept: Concept, random: () => number): Wave {
  if (concept === "elegant") return snare("ballad", random);
  if (concept === "colorful") return snare("dance", random);
  const [seconds, hz, ring] = concept === "rebel" ? [0.46, 158, 0.1] : concept === "retro" ? [0.3, 182, 0.07] : [0.5, 196, 0.05], gate = 0.2;
  const body = thump(seconds, (t) => hz + 110 * Math.exp(-t / 0.012), fall(ring), concept === "rebel" ? 3 : 1.5);
  return drum([0, 1].map(() => {
    const wires = filter(filter(noise(samples(seconds), random), "high", concept === "dreamy" ? 900 : 1300), "peak", concept === "rebel" ? 3000 : 2400, 0.7, 5);
    if (concept === "dreamy") filter(wires, "low", 5200);
    shape(wires, concept === "retro" ? (t) => (0.8 * Math.exp(-t / 0.02) + 0.42) * (t < gate ? 1 : Math.exp(-(t - gate) / 0.008))
      : (t) => 0.7 * Math.exp(-t / 0.04) + (concept === "rebel" ? 0.5 * Math.exp(-t / 0.15) : 0.3 * Math.exp(-t / 0.17)));
    const x = mix(wires, body, concept === "dreamy" ? 0.35 : 0.8);
    if (concept === "rebel") for (let i = 0; i < x.length; i += 1) x[i] = Math.tanh(x[i] * 1.8);
    return x;
  }));
}
/** The toms of the 80s: a long skin inside the same cut room. */
function gatedTom(random: () => number): Wave {
  const skin = (t: number) => 146.8 * (1 + 0.7 * Math.exp(-t / 0.05)), cut = (t: number) => (t < 0.26 ? 1 : Math.exp(-(t - 0.26) / 0.012));
  const x = thump(0.4, skin, (t) => Math.exp(-t / 0.2) * cut(t), 2.2);
  return { ...drum([mix(x, shape(filter(noise(x.length, random), "band", 1500, 0.6), (t) => (0.5 * Math.exp(-t / 0.02) + 0.16) * cut(t)), 0.7)]), root: 50 };
}

/** Several hands: three quick bursts and then the room. The last burst is the loud one, 24 ms in. */
export const CLAP_LEAD = 0.022;
function clap(random: () => number): Wave {
  return drum([0, 1].map((side) => {
    const x = new Float32Array(samples(0.3));
    const starts = side ? [0, 0.0095, 0.0225] : [0.001, 0.0115, 0.0215];
    starts.forEach((at, i) => mix(x, shape(noise(samples(0.012), random), fall(0.0035)), i === 2 ? 0.7 : 0.75, samples(at)));
    mix(x, shape(noise(samples(0.26), random), (t) => 0.95 * Math.exp(-t / 0.022) + 0.3 * Math.exp(-t / 0.075)), 1, samples(0.0225));
    const wide = filter(x.slice(), "band", 3400, 0.6);
    filter(x, "band", 1250, 1);
    return filter(mix(x, wide, 0.5), "high", 500);
  }));
}

function snap(random: () => number): Wave {
  const x = shape(filter(noise(samples(0.16), random), "band", 2300, 2.2), (t) => Math.exp(-t / 0.012) + 0.22 * Math.exp(-t / 0.04));
  mix(x, thump(0.05, () => 1750, fall(0.007), 1), 0.4);
  return drum([x]);
}

const rim = (random: () => number): Wave => drum([mix(mix(thump(0.12, () => 1680, fall(0.011), 1.4), thump(0.12, () => 820, fall(0.016), 1.2), 0.7), shape(noise(samples(0.01), random), fall(0.002)), 0.4)]);

function hat(open: boolean, soft: boolean, random: () => number): Wave {
  const seconds = open ? 0.42 : 0.1;
  const x = mix(noise(samples(seconds), random), metal(seconds, 4.1), 1.1);
  filter(filter(x, "high", soft ? 6000 : 7200), "high", soft ? 5000 : 6500);
  if (soft) filter(x, "low", 11000);
  return drum([shape(x, (t) => Math.min(1, t / 0.0006) * (open ? Math.exp(-t / 0.13) : 0.85 * Math.exp(-t / 0.016) + 0.15 * Math.exp(-t / 0.04)))], 0.8);
}

const shaker = (random: () => number): Wave => drum([shape(filter(filter(noise(samples(0.12), random), "band", 6200, 0.9), "high", 3500), (t) => Math.min(1, t / 0.012) ** 2 * Math.exp(-Math.max(0, t - 0.012) / 0.026))], 0.8);

const tom = (): Wave => ({ ...drum([thump(0.5, (t) => 146.8 * (1 + 0.55 * Math.exp(-t / 0.03)), (t) => Math.min(1, t / 0.001) * Math.exp(-t / 0.13), 1.9)]), root: 50 });

function crash(random: () => number): Wave {
  return drum([0, 1].map((side) => {
    const x = mix(noise(samples(2.2), random), metal(2.2, side ? 3.13 : 3.02), 0.9);
    filter(x, "high", 3600); filter(x, "peak", 6500, 0.7, 3);
    return shape(x, (t) => Math.min(1, t / 0.001) * (0.6 * Math.exp(-t / 0.09) + 0.5 * Math.exp(-t / 0.52)));
  }), 0.8, 0.9);
}

/** A cymbal played backwards: it breathes in and stops exactly on the next beat. */
function swell(random: () => number): Wave {
  return drum([0, 1].map(() => {
    const x = filter(filter(noise(samples(1.6), random), "high", 2400), "low", 11000);
    const n = x.length;
    for (let i = 0; i < n; i += 1) { const t = (n - i) / KIT_RATE; x[i] *= Math.exp(-t / 0.36) * Math.min(1, t / 0.004); }
    return x;
  }), 0.8);
}

function impact(random: () => number): Wave {
  const boom = thump(1.5, (t) => 38 + 62 * Math.exp(-t / 0.22), (t) => Math.min(1, t / 0.003) * Math.exp(-t / 0.42), 1.7);
  return drum([0, 1].map(() => mix(boom.slice(), shape(filter(noise(samples(1.5), random), "low", 900), (t) => Math.exp(-t / 0.3)), 0.35)), 0.9, 0.4);
}

/** Vocal-tract resonances (Hz) for the few vowels we use. */
const VOWELS = { ah: [820, 1250, 2850, 3900], eh: [560, 1850, 2650, 3800], oh: [480, 880, 2700, 3700] } as const;

/** A sung source: rich in harmonics, with a small natural waver. */
function voiceSource(seconds: number, hz: (t: number) => number, random: () => number): Float32Array {
  const x = new Float32Array(samples(seconds));
  let phase = random(), drift = 0;
  for (let i = 0; i < x.length; i += 1) {
    drift += (random() - 0.5) * 0.0004 - drift * 0.001;
    const step = (hz(i / KIT_RATE) * (1 + drift)) / KIT_RATE;
    phase += step;
    if (phase >= 1) phase -= 1;
    // Sawtooth with its corner rounded (polyBLEP), so high notes do not whistle.
    let v = 2 * phase - 1;
    if (phase < step) { const k = phase / step; v -= k + k - k * k - 1; } else if (phase > 1 - step) { const k = (phase - 1) / step; v -= k * k + k + k + 1; }
    x[i] = v;
  }
  return filter(x, "low", 2200, 0.5);
}
function mouth(x: Float32Array, from: readonly number[], to: readonly number[] = from): Float32Array {
  const out = new Float32Array(x.length), ends = to === from ? out : new Float32Array(x.length);
  from.forEach((hz, i) => mix(out, filter(x.slice(), "band", hz, [7, 9, 13, 14][i]), [1, 0.75, 0.55, 0.3][i]));
  if (to !== from) {
    to.forEach((hz, i) => mix(ends, filter(x.slice(), "band", hz, [7, 9, 13, 14][i]), [1, 0.75, 0.55, 0.3][i]));
    for (let i = 0; i < out.length; i += 1) { const k = Math.min(1, i / out.length * 1.6); out[i] = out[i] * (1 - k) + ends[i] * k; }
  }
  return out;
}

/** "Hey!": seven people, each a little early or late and with a voice of their own. */
function hey(random: () => number): Wave {
  const sides = [new Float32Array(samples(0.42)), new Float32Array(samples(0.42))];
  for (let i = 0; i < 7; i += 1) {
    const pitch = [196, 233, 262, 294, 330, 392, 415][i] * (0.98 + random() * 0.04), late = random() * 0.014;
    const x = voiceSource(0.38, (t) => pitch * (1.12 - 0.3 * Math.min(1, t / 0.3) ** 1.5 + 0.1 * Math.min(1, t / 0.04)), random);
    mix(x, shape(filter(noise(x.length, random), "high", 1200), fall(0.03)), 0.35);
    const sung = shape(mouth(x, VOWELS.eh.map((hz) => hz * (0.94 + 0.12 * random())), [400, 2150, 2900, 3800]), (t) => Math.min(1, t / 0.016) * Math.exp(-Math.max(0, t - 0.09) / 0.07));
    const pan = i / 6;
    mix(sides[0], sung, 1 - pan * 0.7, samples(late)); mix(sides[1], sung, 0.3 + pan * 0.7, samples(late));
  }
  return drum(sides);
}

/** A sung syllable cut short, for the chopped hook. */
function chop(root: number, random: () => number): Wave {
  const hz = midiToHz(root);
  const sides = [-0.0022, 0.0022].map((detune) => {
    const x = voiceSource(0.42, (t) => hz * (1 + detune) * (1 - 0.05 * Math.exp(-t / 0.022)), random);
    mix(x, shape(filter(noise(x.length, random), "high", 2500), fall(0.012)), 0.25);
    const sung = mix(mouth(x, VOWELS.ah), x, 0.18);
    return shape(sung, (t) => Math.min(1, t / 0.006) * (t < 0.12 ? 1 : Math.exp(-(t - 0.12) / 0.09)));
  });
  return { ...drum(sides), root };
}

/* ------------------------------------------------------------------ struck sounds */

type Partial = { ratio: number; gain: number; decay: number };
/** A sum of partials, each fading at its own speed. Left and right are a hair apart in pitch. */
function struck(root: number, seconds: number, partials: Partial[], { detune = 0.0012, knock = 0, random }: { detune?: number; knock?: number; random: () => number }): Wave {
  const channels = [-detune, detune].map((d) => {
    const x = new Float32Array(samples(seconds));
    for (const p of partials) {
      const hz = midiToHz(root) * p.ratio * (1 + d);
      if (hz > 16000) continue;
      // Two-term recurrence for a decaying sine: two multiplications per sample.
      const w = (TAU * hz) / KIT_RATE, r = Math.exp(-1 / (p.decay * KIT_RATE)), k = 2 * Math.cos(w) * r, rr = r * r;
      let y1 = 0, y2 = (-Math.sin(w) * p.gain) / r;
      for (let i = 0; i < x.length; i += 1) { const y = k * y1 - rr * y2; x[i] += y1; y2 = y1; y1 = y; }
    }
    return x;
  });
  if (knock) { const tap = shape(filter(noise(samples(0.03), random), "band", 1800, 0.8), fall(0.005)); for (const x of channels) mix(x, tap, knock); }
  for (const x of channels) { const rise = samples(0.0015); for (let i = 0; i < rise; i += 1) x[i] *= i / rise; }
  return { rate: KIT_RATE, channels: finish(channels, 0.7, 0.05), root };
}

/** Electric piano: a tine and a tone bar. The brightness dies first, the body sings on. */
function epiano(root: number, random: () => number): Wave {
  const slow = 2 ** (-(root - 60) / 26);
  const h: [number, number, number][] = [[1, 1, 1.25], [2, 0.42, 0.62], [3, 0.2, 0.36], [4, 0.11, 0.24], [5, 0.06, 0.17], [6, 0.035, 0.12], [7.03, 0.12, 0.075], [14.1, 0.035, 0.035]];
  return struck(root, Math.min(2.4, 1.9 * Math.sqrt(slow)), h.map(([ratio, gain, decay]) => ({ ratio, gain, decay: decay * slow })), { detune: 0.0011, knock: 0.05, random });
}

/** Glassy bell for the ballad and the dark music box of the hip-hop. */
function bell(root: number, dark: boolean, random: () => number): Wave {
  const h: [number, number, number][] = dark
    ? [[1, 1, 0.5], [2.003, 0.42, 0.34], [3.01, 0.34, 0.2], [4.17, 0.2, 0.13], [5.43, 0.16, 0.085], [0.5, 0.28, 0.42]]
    : [[1, 1, 0.7], [2, 0.3, 0.42], [3, 0.12, 0.25], [4.1, 0.1, 0.14], [6.2, 0.05, 0.07]];
  return struck(root, dark ? 1.3 : 1.6, h.map(([ratio, gain, decay]) => ({ ratio, gain, decay })), { detune: 0.0016, knock: dark ? 0.08 : 0.02, random });
}

/** Bright plucked synth: 26 harmonics that close quickly, like a filter shutting. */
function pluck(root: number, random: () => number): Wave {
  return struck(root, 0.62, Array.from({ length: 26 }, (_, i) => { const n = i + 1; return { ratio: n, gain: (n % 2 ? 1 : 0.8) / n ** 0.95, decay: 0.2 / (1 + 0.32 * (n - 1)) + 0.012 }; }), { detune: 0.0022, random });
}

/** A piano: strings that are never exactly in tune with themselves, brighter the harder they fall. */
function piano(root: number, random: () => number): Wave {
  const slow = 2 ** (-(root - 60) / 22);
  return struck(root, Math.min(2.2, 1.7 * Math.sqrt(slow)), Array.from({ length: 14 }, (_, i) => {
    const n = i + 1;
    return { ratio: n * Math.sqrt(1 + 0.00045 * n * n), gain: (n % 7 ? 1 : 0.25) * n ** -1.15 * Math.exp(-n * Math.max(0, root - 60) / 260), decay: (1.5 * slow) / (1 + 0.42 * i) };
  }), { detune: 0.0007, knock: 0.12, random });
}
const harp = (root: number, random: () => number): Wave => struck(root, 1.3, [1, 2, 3, 4, 5, 6].map((n) => ({ ratio: n, gain: n ** -1.8, decay: 0.62 / (1 + 0.55 * (n - 1)) })), { detune: 0.0009, knock: 0.05, random });

/* ------------------------------------------------------------------ sustained sounds */

const SIZE = 65536;
let twiddles: { cos: Float64Array; sin: Float64Array } | null = null;
/** In-place inverse FFT (radix 2) of SIZE points. */
function inverseFft(re: Float64Array, im: Float64Array) {
  if (!twiddles) {
    twiddles = { cos: new Float64Array(SIZE / 2), sin: new Float64Array(SIZE / 2) };
    for (let i = 0; i < SIZE / 2; i += 1) { twiddles.cos[i] = Math.cos((TAU * i) / SIZE); twiddles.sin[i] = Math.sin((TAU * i) / SIZE); }
  }
  const { cos, sin } = twiddles;
  for (let i = 1, j = 0; i < SIZE; i += 1) {
    let bit = SIZE >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= SIZE; len <<= 1) {
    const half = len >> 1, jump = SIZE / len;
    for (let i = 0; i < SIZE; i += len) {
      for (let k = 0, w = 0; k < half; k += 1, w += jump) {
        const a = i + k, b = a + half;
        const x = re[b] * cos[w] - im[b] * sin[w], y = re[b] * sin[w] + im[b] * cos[w];
        re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
      }
    }
  }
}

/**
 * An ensemble as a seamless loop. `level(hz, n)`: strength of harmonic n. `cents`: how far apart
 * the players tune (more = wider and softer). Left and right get their own phases: real stereo.
 */
function ensemble(root: number, level: (hz: number, n: number) => number, cents: number, random: () => number, strings: number[] = [1]): Wave {
  const bin = KIT_RATE / SIZE;
  const strength = new Float64Array(SIZE / 2);
  for (const string of strings) for (let n = 1, base = midiToHz(root) * string; base * n < 15500; n += 1) {
    const hz = base * n, spread = Math.max(bin * 0.6, (hz * (2 ** (cents / 1200) - 1)) / 2), gain = level(hz, n);
    if (gain < 1e-5) continue;
    const from = Math.max(1, Math.floor((hz - spread * 3) / bin)), to = Math.min(SIZE / 2 - 1, Math.ceil((hz + spread * 3) / bin));
    let sum = 0;
    for (let k = from; k <= to; k += 1) sum += Math.exp(-(((k * bin - hz) / spread) ** 2));
    for (let k = from; k <= to; k += 1) strength[k] += (gain * Math.exp(-(((k * bin - hz) / spread) ** 2))) / Math.sqrt(sum);
  }
  // Left goes in the real part and right in the imaginary part: one transform gives both.
  const re = new Float64Array(SIZE), im = new Float64Array(SIZE);
  for (let k = 1; k < SIZE / 2; k += 1) {
    if (!strength[k]) continue;
    const a = random() * TAU, b = k * bin < 180 ? a : random() * TAU; // deep notes stay in the middle
    const lr = strength[k] * Math.cos(a), li = strength[k] * Math.sin(a), rr = strength[k] * Math.cos(b), ri = strength[k] * Math.sin(b);
    re[k] = lr - ri; im[k] = li + rr; re[SIZE - k] = lr + ri; im[SIZE - k] = rr - li;
  }
  inverseFft(re, im);
  let power = 0;
  for (let i = 0; i < SIZE; i += 1) power += re[i] * re[i] + im[i] * im[i];
  const gain = 0.18 / Math.sqrt(power / SIZE / 2);
  const left = new Float32Array(SIZE), right = new Float32Array(SIZE);
  for (let i = 0; i < SIZE; i += 1) { left[i] = re[i] * gain; right[i] = im[i] * gain; }
  return { rate: KIT_RATE, channels: [left, right], root, loop: true };
}

/** A loop stays a loop when it is distorted; the cabinet goes over it twice, so its end meets its start. */
function guitar(root: number, random: () => number): Wave {
  const wave = ensemble(root, (hz, n) => n ** -0.75 * softTop(hz, 3200, 2), 7, random, [1, 1.4983, 2]);
  wave.channels = wave.channels.map((x) => {
    const n = x.length, twice = new Float32Array(n * 2);
    for (let i = 0; i < n; i += 1) twice[i] = twice[i + n] = Math.tanh(x[i] * 9);
    filter(filter(filter(filter(twice, "high", 95), "peak", 1900, 0.9, 4), "low", 4200), "low", 5200);
    const out = twice.slice(n);
    let power = 0;
    for (const v of out) power += v * v;
    const gain = 0.18 / Math.sqrt(power / n);
    for (let i = 0; i < n; i += 1) out[i] *= gain;
    return out;
  });
  return wave;
}

const bump = (hz: number, center: number, width: number) => Math.exp(-(((hz - center) / width) ** 2));
const softTop = (hz: number, corner: number, power = 4) => 1 / (1 + (hz / corner) ** power);
const LEVELS = {
  pad: (hz: number, n: number) => n ** -1.35 * softTop(hz, 2600, 3),
  strings: (hz: number, n: number) => n ** -0.95 * (0.55 + 0.5 * bump(hz, 480, 180) + 0.5 * bump(hz, 1100, 350) + 0.45 * bump(hz, 2800, 900)) * softTop(hz, 6800),
  choir: (hz: number, n: number) => n ** -0.7 * (0.06 + 1.1 * bump(hz, 780, 210) + 0.75 * bump(hz, 1180, 230) + 0.32 * bump(hz, 2850, 380) + 0.12 * bump(hz, 3900, 500)),
  saws: (hz: number, n: number) => n ** -0.95 * softTop(hz, 11000),
  synth: (hz: number, n: number) => n ** -0.9 * (n % 2 ? 1 : 0.7) * softTop(hz, 7000),
  brass: (hz: number, n: number) => n ** -0.6 * (0.7 + 0.6 * bump(hz, 1300, 600)) * softTop(hz, 5200, 3),
};
const CENTS = { pad: 26, strings: 24, choir: 30, saws: 34, synth: 19, brass: 11 };
type Sustained = keyof typeof LEVELS;

/* ------------------------------------------------------------------ crowd */

/** A room full of people, as a loop: `cheer` is the same people screaming. Small rate, it needs no treble. */
function crowd(cheer: boolean, random: () => number): Wave {
  const rate = 22050, n = Math.round(rate * 3.2);
  const channels = [new Float32Array(n), new Float32Array(n)];
  for (let v = 0; v < (cheer ? 34 : 26); v += 1) {
    const base = cheer ? 380 + random() * 620 : 130 + random() * 210, pan = random();
    const bend = 0.5 + random() * 1.2, wobble = 2 + random() * 3, syllable = cheer ? 0.35 + random() * 0.5 : 2.4 + random() * 2.6, shift = random() * 10;
    let phase = random(), step = 0, loud = 0;
    for (let i = 0; i < n; i += 1) {
      // Pitch and loudness move slowly: once every 64 samples is plenty (and much faster).
      if (i % 64 === 0) {
        const t = i / rate, mood = Math.sin(TAU * (t / 3.2) * Math.round(bend + 1) + shift);
        const open = Math.max(0, Math.sin(TAU * (t / 3.2) * Math.round(syllable * 3.2) + shift * 3));
        step = (base * (1 + (cheer ? 0.16 : 0.09) * mood + 0.015 * Math.sin(TAU * wobble * t + shift))) / rate;
        loud = cheer ? open : open * open;
      }
      phase += step;
      if (phase >= 1) phase -= 1;
      const v = (phase * 2 - 1) * loud;
      channels[0][i] += v * (1 - pan * 0.75); channels[1][i] += v * (0.25 + pan * 0.75);
    }
  }
  for (const x of channels) {
    const air = noise(n, random);
    mix(x, air, cheer ? 1.1 : 0.7);
    if (cheer) { filter(x, "band", 1700, 0.55, 0, rate); filter(x, "peak", 2900, 1.2, 5, rate); } else { filter(x, "band", 620, 0.5, 0, rate); filter(x, "peak", 1500, 1, 3, rate); }
    // Cross-fade the end into the start: no seam.
    const join = Math.round(rate * 0.25);
    for (let i = 0; i < join; i += 1) { const k = i / join; x[i] = x[i] * Math.sqrt(k) + x[n - join + i] * Math.sqrt(1 - k); }
  }
  const cut = channels.map((x) => x.slice(0, n - Math.round(rate * 0.25)));
  return { rate, channels: finish(cut, 0.8, 0), root: 0, loop: true };
}

/* ------------------------------------------------------------------ the kit of one style */

export type Kit = {
  /** The wave for a note: for pitched ones, the one calculated closest to it. */
  wave: (inst: Instrument | "crowd" | "cheer" | "noise", midi: number) => Wave;
  /** Calculates one more wave; false when there is nothing left. Lets the player spread the work. */
  prepare: () => boolean;
};

/** Pitches we calculate; the notes in between are the closest one, played a little faster or slower. */
const PITCHED: Record<SongStyle, { [K in Instrument]?: number[] }> = {
  ballad: { epiano: [43, 49, 55, 61, 67, 73, 79], bell: [72, 80, 88], pad: [55, 67], strings: [66, 77], choir: [68, 78] },
  dance: { pluck: [62, 68, 74, 80, 86, 93], chop: [66, 73], pad: [57, 68], strings: [67, 78], saws: [62, 73] },
  hiphop: { bell: [66, 73, 80, 87], brass: [48, 60, 69], pad: [58, 68], strings: [62, 74], choir: [67, 76] },
};
/** The debut single plays more instruments, so each one has fewer pitches. */
const PITCHED_SINGLE: { [K in Instrument]?: number[] } = {
  piano: [45, 54, 62, 70, 78], epiano: [45, 54, 62, 70, 78, 86], harp: [74, 82], pluck: [60, 67, 74, 81, 89], bell: [66, 74, 82, 90], chop: [73], pad: [56, 67], strings: [64, 76], choir: [66, 77],
  saws: [62, 73], synth: [62, 74], brass: [48, 60, 70], guitar: [43, 48],
};
/** Played by live oscillators in mixer.ts: nothing to calculate. */
const LIVE: Instrument[] = ["lead", "harmony", "rap", "bass", "sub", "riser"];

function build(style: SongStyle, inst: string, root: number, concept?: Concept): Wave {
  const random = seededRandom(root * 131 + [...inst].reduce((n, c) => n * 7 + c.charCodeAt(0), 5));
  if (concept) switch (inst) {
    case "kick": return kickOf(KICKS[concept], concept === "elegant" || concept === "dreamy", random);
    case "snare": return snareOf(concept, random);
    case "hat": return hat(false, concept === "elegant" || concept === "dreamy", random);
    case "tom": return concept === "retro" ? gatedTom(random) : tom();
    case "bell": return bell(root, false, random);
  }
  switch (inst) {
    case "piano": return piano(root, random);
    case "harp": return harp(root, random);
    case "guitar": return guitar(root, random);
    case "kick": return kick(style, random);
    case "snare": return snare(style, random);
    case "clap": return clap(random);
    case "snap": return snap(random);
    case "rim": return rim(random);
    case "hat": return hat(false, style === "ballad", random);
    case "openhat": return hat(true, false, random);
    case "shaker": return shaker(random);
    case "tom": return tom();
    case "crash": return crash(random);
    case "swell": return swell(random);
    case "impact": return impact(random);
    case "hey": return hey(random);
    case "chop": return chop(root, random);
    case "epiano": return epiano(root, random);
    case "bell": return bell(root, style === "hiphop", random);
    case "pluck": return pluck(root, random);
    case "crowd": return crowd(false, random);
    case "cheer": return crowd(true, random);
    case "noise": return { rate: KIT_RATE, channels: [noise(KIT_RATE * 2, random)], root: 0, loop: true };
    default: return ensemble(root, LEVELS[inst as Sustained], CENTS[inst as Sustained], random);
  }
}

const cache = new Map<string, Wave>();

/** Only these change with the style; the rest is shared. */
const PER_STYLE = ["kick", "snare", "hat", "bell"], PER_CONCEPT = [...PER_STYLE, "tom"];

/** `notes`: the song, so the waves are calculated in the order they are needed (and only those). They are kept for the whole visit. */
export function createKit(style: SongStyle, notes: ScoreNote[], concept?: Concept): Kit {
  const pitched = concept ? PITCHED_SINGLE : PITCHED[style];
  const rootOf = (inst: string, midi: number) => (pitched[inst as Instrument] ?? [0]).reduce((best, r) => (Math.abs(r - midi) < Math.abs(best - midi) ? r : best));
  const keyOf = (inst: string, root: number) => (concept && PER_CONCEPT.includes(inst) ? `${concept}-${inst}-${root}` : PER_STYLE.includes(inst) ? `${style}-${inst}-${root}` : `${inst}-${root}`);
  const get = (inst: string, root: number) => {
    const key = keyOf(inst, root);
    let wave = cache.get(key);
    if (!wave) { wave = build(style, inst, root, concept); cache.set(key, wave); }
    return wave;
  };
  const todo = new Map<string, [string, number]>();
  const need = (inst: string, midi: number) => { const root = rootOf(inst, midi), key = keyOf(inst, root); if (!cache.has(key)) todo.set(key, [inst, root]); };
  need("noise", 0);
  for (const n of notes) if (!LIVE.includes(n.inst)) need(n.inst, n.midi);
  need("crowd", 0); need("cheer", 0);
  return {
    wave: (inst, midi) => get(inst, rootOf(inst, midi)),
    prepare: () => {
      for (const [key, [inst, root]] of todo) {
        todo.delete(key);
        if (cache.has(key)) continue;
        get(inst, root);
        return true;
      }
      return false;
    },
  };
}

/** The hall: early reflections and a tail that gets darker as it dies. Same rate as the context. */
export function hallImpulse(rate: number, seconds: number, bright: number): Float32Array[] {
  const random = seededRandom(4242);
  const n = Math.round(rate * seconds * 1.1);
  return [0, 1].map((side) => {
    const x = new Float32Array(n);
    let dark = 0, low = 0;
    for (let i = 0; i < n; i += 1) {
      const t = i / rate, k = t / seconds;
      const a = bright * (1 - k * 0.8) + 0.04;
      dark += a * (random() * 2 - 1 - dark);
      low += 0.02 * (dark - low);
      x[i] = (dark - low) * Math.exp(-6.9 * k) * Math.min(1, t / 0.012);
    }
    [0.007, 0.0135, 0.021, 0.0305, 0.043].forEach((at, i) => { x[Math.round((at + side * 0.0017 * (i + 1)) * rate)] += (i % 2 ? -0.5 : 0.5) / (1 + i * 0.5); });
    return x;
  });
}
