/**
 * The band and the mixing desk of "O Palco". Works on any BaseAudioContext, so the live player and
 * the offline render (scripts/monster-stage-music-render.mjs) produce the same sound.
 *
 * Signal path: instrument strip -> group (drums, synths, bass, lead) -> glue compressor -> limiter
 * -> soft ceiling -> volume. Hall and echo are shared. Hits and crowd join after the limiter, so
 * they are immediate and never push the music down; the soft ceiling keeps the sum below clipping.
 */

import type { Concept } from "../../debut.ts";
import type { Judgement, Lane, SongStyle } from "../contract.ts";
import { hallImpulse, midiToHz, CLAP_LEAD, type Kit, type Wave } from "./kit.ts";
import type { Instrument, ScoreNote, StageSong } from "./song.ts";
import { mod12 } from "./theory.ts";

/** Delay added by the two compressors (they look 6 ms ahead). The player subtracts it from the clock. */
export const DESK_DELAY = 0.012;

type Group = "drums" | "synths" | "bass" | "lead";
type Strip = { gain: number; group: Group; pan?: number; hall?: number; echo?: number; high?: number; low?: number };
type Desk = {
  strips: Partial<Record<Instrument, Strip>>;
  hall: { seconds: number; bright: number; level: number };
  echo: { beats: number; feedback: number; level: number };
  /** How far the kick pushes synths and bass down (1 = not at all). */
  duck: number;
  /** Final tone: [filter, Hz, width, dB]. */
  tone: [BiquadFilterType, number, number, number][];
  /** Into the compressor, so the three songs end up equally loud. */
  drive: number;
};

const DESKS: Record<SongStyle, Desk> = {
  ballad: {
    strips: {
      kick: { gain: 0.439, group: "drums" }, snare: { gain: 0.904, group: "drums", hall: 0.42 }, rim: { gain: 1.39, group: "drums", pan: 0.12, hall: 0.3 },
      hat: { gain: 1.2, group: "drums", pan: 0.22 }, shaker: { gain: 0.85, group: "drums", pan: -0.28 }, tom: { gain: 0.353, group: "drums", pan: -0.15, hall: 0.35 },
      crash: { gain: 0.796, group: "drums", hall: 0.2 }, swell: { gain: 0.62, group: "drums", hall: 0.2 }, impact: { gain: 0.804, group: "drums" },
      bass: { gain: 0.186, group: "bass" },
      epiano: { gain: 0.293, group: "synths", hall: 0.22, high: 110 }, bell: { gain: 0.336, group: "synths", hall: 0.45, echo: 0.3, high: 400 },
      pad: { gain: 0.273, group: "synths", hall: 0.3, high: 180 }, strings: { gain: 0.427, group: "synths", hall: 0.38, high: 260 }, choir: { gain: 0.391, group: "synths", hall: 0.45, high: 300 },
      lead: { gain: 0.256, group: "lead", hall: 0.4, echo: 0.18, high: 170 }, harmony: { gain: 0.179, group: "lead", hall: 0.45, pan: 0.2, high: 200 },
    },
    hall: { seconds: 2.3, bright: 0.5, level: 0.9 }, echo: { beats: 0.75, feedback: 0.32, level: 0.5 }, duck: 0.9,
    tone: [["peaking", 380, 0.8, -2.5], ["highshelf", 5500, 0.7, 2.5]], drive: 0.68,
  },
  dance: {
    strips: {
      kick: { gain: 0.401, group: "drums" }, snare: { gain: 1.09, group: "drums", hall: 0.14 }, clap: { gain: 1.24, group: "drums", hall: 0.26 }, snap: { gain: 1.43, group: "drums", hall: 0.4 },
      hat: { gain: 0.991, group: "drums", pan: 0.16 }, openhat: { gain: 0.538, group: "drums", pan: 0.08 }, shaker: { gain: 0.92, group: "drums", pan: -0.25 }, tom: { gain: 0.297, group: "drums", hall: 0.15 },
      crash: { gain: 0.585, group: "drums", hall: 0.12 }, swell: { gain: 0.603, group: "drums", hall: 0.1 }, impact: { gain: 0.634, group: "drums" }, riser: { gain: 0.213, group: "synths", hall: 0.2 },
      bass: { gain: 0.198, group: "bass" },
      pluck: { gain: 0.285, group: "synths", hall: 0.25, echo: 0.24, high: 220 }, saws: { gain: 0.427, group: "synths", hall: 0.22, high: 240 }, pad: { gain: 0.285, group: "synths", hall: 0.25, high: 200 },
      strings: { gain: 0.356, group: "synths", hall: 0.4, high: 300 }, chop: { gain: 0.678, group: "synths", hall: 0.25, echo: 0.3, high: 250 },
      lead: { gain: 0.293, group: "lead", hall: 0.3, echo: 0.26, high: 200 }, harmony: { gain: 0.196, group: "lead", hall: 0.22, echo: 0.1, pan: -0.25, high: 220 },
    },
    hall: { seconds: 1.5, bright: 0.65, level: 0.8 }, echo: { beats: 0.75, feedback: 0.34, level: 0.55 }, duck: 0.3,
    tone: [["peaking", 520, 0.8, -2.5], ["highshelf", 4500, 0.7, 1]], drive: 0.68,
  },
  hiphop: {
    strips: {
      kick: { gain: 0.552, group: "drums" }, snare: { gain: 1.12, group: "drums", hall: 0.18 }, clap: { gain: 1.08, group: "drums", hall: 0.24 }, snap: { gain: 1.13, group: "drums", hall: 0.3 },
      hat: { gain: 0.795, group: "drums", pan: 0.14 }, openhat: { gain: 0.752, group: "drums", pan: -0.12 }, tom: { gain: 0.268, group: "drums", hall: 0.15 },
      crash: { gain: 0.564, group: "drums", hall: 0.12 }, swell: { gain: 0.553, group: "drums" }, impact: { gain: 0.747, group: "drums" }, hey: { gain: 0.915, group: "synths", hall: 0.3 }, riser: { gain: 0.176, group: "synths", hall: 0.2 },
      sub: { gain: 0.22, group: "bass" },
      bell: { gain: 0.617, group: "synths", hall: 0.3, echo: 0.26, pan: -0.12, high: 300 }, brass: { gain: 0.627, group: "synths", hall: 0.24, high: 160 },
      pad: { gain: 0.356, group: "synths", hall: 0.3, high: 180 }, strings: { gain: 0.463, group: "synths", hall: 0.26, high: 260 }, choir: { gain: 0.448, group: "synths", hall: 0.4, high: 300 },
      lead: { gain: 0.228, group: "lead", hall: 0.2, echo: 0.2, high: 180 }, harmony: { gain: 0.179, group: "lead", hall: 0.12, pan: 0, high: 110 },
    },
    hall: { seconds: 1.3, bright: 0.5, level: 0.8 }, echo: { beats: 0.75, feedback: 0.3, level: 0.5 }, duck: 0.86,
    tone: [["peaking", 500, 0.8, -2], ["highshelf", 4200, 0.7, 2.5]], drive: 0.68,
  },
};

/* The debut single: one desk for the three styles (the waves are the same ones), and what each concept changes in it. */
const SINGLE_STRIPS: Partial<Record<Instrument, Strip>> = {
  kick: { gain: 0.42, group: "drums" }, snare: { gain: 0.95, group: "drums", hall: 0.2 }, clap: { gain: 0.95, group: "drums", hall: 0.24 }, snap: { gain: 1.2, group: "drums", hall: 0.35 }, rim: { gain: 1.2, group: "drums", pan: 0.12, hall: 0.3 },
  hat: { gain: 0.9, group: "drums", pan: 0.18 }, openhat: { gain: 0.55, group: "drums", pan: -0.1 }, shaker: { gain: 0.85, group: "drums", pan: -0.26 }, tom: { gain: 0.3, group: "drums", hall: 0.2 },
  crash: { gain: 0.6, group: "drums", hall: 0.14 }, swell: { gain: 0.58, group: "drums", hall: 0.12 }, impact: { gain: 0.65, group: "drums" }, riser: { gain: 0.2, group: "synths", hall: 0.2 }, hey: { gain: 0.8, group: "synths", hall: 0.3 },
  bass: { gain: 0.195, group: "bass" }, sub: { gain: 0.21, group: "bass" },
  piano: { gain: 0.36, group: "synths", hall: 0.2, high: 110 }, epiano: { gain: 0.27, group: "synths", hall: 0.22, high: 130 }, harp: { gain: 0.4, group: "synths", hall: 0.4, echo: 0.15, high: 350 },
  pluck: { gain: 0.28, group: "synths", hall: 0.24, echo: 0.2, high: 220 }, bell: { gain: 0.36, group: "synths", hall: 0.42, echo: 0.3, high: 380 }, chop: { gain: 0.62, group: "synths", hall: 0.25, echo: 0.3, high: 250 },
  pad: { gain: 0.29, group: "synths", hall: 0.3, high: 190 }, strings: { gain: 0.42, group: "synths", hall: 0.34, high: 270 }, choir: { gain: 0.42, group: "synths", hall: 0.45, high: 300 },
  saws: { gain: 0.4, group: "synths", hall: 0.22, high: 240 }, synth: { gain: 0.4, group: "synths", hall: 0.22, echo: 0.12, high: 200 }, brass: { gain: 0.5, group: "synths", hall: 0.24, high: 160 },
  guitar: { gain: 0.55, group: "synths", hall: 0.12, high: 100 },
  lead: { gain: 0.26, group: "lead", hall: 0.3, echo: 0.2, high: 180 }, harmony: { gain: 0.18, group: "lead", hall: 0.3, pan: -0.22, high: 200 }, rap: { gain: 0.3, group: "lead", hall: 0.1, echo: 0.06, high: 150 },
};
type Room = Omit<Desk, "strips" | "drive"> & { /** Into the compressor, so the fifteen singles are equally loud. */ drive: Record<SongStyle, number>; /** Strips that this band plays louder or softer. */ faders?: Partial<Record<Instrument, number>> };
const ROOMS: Record<Concept, Room> = {
  elegant: { hall: { seconds: 2.2, bright: 0.5, level: 0.9 }, echo: { beats: 0.75, feedback: 0.28, level: 0.45 }, duck: 0.6, tone: [["peaking", 380, 0.8, -2.5], ["highshelf", 5500, 0.7, 2]], drive: { ballad: 0.73, dance: 0.7, hiphop: 0.71 } },
  rebel: { hall: { seconds: 1.1, bright: 0.55, level: 0.7 }, echo: { beats: 0.5, feedback: 0.22, level: 0.4 }, duck: 0.75, tone: [["peaking", 420, 0.8, -3], ["highshelf", 5000, 0.7, 1]], drive: { ballad: 0.68, dance: 0.63, hiphop: 0.67 }, faders: { snare: 0.42, bass: 0.68, sub: 0.75, kick: 0.85 } },
  colorful: { hall: { seconds: 1.3, bright: 0.7, level: 0.75 }, echo: { beats: 0.75, feedback: 0.32, level: 0.5 }, duck: 0.35, tone: [["peaking", 480, 0.8, -2.5], ["highshelf", 4800, 0.7, 2]], drive: { ballad: 0.73, dance: 0.7, hiphop: 0.7 } },
  retro: { hall: { seconds: 1.7, bright: 0.6, level: 0.8 }, echo: { beats: 0.75, feedback: 0.36, level: 0.6 }, duck: 0.6, tone: [["peaking", 420, 0.8, -2], ["highshelf", 5000, 0.7, 0.5]], drive: { ballad: 0.73, dance: 0.69, hiphop: 0.76 } },
  dreamy: { hall: { seconds: 2.8, bright: 0.36, level: 1 }, echo: { beats: 0.75, feedback: 0.45, level: 0.7 }, duck: 0.8, tone: [["peaking", 350, 0.8, -2.5], ["highshelf", 5200, 0.7, 1.5]], drive: { ballad: 0.69, dance: 0.65, hiphop: 0.68 } },
};
function deskOf(song: Pick<StageSong, "style" | "concept">): Desk {
  if (!song.concept) return DESKS[song.style];
  const { drive, faders = {}, ...room } = ROOMS[song.concept];
  return { ...room, drive: drive[song.style], strips: Object.fromEntries(Object.entries(SINGLE_STRIPS).map(([inst, strip]) => [inst, { ...strip, gain: strip.gain * (faders[inst as Instrument] ?? 1) }])) };
}

/** How the lead sings in each style. `layers`: wave, octave shift, detune in cents, gain. `hold`: level after the attack. */
type VoiceSpec = { layers: [OscillatorType, number, number, number][]; attack: number; hold: number; release: number; top: number; open: number; vibrato: number; breath: number; formant: number };
const VOICES: Record<SongStyle, VoiceSpec> = {
  ballad: { layers: [["sawtooth", 0, -4, 0.42], ["sawtooth", 0, 5, 0.42], ["triangle", 0, 0, 0.3], ["sine", -1, 0, 0.12]], attack: 0.024, hold: 0.8, release: 0.03, top: 3200, open: 1.6, vibrato: 26, breath: 0.05, formant: 6.5 },
  dance: { layers: [["sawtooth", 0, -9, 0.42], ["sawtooth", 0, 9, 0.42], ["square", 0, 0, 0.22], ["triangle", -1, 0, 0.18]], attack: 0.006, hold: 0.6, release: 0.013, top: 5000, open: 2, vibrato: 20, breath: 0.07, formant: 7 },
  hiphop: { layers: [["sawtooth", 0, -7, 0.5], ["sawtooth", 0, 8, 0.5], ["square", 0, 2, 0.26]], attack: 0.006, hold: 0.62, release: 0.013, top: 3600, open: 2.2, vibrato: 18, breath: 0.1, formant: 10 },
};
/** The voice of each concept; how it attacks and lets go still comes from the style. */
const CONCEPT_VOICES: Record<Concept, Partial<VoiceSpec>> = {
  elegant: { layers: [["sawtooth", 0, -4, 0.4], ["sawtooth", 0, 4, 0.4], ["triangle", 0, 0, 0.36], ["sine", -1, 0, 0.14]], top: 3400, vibrato: 28, breath: 0.05, formant: 6.5 },
  rebel: { layers: [["sawtooth", 0, -11, 0.5], ["sawtooth", 0, 11, 0.5], ["square", -1, 0, 0.24]], top: 5200, open: 2.2, vibrato: 14, breath: 0.12, formant: 10 },
  colorful: { layers: [["sawtooth", 0, -9, 0.42], ["sawtooth", 0, 9, 0.42], ["square", 0, 0, 0.22], ["triangle", 1, 0, 0.12]], top: 5200, open: 2, vibrato: 18, breath: 0.07, formant: 7 },
  retro: { layers: [["square", 0, -7, 0.3], ["square", 0, 7, 0.3], ["sawtooth", 0, 0, 0.32], ["triangle", -1, 0, 0.2]], top: 4000, open: 1.8, vibrato: 24, breath: 0.03, formant: 4.5 },
  dreamy: { layers: [["triangle", 0, -6, 0.6], ["triangle", 0, 6, 0.6], ["sawtooth", 0, 0, 0.2], ["sine", 1, 0, 0.07]], top: 3600, open: 1.5, vibrato: 20, breath: 0.2, formant: 6 },
};
/** The synth bass of each concept: wave, how far the filter opens, where it rests and how fast it gets there, how much of the dirty copy. */
type BassSpec = { wave: OscillatorType; square: number; open: number; rest: number; time: number; q: number; attack: number; release: number; dirt: number };
const BASSES: Record<Concept, BassSpec> = {
  elegant: { wave: "triangle", square: 0, open: 700, rest: 0.4, time: 0.2, q: 0.8, attack: 0.01, release: 0.03, dirt: 0.7 }, rebel: { wave: "sawtooth", square: 0.3, open: 1900, rest: 0.55, time: 0.12, q: 1.4, attack: 0.003, release: 0.012, dirt: 0.75 },
  colorful: { wave: "sawtooth", square: 0.2, open: 1600, rest: 0.34, time: 0.06, q: 2.4, attack: 0.004, release: 0.014, dirt: 0.25 }, retro: { wave: "sawtooth", square: 0.34, open: 1250, rest: 0.26, time: 0.1, q: 4, attack: 0.003, release: 0.016, dirt: 0.2 },
  dreamy: { wave: "triangle", square: 0, open: 480, rest: 0.6, time: 0.3, q: 0.6, attack: 0.02, release: 0.06, dirt: 0.5 },
};
/** Vowels as three resonances. The lead changes vowel from note to note, like words. */
const LEAD_VOWELS = [[820, 1250, 2900], [560, 1750, 2700], [470, 950, 2750]];

/** Attack, release (seconds) and how much the filter opens with the note, for the sustained waves. */
type Envelope = { attack: number; release: number; filter?: { from: number; to: number; rest: number; time: number } };
const SUSTAINED: Partial<Record<Instrument, Envelope>> = {
  pad: { attack: 0.09, release: 0.35 }, strings: { attack: 0.07, release: 0.22 }, choir: { attack: 0.09, release: 0.3 },
  saws: { attack: 0.012, release: 0.12, filter: { from: 2600, to: 9000, rest: 5200, time: 0.09 } },
  // The polysynth of the 80s jumps open and closes at once; the guitar is always there until the hand stops it.
  synth: { attack: 0.004, release: 0.12, filter: { from: 900, to: 5600, rest: 2000, time: 0.02 } }, guitar: { attack: 0.004, release: 0.05 },
  brass: { attack: 0.014, release: 0.09, filter: { from: 700, to: 5200, rest: 2600, time: 0.045 } },
};
const SHORT_STRINGS: Envelope = { attack: 0.012, release: 0.09 };
/** Release of struck sounds when the finger leaves the key. */
const STRUCK: Partial<Record<Instrument, number>> = { epiano: 0.16, piano: 0.2, harp: 0.6, bell: 0.5, pluck: 0.12, chop: 0.05 };
/** The first to go when a slow phone is already playing too much. */
const EXTRAS: Instrument[] = ["hat", "shaker", "pluck", "pad", "choir", "bell", "harmony", "harp"];
const MAX_SOURCES = 90;

export type Mixer = {
  play: (note: ScoreNote, at: number) => void;
  /** Kick pumping and filter movement of the whole song, written in one go. */
  automate: (origin: number) => void;
  tick: (at: number, strong: boolean) => void;
  hit: (judgement: Judgement, lane: Lane, songTime: number) => void;
  setCrowd: (level: number) => void;
  /** Volume after everything else (0 = mute). `seconds`: length of the fade. */
  setVolume: (volume: number, seconds?: number) => void;
  /** Sources sounding or waiting right now. */
  sources: () => number;
};

const buffers = new WeakMap<Wave, AudioBuffer>();
function toBuffer(ctx: BaseAudioContext, wave: Wave): AudioBuffer {
  let buffer = buffers.get(wave);
  if (!buffer) {
    buffer = ctx.createBuffer(wave.channels.length, wave.channels[0].length, wave.rate);
    wave.channels.forEach((x, i) => buffer!.getChannelData(i).set(x));
    buffers.set(wave, buffer);
  }
  return buffer;
}

const curve = (f: (x: number) => number, range: number) => { const c = new Float32Array(2049); for (let i = 0; i < c.length; i += 1) c[i] = f((i / 1024 - 1) * range); return c; };

export function createMixer(ctx: BaseAudioContext, song: StageSong, kit: Kit, options: { split?: Instrument[] } = {}): Mixer {
  const desk = deskOf(song), own = VOICES[song.style], voice: VoiceSpec = { ...own, ...(song.concept ? CONCEPT_VOICES[song.concept] : {}), attack: song.concept === "retro" || song.concept === "rebel" ? Math.min(0.012, own.attack) : own.attack }, low = song.concept ? BASSES[song.concept] : null;
  const dirty = song.concept === "rebel";
  let count = 0;

  const gain = (value: number, to?: AudioNode) => { const g = ctx.createGain(); g.gain.value = value; if (to) g.connect(to); return g; };
  const biquad = (type: BiquadFilterType, hz: number, q = 0.707, db = 0) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = Math.min(hz, ctx.sampleRate * 0.45); f.Q.value = q; f.gain.value = db; return f; };
  const chain = (...nodes: AudioNode[]) => { for (let i = 1; i < nodes.length; i += 1) nodes[i - 1].connect(nodes[i]); return nodes[0]; };

  /* ---- master ---- */
  const volume = gain(1);
  // `split` (render script only): one channel per instrument instead of the mix, to weigh them.
  const splitter = options.split ? ctx.createChannelMerger(options.split.length) : null;
  if (splitter) splitter.connect(ctx.destination); else volume.connect(ctx.destination);
  // Ceiling: straight line up to 0.7, then bends and never reaches 1.
  const ceiling = ctx.createWaveShaper();
  ceiling.curve = curve((x) => { const a = Math.abs(x); return Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.26 * Math.tanh((a - 0.7) / 0.26)); }, 2);
  ceiling.connect(volume);
  const live = gain(0.5, ceiling); // the curve covers -2..2
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -4; limiter.knee.value = 1; limiter.ratio.value = 20; limiter.attack.value = 0.001; limiter.release.value = 0.09;
  const afterLimiter = gain(0.92, live);
  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -15; glue.knee.value = 12; glue.ratio.value = 1.7; glue.attack.value = 0.018; glue.release.value = 0.2;
  const music = gain(desk.drive);
  chain(music, biquad("highpass", 30), ...desk.tone.map(([type, hz, q, db]) => biquad(type, hz, q, db)), glue, limiter, afterLimiter);

  /* ---- groups ---- */
  const groups: Record<Group, GainNode> = { drums: gain(1, music), synths: gain(1), bass: gain(1), lead: gain(1, music) };
  const sweep = biquad("lowpass", 16000, 0.6);
  const duckSynths = gain(1, music), duckBass = gain(1, music);
  chain(groups.synths, sweep, duckSynths);
  groups.bass.connect(duckBass);

  /* ---- hall and echo ---- */
  const hallIn = gain(1), hallOut = gain(desk.hall.level, duckSynths);
  const convolver = ctx.createConvolver();
  const impulse = hallImpulse(ctx.sampleRate, desk.hall.seconds, desk.hall.bright);
  const impulseBuffer = ctx.createBuffer(2, impulse[0].length, ctx.sampleRate);
  impulse.forEach((x, i) => impulseBuffer.getChannelData(i).set(x));
  convolver.buffer = impulseBuffer;
  chain(hallIn, biquad("highpass", 260), convolver, hallOut);
  const echoIn = gain(desk.echo.level);
  const left = ctx.createDelay(2), right = ctx.createDelay(2), back = gain(desk.echo.feedback), merge = ctx.createChannelMerger(2);
  left.delayTime.value = right.delayTime.value = desk.echo.beats * song.beat;
  const mono = gain(1); mono.channelCount = 1; mono.channelCountMode = "explicit";
  chain(echoIn, mono, biquad("highpass", 350), biquad("lowpass", 3800), left, right, back, left);
  left.connect(merge, 0, 0); right.connect(merge, 0, 1);
  merge.connect(music); merge.connect(gain(0.25, hallIn));

  /* ---- strips ---- */
  type Channel = { input: GainNode; vowels?: BiquadFilterNode[]; vibrato?: OscillatorNode };
  const channels = new Map<Instrument, Channel>();
  const channel = (inst: Instrument): Channel | null => {
    const spec = desk.strips[inst];
    if (!spec) return null;
    let ch = channels.get(inst);
    if (ch) return ch;
    const input = gain(1), level = gain(spec.gain);
    ch = { input };
    let node: AudioNode = input;
    const then = (next: AudioNode) => { node.connect(next); node = next; };
    if (spec.high) then(biquad("highpass", spec.high));
    if (spec.low) then(biquad("lowpass", spec.low));
    if (inst === "bass" || inst === "sub") {
      // Warm saturation for the body, plus a dirtier copy above 250 Hz: the part a phone can play.
      const drive = (inst === "sub" ? 2.4 : 1.6) * (dirty ? 1.8 : 1);
      const body = ctx.createWaveShaper(); body.curve = curve((x) => Math.tanh(x * drive) / Math.tanh(drive), 1);
      const dirt = ctx.createWaveShaper(); dirt.curve = curve((x) => Math.tanh(x * drive * 4 + 0.6) - Math.tanh(0.6), 1);
      const sum = gain(1);
      chain(input, body, biquad("lowpass", inst === "sub" ? 900 : 2200), sum);
      chain(input, dirt, biquad("highpass", 260), biquad("lowpass", 1500, 0.6), gain(inst === "sub" ? 0.9 : low?.dirt ?? (song.style === "ballad" ? 0.8 : 0.2)), sum);
      node = sum;
    }
    if (inst === "rap") { ch.vowels = LEAD_VOWELS[0].map((hz, i) => biquad("peaking", hz, [2.2, 3.2, 3.6][i], [9, 13, 9][i])); ch.vowels.forEach(then); }
    if (inst === "lead" || inst === "harmony") {
      ch.vowels = LEAD_VOWELS[0].map((hz, i) => biquad("peaking", hz, [2.4, 3, 3.4][i], voice.formant * [0.45, 0.9, 1.1][i]));
      ch.vowels.forEach(then);
      ch.vibrato = ctx.createOscillator();
      ch.vibrato.frequency.value = inst === "lead" ? 5.4 : 4.9;
      ch.vibrato.start();
    }
    then(level);
    if (spec.pan) { const p = ctx.createStereoPanner(); p.pan.value = spec.pan; then(p); }
    if (splitter) { const one = gain(1); one.channelCount = 1; one.channelCountMode = "explicit"; node.connect(one); one.connect(splitter, 0, options.split!.indexOf(inst)); }
    node.connect(groups[spec.group]);
    if (spec.hall) node.connect(gain(spec.hall, hallIn));
    if (spec.echo) node.connect(gain(spec.echo, echoIn));
    channels.set(inst, ch);
    return ch;
  };

  /* ---- voices ---- */
  /** Starts sources, stops them, and unplugs everything when the last one ends. */
  const run = (sources: AudioScheduledSourceNode[], nodes: AudioNode[], end: number) => {
    let open = sources.length;
    count += open;
    for (const s of sources) {
      s.onended = () => { count -= 1; open -= 1; s.disconnect(); if (!open) for (const n of nodes) n.disconnect(); };
      s.stop(end);
    }
  };
  const player = (wave: Wave, midi: number, at: number, to: AudioNode, offset = 0) => {
    const s = ctx.createBufferSource();
    s.buffer = toBuffer(ctx, wave);
    s.playbackRate.value = wave.root ? 2 ** ((midi - wave.root) / 12) : 1;
    s.loop = Boolean(wave.loop);
    s.connect(to);
    s.start(at, offset);
    return s;
  };

  const drum = (n: ScoreNote, at: number, ch: Channel) => {
    const wave = kit.wave(n.inst, n.midi);
    const seconds = wave.channels[0].length / wave.rate;
    // The swell has to arrive exactly on the beat after it; the clap is felt on its last burst.
    let start = at, offset = 0;
    if (n.inst === "swell") { const lead = Math.min(seconds, n.dur); start = at + n.dur - lead; offset = seconds - lead; }
    if (n.inst === "clap") start = at - CLAP_LEAD;
    if (start < ctx.currentTime) { offset += Math.max(0, Math.min(ctx.currentTime - start, seconds - 0.01)); start = ctx.currentTime; }
    const amp = gain(n.vel * n.vel * 0.55 + n.vel * 0.45, ch.input);
    const s = player(wave, n.midi, start, amp, offset);
    if (n.inst === "hat" || n.inst === "shaker") s.playbackRate.value = 0.97 + 0.06 * n.vel;
    run([s], [amp], start + seconds / s.playbackRate.value + 0.02);
  };

  const struck = (n: ScoreNote, at: number, ch: Channel) => {
    const wave = kit.wave(n.inst, n.midi);
    const release = STRUCK[n.inst] ?? 0.1, end = at + n.dur;
    const seconds = wave.channels[0].length / wave.rate / 2 ** ((n.midi - wave.root) / 12);
    const amp = gain(n.vel, ch.input);
    // Played softly, a key is also darker.
    const tone = biquad("lowpass", 900 + 9000 * n.vel * n.vel, 0.5);
    tone.connect(amp);
    amp.gain.setValueAtTime(n.vel, end);
    amp.gain.setTargetAtTime(0, end, release / 3);
    run([player(wave, n.midi, at, tone)], [tone, amp], Math.min(end + release * 2, at + seconds));
  };

  const sustained = (n: ScoreNote, at: number, ch: Channel) => {
    const wave = kit.wave(n.inst, n.midi);
    const spec = n.inst === "strings" && n.dur < 0.35 ? SHORT_STRINGS : SUSTAINED[n.inst]!;
    const attack = Math.min(spec.attack, n.dur * 0.5), end = at + n.dur, level = n.vel;
    const amp = gain(0, ch.input);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(level, at + attack);
    amp.gain.setValueAtTime(level, Math.max(at + attack, end));
    amp.gain.setTargetAtTime(0, Math.max(at + attack, end), spec.release / 3);
    const nodes: AudioNode[] = [amp];
    let to: AudioNode = amp;
    const f = spec.filter;
    if (f) {
      const open = biquad("lowpass", f.from, 0.8);
      const k = 0.45 + 0.7 * n.vel;
      open.frequency.setValueAtTime(f.from * k, at);
      open.frequency.linearRampToValueAtTime(f.to * k, at + f.time);
      open.frequency.setTargetAtTime(f.rest * k, at + f.time, 0.16);
      open.connect(amp); nodes.push(open); to = open;
    }
    const seconds = wave.channels[0].length / wave.rate;
    run([player(wave, n.midi, at, to, ((n.midi * 0.37 + n.t * 0.61) % 1) * seconds)], nodes, end + spec.release * 2);
  };

  const oscillator = (type: OscillatorType, hz: number, cents: number, level: number, to: AudioNode, nodes: AudioNode[]) => {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.value = hz; o.detune.value = cents;
    const g = gain(level, to);
    o.connect(g); nodes.push(g);
    return o;
  };

  const sing = (n: ScoreNote, at: number, ch: Channel) => {
    const lead = n.inst === "lead", hz = midiToHz(n.midi), end = at + n.dur, long = n.dur > 0.32;
    const attack = Math.min(voice.attack, n.dur * 0.3);
    const amp = gain(0, ch.input), tone = biquad("lowpass", voice.top, 0.9);
    const nodes: AudioNode[] = [amp, tone];
    tone.connect(amp);
    const bright = voice.top * (0.55 + 0.55 * n.vel) * (lead ? 1 : 0.7);
    tone.frequency.setValueAtTime(bright, at);
    tone.frequency.linearRampToValueAtTime(bright * voice.open, at + attack + 0.03);
    tone.frequency.setTargetAtTime(bright * (long ? 1.25 : 1), at + attack + 0.03, 0.12);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(n.vel, at + attack);
    amp.gain.setTargetAtTime(n.vel * voice.hold, at + attack, 0.1);
    // Long notes grow a little after they start, the way a singer leans into them.
    if (n.dur > 0.6) amp.gain.setTargetAtTime(n.vel * 0.92, at + 0.28, 0.25);
    amp.gain.setTargetAtTime(0, end, voice.release);
    const layers = lead ? voice.layers : voice.layers.slice(0, 3);
    const from = n.from ? midiToHz(n.from) : hz * (long ? 0.955 : 0.98), glide = n.from ? 0.055 : long ? 0.07 : 0.03;
    const sources: AudioScheduledSourceNode[] = layers.map(([type, octave, cents, level]) => {
      const k = 2 ** octave, o = oscillator(type, hz * k, cents * (lead ? 1 : 1.5), level, tone, nodes);
      o.frequency.setValueAtTime(from * k, at);
      o.frequency.exponentialRampToValueAtTime(hz * k, at + Math.min(glide, n.dur * 0.5));
      if (n.to) {
        // The voice drops at the end of the phrase, the way people talk.
        const drop = at + n.dur * 0.55;
        o.frequency.setValueAtTime(hz * k, Math.max(drop, at + glide));
        o.frequency.exponentialRampToValueAtTime(midiToHz(n.to) * k, end + 0.03);
      }
      o.start(at);
      return o;
    });
    if (long && ch.vibrato) {
      const depth = gain(0);
      depth.gain.setValueAtTime(0, at + 0.16);
      depth.gain.linearRampToValueAtTime(voice.vibrato, at + Math.min(0.6, n.dur));
      ch.vibrato.connect(depth);
      for (const o of sources) depth.connect((o as OscillatorNode).detune);
      nodes.push(depth);
    }
    const vowel = LEAD_VOWELS[Math.round(n.t * 7 + n.midi) % 3];
    ch.vowels?.forEach((f, i) => f.frequency.setTargetAtTime(vowel[i], at, 0.018));
    if (lead && !n.from) {
      // The breath before the note: it gives the melody consonants.
      const breath = gain(0, amp), air = biquad("bandpass", 5200, 0.7);
      air.connect(breath);
      breath.gain.setValueAtTime(voice.breath * 6, at);
      breath.gain.setTargetAtTime(0.02, at + 0.012, 0.018);
      const s = player(kit.wave("noise", 0), 0, at, air, (n.t * 0.7) % 1.5);
      sources.push(s); nodes.push(breath, air);
    }
    run(sources, nodes, end + 0.16);
  };

  /**
   * The rap: the same throat, talking. Every syllable falls a little, opens from one vowel into another, and starts with
   * a consonant, a "t", a "k" or an "s" that changes from note to note.
   */
  const talk = (n: ScoreNote, at: number, ch: Channel) => {
    const hz = midiToHz(n.midi), end = at + n.dur, say = (n.t * 7.3 + n.midi * 0.37) % 1, amp = gain(0, ch.input), tone = biquad("lowpass", 4600, 0.8), nodes: AudioNode[] = [amp, tone];
    tone.connect(amp);
    amp.gain.setValueAtTime(0, at); amp.gain.linearRampToValueAtTime(n.vel, at + 0.008); amp.gain.setTargetAtTime(n.vel * 0.62, at + 0.02, 0.07); amp.gain.setTargetAtTime(0, end, 0.014);
    const sources: AudioScheduledSourceNode[] = ([["sawtooth", 1, -8, 0.5], ["sawtooth", 1, 8, 0.4], ["square", 0.5, 0, 0.3]] as const).map(([type, k, cents, level]) => {
      const o = oscillator(type, hz * k, cents, level, tone, nodes);
      o.frequency.setValueAtTime(hz * k * 1.07, at); o.frequency.exponentialRampToValueAtTime(hz * k, at + 0.03);
      o.frequency.exponentialRampToValueAtTime((n.to ? midiToHz(n.to) : hz * 0.955) * k, end + 0.02);
      o.start(at);
      return o;
    });
    const from = LEAD_VOWELS[Math.floor(say * 3)], to = LEAD_VOWELS[(Math.floor(say * 3) + 1 + (n.midi % 2)) % 3];
    ch.vowels?.forEach((f, i) => { f.frequency.setTargetAtTime(from[i], at, 0.006); f.frequency.setTargetAtTime(to[i], at + n.dur * 0.35, 0.03); });
    const hiss = gain(0, ch.input), air = biquad("bandpass", 2600 + 4200 * say, 1.1), length = 0.008 + 0.016 * ((say * 5) % 1);
    air.connect(hiss);
    hiss.gain.setValueAtTime(n.vel * 0.34, at); hiss.gain.setTargetAtTime(0, at + length, 0.008);
    const s = player(kit.wave("noise", 0), 0, at, air, (n.t * 0.7) % 1.5);
    run([...sources, s], [...nodes, hiss, air], end + 0.12);
  };

  /** The bass of a concept (BASSES): the same three oscillators as the one below, with its own filter. */
  const conceptBass = (n: ScoreNote, at: number, ch: Channel, b: BassSpec) => {
    const hz = midiToHz(n.midi), end = at + n.dur, amp = gain(0, ch.input), tone = biquad("lowpass", 400, b.q), nodes: AudioNode[] = [amp, tone];
    tone.connect(amp);
    tone.frequency.setValueAtTime(b.open * (0.6 + n.vel), at); tone.frequency.setTargetAtTime(b.open * b.rest, at + 0.01, b.time);
    amp.gain.setValueAtTime(0, at); amp.gain.linearRampToValueAtTime(n.vel * 0.8, at + b.attack); amp.gain.setTargetAtTime(n.vel * 0.56, at + b.attack + 0.015, 0.16); amp.gain.setTargetAtTime(0, end, b.release);
    const sources = [oscillator(b.wave, hz, 0, b.wave === "triangle" ? 0.7 : 0.5, tone, nodes), oscillator("sine", hz, 0, 0.5, amp, nodes)];
    if (b.square) sources.push(oscillator("square", hz, 7, b.square, tone, nodes));
    for (const o of sources) o.start(at);
    run(sources, nodes, end + 0.25);
  };

  const bass = (n: ScoreNote, at: number, ch: Channel) => {
    if (low) { conceptBass(n, at, ch, low); return; }
    const hz = midiToHz(n.midi), end = at + n.dur, ballad = song.style === "ballad";
    const amp = gain(0, ch.input), tone = biquad("lowpass", 400, ballad ? 0.7 : 2.2);
    const nodes: AudioNode[] = [amp, tone];
    tone.connect(amp);
    const open = ballad ? 620 : 1500;
    tone.frequency.setValueAtTime(open * (0.6 + n.vel), at);
    tone.frequency.setTargetAtTime(open * 0.36, at + 0.01, ballad ? 0.22 : 0.07);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(n.vel * 0.8, at + (ballad ? 0.012 : 0.004));
    amp.gain.setTargetAtTime(n.vel * 0.56, at + 0.02, 0.16);
    amp.gain.setTargetAtTime(0, end, ballad ? 0.035 : 0.014);
    const sources = [oscillator(ballad ? "triangle" : "sawtooth", hz, 0, ballad ? 0.7 : 0.5, tone, nodes), oscillator("sine", hz, 0, 0.5, amp, nodes)];
    if (!ballad) sources.push(oscillator("square", hz, 6, 0.2, tone, nodes));
    for (const o of sources) o.start(at);
    run(sources, nodes, end + 0.2);
  };

  const sub = (n: ScoreNote, at: number, ch: Channel) => {
    const hz = midiToHz(n.midi), end = at + n.dur;
    const amp = gain(0, ch.input), nodes: AudioNode[] = [amp];
    const o = oscillator("sine", hz, 0, 0.9, amp, nodes);
    o.frequency.setValueAtTime(hz * 2.6, at);
    o.frequency.exponentialRampToValueAtTime(hz, at + 0.028);
    if (n.to) {
      const slide = Math.min(0.14, n.dur * 0.4);
      o.frequency.setValueAtTime(hz, Math.max(at + 0.03, end - slide));
      o.frequency.exponentialRampToValueAtTime(midiToHz(n.to), end);
    }
    amp.gain.setValueAtTime(0, at);
    // The first instant belongs to the kick; the 808 blooms right behind it.
    amp.gain.linearRampToValueAtTime(n.vel * 0.4, at + 0.004);
    amp.gain.linearRampToValueAtTime(n.vel, at + 0.045);
    amp.gain.setTargetAtTime(n.vel * 0.5, at + 0.06, 0.5);
    amp.gain.setTargetAtTime(0, end, 0.02);
    o.start(at);
    run([o], nodes, end + 0.15);
  };

  const riser = (n: ScoreNote, at: number, ch: Channel) => {
    const end = at + n.dur;
    const amp = gain(0, ch.input), band = biquad("bandpass", 500, 0.9);
    const nodes: AudioNode[] = [amp, band];
    band.connect(amp);
    band.frequency.setValueAtTime(420, at); band.frequency.exponentialRampToValueAtTime(7600, end);
    amp.gain.setValueAtTime(0.02, at); amp.gain.exponentialRampToValueAtTime(n.vel * 1.4, end - 0.02); amp.gain.linearRampToValueAtTime(0, end);
    const root = midiToHz(song.score.keys[0].tonic);
    const o = oscillator("sawtooth", root, 7, 0.06, amp, nodes);
    o.frequency.setValueAtTime(root, at); o.frequency.exponentialRampToValueAtTime(root * 2, end);
    o.start(at);
    run([player(kit.wave("noise", 0), 0, at, band), o], nodes, end + 0.02);
  };

  const play = (n: ScoreNote, when: number) => {
    if (count > MAX_SOURCES && ctx instanceof AudioContext && EXTRAS.includes(n.inst)) return;
    const ch = channel(n.inst);
    if (!ch) return;
    const at = Math.max(when, ctx.currentTime);
    if (n.inst === "lead" || n.inst === "harmony") sing(n, at, ch);
    else if (n.inst === "rap") talk(n, at, ch);
    else if (n.inst === "bass") bass(n, at, ch);
    else if (n.inst === "sub") sub(n, at, ch);
    else if (n.inst === "riser") riser(n, at, ch);
    else if (n.inst in STRUCK) struck(n, at, ch);
    else if (n.inst in SUSTAINED) sustained(n, at, ch);
    else drum(n, at, ch);
  };

  /* ---- the rest of the desk ---- */
  let crowdNodes: { murmur: GainNode; cheer: GainNode } | null = null;

  return {
    play,
    automate: (origin) => {
      const { sweeps, ducks } = song.score;
      sweeps.forEach((p, i) => {
        const at = Math.max(ctx.currentTime, origin + p.t);
        if (i) sweep.frequency.exponentialRampToValueAtTime(p.hz, at); else sweep.frequency.setValueAtTime(p.hz, at);
      });
      for (const t of ducks) {
        const at = origin + t;
        if (at < ctx.currentTime) continue;
        for (const [node, depth] of [[duckSynths, desk.duck], [duckBass, 0.35 + desk.duck * 0.5]] as const) {
          node.gain.setTargetAtTime(depth, at, 0.005);
          node.gain.setTargetAtTime(1, at + 0.055, 0.085);
        }
      }
    },
    tick: (at, strong) => {
      const amp = gain(0, live), hz = midiToHz(84 + mod12(song.score.keys[0].tonic) - (mod12(song.score.keys[0].tonic) > 6 ? 12 : 0) + (strong ? 7 : 0));
      const nodes: AudioNode[] = [amp];
      const o = oscillator("sine", hz, 0, 1, amp, nodes);
      amp.gain.setValueAtTime(0, at); amp.gain.linearRampToValueAtTime(strong ? 0.2 : 0.15, at + 0.002); amp.gain.setTargetAtTime(0, at + 0.004, 0.022);
      o.start(at);
      run([o], nodes, at + 0.2);
    },
    hit: (judgement, lane, songTime) => {
      const at = ctx.currentTime, amp = gain(0, live), nodes: AudioNode[] = [amp];
      if (judgement === "miss") {
        // A muffled knock, quieter than the music: it informs, it does not scold.
        const o = oscillator("triangle", 150, 0, 1, amp, nodes);
        o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(82, at + 0.05);
        amp.gain.setValueAtTime(0.12, at); amp.gain.setTargetAtTime(0, at + 0.006, 0.018);
        o.start(at);
        run([o], nodes, at + 0.14);
        return;
      }
      // A note of the chord that is sounding, one per lane, so tapping plays along with the song.
      const chord = song.score.chords.find((c) => songTime < c.end - 0.03) ?? song.score.chords[song.score.chords.length - 1];
      const perfect = judgement === "perfect";
      const low = perfect ? 84 : 74;
      const pitches = chord.pcs.slice(0, 3).map((pc) => low + mod12(pc - low)).sort((a, b) => a - b);
      const hz = midiToHz(pitches[lane]);
      const parts: OscillatorNode[] = [oscillator("sine", hz, 0, 0.8, amp, nodes), oscillator(perfect ? "triangle" : "sine", hz * 2, 4, perfect ? 0.36 : 0.07, amp, nodes)];
      amp.gain.setValueAtTime(0, at); amp.gain.linearRampToValueAtTime(perfect ? 0.16 : 0.1, at + 0.0015); amp.gain.setTargetAtTime(0, at + 0.003, perfect ? 0.05 : 0.03);
      for (const o of parts) o.start(at);
      run(parts, nodes, at + (perfect ? 0.36 : 0.22));
    },
    setCrowd: (level) => {
      const k = Math.max(0, Math.min(1, level || 0));
      if (!crowdNodes) {
        if (!k) return;
        const room = chain(biquad("highpass", 160), biquad("lowpass", 7000), live);
        crowdNodes = { murmur: gain(0, room), cheer: gain(0, room) };
        player(kit.wave("crowd", 0), 0, ctx.currentTime, crowdNodes.murmur);
        player(kit.wave("cheer", 0), 0, ctx.currentTime, crowdNodes.cheer);
      }
      crowdNodes.murmur.gain.setTargetAtTime(0.17 * Math.min(1, k * 2), ctx.currentTime, 0.35);
      crowdNodes.cheer.gain.setTargetAtTime(0.34 * k ** 2, ctx.currentTime, k > 0.6 ? 0.25 : 0.6);
    },
    setVolume: (value, seconds = 0.03) => {
      const v = Math.max(0, Math.min(1, value));
      volume.gain.cancelScheduledValues(ctx.currentTime);
      volume.gain.setValueAtTime(volume.gain.value, ctx.currentTime);
      volume.gain.linearRampToValueAtTime(v, ctx.currentTime + seconds);
    },
    sources: () => count,
  };
}

/**
 * Plays the whole song on an offline context, feeding the notes little by little like the live
 * player does (a thousand voices waiting from the start would make the render very slow).
 */
export function playAll(ctx: OfflineAudioContext, mixer: Mixer, song: StageSong, origin: number) {
  const { notes } = song.score;
  let next = 0;
  const feed = (until: number) => { while (next < notes.length && notes[next].t + origin < until) { mixer.play(notes[next], origin + notes[next].t); next += 1; } };
  mixer.automate(origin);
  feed(1);
  for (let t = 0.5; t < ctx.length / ctx.sampleRate; t += 0.5) void ctx.suspend(t).then(() => { feed(t + 1); return ctx.resume(); });
}
