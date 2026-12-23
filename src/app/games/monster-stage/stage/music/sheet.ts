/**
 * The music paper of "O Palco": where the songs of song.ts and single.ts are written. Drums, melodies, chords and
 * the cues the player taps all go through here, so everything that can be tapped is something that sounds.
 */

import type { Concept } from "../../debut.ts";
import type { SectionId, SongCue, SongData, SongSection, SongStyle } from "../contract.ts";
import { fitLine, mod12, noteFrom, readChords, seededRandom, voiceChord, type Chord, type Key, type LineNote, type Mode } from "./theory.ts";

export type Instrument =
  | "kick" | "snare" | "clap" | "snap" | "rim" | "hat" | "openhat" | "shaker" | "tom" | "crash" | "swell" | "impact" | "hey"
  | "bass" | "sub" | "epiano" | "pluck" | "bell" | "pad" | "strings" | "choir" | "saws" | "brass" | "riser"
  | "lead" | "harmony" | "chop"
  // The debut single (single.ts).
  | "piano" | "harp" | "guitar" | "synth" | "rap";

export type ScoreNote = {
  t: number; dur: number; inst: Instrument;
  /** 0 for drums, except toms (their pitch). */
  midi: number;
  /** 0..1. */
  vel: number;
  /** Pitch it slides from (start of the note) or to (end of the note). */
  from?: number; to?: number;
};

/** Low-pass on the synths: `hz` is reached at `t`, moving from the point before it. */
export type SweepPoint = { t: number; hz: number };
export type StageScore = {
  notes: ScoreNote[];
  /** Kicks that push the pads and the bass down for a moment. */
  ducks: number[];
  sweeps: SweepPoint[];
  chords: { start: number; end: number; pcs: number[] }[];
  keys: { start: number; tonic: number; mode: Mode }[];
};
/** `concept`: only the debut single has one, and with it other instruments (kit.ts, mixer.ts). */
export type StageSong = SongData & { score: StageScore; concept?: Concept };

export const STEPS = 16;

/* ------------------------------------------------------------------ the sheet everybody writes on */

/** `talk`: the voice drops at the end of each phrase, half sung and half spoken. */
type LeadOptions = { inst?: Instrument; vel?: number; up?: number; gate?: number; talk?: number };

/** `lift`: from that bar on, everything is this many semitones higher. `pump`: the kick pushes the synths down. */
export function newSheet(style: SongStyle, seed: number, tonic: number, mode: Mode, lift: { bar: number; by: number } | null, { bpm, form, pump = style === "dance" }: { bpm: number; form: [SectionId, number][]; pump?: boolean }) {
  const beat = 60 / bpm;
  const sec = (step: number) => (step * beat) / 4;
  const random = seededRandom(seed * 31 + 7);
  const keyAt = (step: number): Key => ({ tonic: tonic + (lift && step >= lift.bar * STEPS ? lift.by : 0), mode });
  const notes: ScoreNote[] = [];
  const cues: SongCue[] = [];
  const ducks: number[] = [];
  const sweeps: SweepPoint[] = [];
  let chords: Chord[] = [];

  const cue = (step: number, kind: SongCue["kind"], strength: number, extra: { dur?: number; pitch?: number } = {}) => {
    if (step % 1) return; // rolls faster than 16ths are decoration, not something to tap
    const t = sec(step);
    const twin = cues.find((c) => c.t === t && c.kind === kind);
    if (twin) twin.strength = Math.max(twin.strength, strength);
    else cues.push({ t, kind, strength: Math.round(Math.min(1, strength) * 100) / 100, ...extra });
  };

  /** Small differences in strength, so nothing sounds like a machine gun. */
  const human = (vel: number) => Math.max(0.05, Math.min(1, vel * (0.95 + random() * 0.1)));
  const add = (inst: Instrument, step: number, len: number, midi = 0, vel = 0.8, extra: { from?: number; to?: number; late?: number } = {}) => {
    const { late = 0, ...slide } = extra;
    notes.push({ t: sec(step) + late, dur: sec(len), inst, midi, vel: human(vel), ...slide });
  };

  /** One bar of drums: X strong, x normal, o soft, - ghost. Kicks and snares become cues. */
  const LEVEL: Record<string, number> = { X: 1, x: 0.78, o: 0.5, "-": 0.28 };
  const drums = (inst: Instrument, bar: number, pattern: string, gain = 1) => {
    [...pattern].forEach((c, i) => {
      if (!(c in LEVEL)) return;
      const step = bar * STEPS + i;
      add(inst, step, 1, 0, LEVEL[c] * gain);
      if (c === "-") return;
      if (inst === "kick") { cue(step, "kick", i === 0 ? 1 : i % 8 === 0 ? 0.85 : i % 4 === 0 ? 0.75 : 0.5); if (pump) ducks.push(sec(step)); }
      if (inst === "snare" || inst === "clap" || inst === "snap" || inst === "rim") cue(step, "snare", i % 8 === 4 ? (inst === "rim" || inst === "snap" ? 0.65 : 0.8) : 0.45);
    });
  };

  /** Evenly spaced hits that grow: `per` hits per step. */
  const roll = (inst: Instrument, step: number, len: number, per: number, from: number, to: number) => {
    const count = Math.round(len * per);
    for (let i = 0; i < count; i += 1) {
      add(inst, step + i / per, 1 / per, 0, from + ((to - from) * i) / Math.max(1, count - 1));
      if (inst === "snare" || inst === "clap") cue(step + i / per, "snare", (step + i / per) % 4 === 0 ? 0.55 : 0.3);
    }
  };

  const fill = (bar: number, hits: [number, number, number][]) => hits.forEach(([i, pitch, vel]) => {
    add(pitch ? "tom" : "snare", bar * STEPS + i, 1, pitch, vel);
    cue(bar * STEPS + i, "snare", i % 4 === 0 ? 0.6 : 0.4);
  });

  const setChords = (parts: [number, string][]) => { chords = parts.flatMap(([bar, text]) => readChords(text, bar * STEPS, keyAt)); };
  const chordAt = (step: number) => chords.find((c) => step >= c.from && step < c.to) ?? chords[chords.length - 1];
  const chordsIn = (bar: number, bars: number) => chords.filter((c) => c.from >= bar * STEPS && c.from < (bar + bars) * STEPS);

  const line = (text: string, bar: number) => fitLine(text, bar * STEPS, chords);

  /** A melody: joined notes slide into each other, the way a voice does. The lead is what the player taps. */
  const sing = (melody: LineNote[], section: SectionId, { inst = "lead", vel = 0.8, up = 0, gate = 0.94, talk = 0 }: LeadOptions = {}) => {
    melody.forEach((n, i) => {
      const prev = melody[i - 1], next = melody[i + 1];
      const joined = prev && prev.step + prev.len === n.step;
      const leap = prev ? Math.abs(prev.midi - n.midi) : 99;
      const onBeat = n.step % 4 === 0;
      const ends = !next || next.step > n.step + n.len;
      const loud = vel * (onBeat ? 1.06 : n.step % 2 === 0 ? 0.97 : 0.9) * (ends && n.len < 4 ? 0.92 : 1);
      add(inst, n.step, n.len * (ends ? Math.max(gate, 0.92) : gate), n.midi + up, loud, {
        ...(joined && leap > 0 && leap <= 5 ? { from: prev.midi + up } : {}),
        ...(talk && ends ? { to: n.midi + up - talk } : {}),
      });
      if (inst !== "lead" && inst !== "chop" && inst !== "rap") return;
      let strength = onBeat ? 0.82 : n.step % 2 === 0 ? 0.6 : 0.4;
      if (!joined) strength += 0.08;
      if (n.len >= 4) strength += 0.08;
      if (section === "killing") strength += 0.1;
      if (inst === "chop") strength *= 0.7;
      cue(n.step, "melody", strength, { dur: sec(n.len), pitch: n.midi + up });
    });
  };

  /** Rests of a beat or more inside a melody: the room where something else can answer. */
  const gaps = (melody: LineNote[], bar: number, bars: number) => {
    const out: { step: number; len: number }[] = [];
    let at = bar * STEPS;
    for (const n of [...melody, { step: (bar + bars) * STEPS, len: 0, midi: 0 }]) {
      if (n.step - at >= 4) out.push({ step: at, len: n.step - at });
      at = Math.max(at, n.step + n.len);
    }
    return out;
  };

  const hitAll = (step: number, strength: number) => cue(step, "accent", strength);

  const finish = (): StageSong => {
    let bar = 0;
    const sections: SongSection[] = form.map(([id, bars]) => {
      const s = { id, start: sec(bar * STEPS), end: sec((bar + bars) * STEPS) };
      bar += bars;
      return s;
    });
    const keys = [{ start: 0, tonic, mode }];
    if (lift) keys.push({ start: sec(lift.bar * STEPS), tonic: tonic + lift.by, mode });
    return {
      style, seed, bpm, beat, duration: sec(bar * STEPS), sections,
      cues: cues.sort((a, b) => a.t - b.t || b.strength - a.strength),
      score: {
        notes: notes.sort((a, b) => a.t - b.t), ducks: ducks.sort((a, b) => a - b), sweeps, keys,
        chords: chords.map((c) => ({ start: sec(c.from), end: sec(c.to), pcs: c.pcs })),
      },
    };
  };

  return { sec, random, add, drums, roll, fill, cue, setChords, chordAt, chordsIn, line, sing, gaps, hitAll, sweep: (step: number, hz: number) => sweeps.push({ t: sec(step), hz }), chords: () => chords, finish };
}
export type Sheet = ReturnType<typeof newSheet>;

/** Seed 1 is the hand-picked version of each song (always the first option); other seeds draw. */
export function chooser(style: SongStyle, seed: number) {
  const random = seededRandom(seed * 977 + { ballad: 11, dance: 23, hiphop: 37 }[style]);
  return <T,>(options: readonly T[]): T => { const r = random(); return seed === 1 ? options[0] : options[Math.floor(r * options.length)]; };
}

/** Sustained chords with smooth voice leading, one voicing per chord. */
export function sustain(s: Sheet, inst: Instrument, bar: number, bars: number, low: number, high: number, vel: number, gate = 1.02) {
  let before: number[] | null = null;
  for (const c of s.chordsIn(bar, bars)) {
    const notes = voiceChord(c.pcs, low, high, before);
    before = notes;
    for (const m of notes) s.add(inst, c.from, (c.to - c.from) * gate, m, vel);
  }
}

/** A bass bar written as 16 characters: 0 root, 8 octave, 5 fifth, "-" holds, "." rests. */
export function bassBar(s: Sheet, inst: Instrument, bar: number, pattern: string, low: number, vel: number) {
  for (let i = 0; i < STEPS; i += 1) {
    const c = pattern[i];
    if (!"058".includes(c)) continue;
    let len = 1;
    while (i + len < STEPS && pattern[i + len] === "-") len += 1;
    const chord = s.chordAt(bar * STEPS + i);
    const root = noteFrom(chord.bass, low);
    const fifth = chord.pcs[2] !== chord.bass ? noteFrom(chord.pcs[2], root) : root + 12;
    s.add(inst, bar * STEPS + i, len * 0.94, c === "0" ? root : c === "8" ? root + 12 : fifth, vel * (c === "0" ? 1 : 0.88));
  }
}

/** Where a song ends: the tonic closest to the last sung note (or the third, when it is right there). */
export const landing = (tonic: number, melody: LineNote[]) => {
  const last = melody[melody.length - 1].midi;
  return [tonic, tonic + 12, tonic + 4].map((midi, i) => ({ midi, far: Math.abs(midi - last) + (i === 2 ? 2 : 0) })).sort((a, b) => a.far - b.far)[0].midi;
};

/** Some bars of a line: the short last chorus. */
export const barsOf = (text: string, bars: number[]) => { const all = text.split("|"); return bars.map((b) => all[b].trim()).join(" | "); };

/** Re-fits notes that were moved to another bar (the intro quotes the chorus over its own chords). */
export const fitted = (s: Sheet, melody: LineNote[]): LineNote[] => melody.map((n) => {
  const pcs = s.chordAt(n.step).pcs;
  return n.step % 8 === 0 && !pcs.includes(mod12(n.midi)) ? { ...n, midi: pcs.map((pc) => noteFrom(pc, n.midi - 6)).sort((a, b) => Math.abs(a - n.midi) - Math.abs(b - n.midi))[0] } : n;
});
