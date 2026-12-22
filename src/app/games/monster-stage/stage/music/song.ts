/**
 * The songs of "O Palco", written as data. Original compositions: the melodies below were written
 * for this game, line by line, in scale degrees (see `readLine` in theory.ts). The seed picks the
 * key, the chords, the lines and the drum fills from lists where everything fits with everything,
 * so an agency can have its own song and it still sounds composed.
 *
 * Pure and deterministic: same style + seed = same song. `player.ts` and the render script read the
 * extra `score`; the rest of the game only sees `SongData`.
 */

import type { SectionId, SongCue, SongData, SongSection, SongStyle } from "../contract.ts";
import {
  fitLine, harmonyBelow, leadInto, mod12, noteFrom, readChords, readLine, seededRandom, voiceChord,
  type Chord, type Key, type LineNote, type Mode,
} from "./theory.ts";

export type Instrument =
  | "kick" | "snare" | "clap" | "snap" | "rim" | "hat" | "openhat" | "shaker" | "tom" | "crash" | "swell" | "impact" | "hey"
  | "bass" | "sub" | "epiano" | "pluck" | "bell" | "pad" | "strings" | "choir" | "saws" | "brass" | "riser"
  | "lead" | "harmony" | "chop";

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
export type StageSong = SongData & { score: StageScore };

const STEPS = 16;
export const STAGE_BPM: Record<SongStyle, number> = { ballad: 86, dance: 124, hiphop: 98 };
const FORM: Record<SongStyle, [SectionId, number][]> = {
  ballad: [["intro", 1], ["verse", 4], ["chorus", 4], ["killing", 2], ["chorus", 2], ["outro", 1]],
  dance: [["intro", 2], ["verse", 4], ["pre", 2], ["chorus", 4], ["killing", 2], ["chorus", 4], ["outro", 1]],
  hiphop: [["intro", 1], ["verse", 4], ["pre", 2], ["chorus", 4], ["killing", 2], ["chorus", 2], ["outro", 1]],
};

/* ------------------------------------------------------------------ the sheet everybody writes on */

/** `talk`: the voice drops at the end of each phrase, half sung and half spoken. */
type LeadOptions = { inst?: Instrument; vel?: number; up?: number; gate?: number; talk?: number };

function newSheet(style: SongStyle, seed: number, tonic: number, mode: Mode, lift: { bar: number; by: number } | null) {
  const beat = 60 / STAGE_BPM[style];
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
      if (inst === "kick") { cue(step, "kick", i === 0 ? 1 : i % 8 === 0 ? 0.85 : i % 4 === 0 ? 0.75 : 0.5); if (style === "dance") ducks.push(sec(step)); }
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
      if (inst !== "lead" && inst !== "chop") return;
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
    const sections: SongSection[] = FORM[style].map(([id, bars]) => {
      const s = { id, start: sec(bar * STEPS), end: sec((bar + bars) * STEPS) };
      bar += bars;
      return s;
    });
    const keys = [{ start: 0, tonic, mode }];
    if (lift) keys.push({ start: sec(lift.bar * STEPS), tonic: tonic + lift.by, mode });
    return {
      style, seed, bpm: STAGE_BPM[style], beat, duration: sec(bar * STEPS), sections,
      cues: cues.sort((a, b) => a.t - b.t || b.strength - a.strength),
      score: {
        notes: notes.sort((a, b) => a.t - b.t), ducks: ducks.sort((a, b) => a - b), sweeps, keys,
        chords: chords.map((c) => ({ start: sec(c.from), end: sec(c.to), pcs: c.pcs })),
      },
    };
  };

  return { sec, random, add, drums, roll, fill, cue, setChords, chordAt, chordsIn, line, sing, gaps, hitAll, sweep: (step: number, hz: number) => sweeps.push({ t: sec(step), hz }), chords: () => chords, finish };
}
type Sheet = ReturnType<typeof newSheet>;

/** Seed 1 is the hand-picked version of each song (always the first option); other seeds draw. */
function chooser(style: SongStyle, seed: number) {
  const random = seededRandom(seed * 977 + { ballad: 11, dance: 23, hiphop: 37 }[style]);
  return <T,>(options: readonly T[]): T => { const r = random(); return seed === 1 ? options[0] : options[Math.floor(r * options.length)]; };
}
type Choose = ReturnType<typeof chooser>;

/** Sustained chords with smooth voice leading, one voicing per chord. */
function sustain(s: Sheet, inst: Instrument, bar: number, bars: number, low: number, high: number, vel: number, gate = 1.02) {
  let before: number[] | null = null;
  for (const c of s.chordsIn(bar, bars)) {
    const notes = voiceChord(c.pcs, low, high, before);
    before = notes;
    for (const m of notes) s.add(inst, c.from, (c.to - c.from) * gate, m, vel);
  }
}

/** A bass bar written as 16 characters: 0 root, 8 octave, 5 fifth, "-" holds, "." rests. */
function bassBar(s: Sheet, inst: Instrument, bar: number, pattern: string, low: number, vel: number) {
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

/* ------------------------------------------------------------------ ballad */

const BALLAD_HARMONY = [
  { verse: "Iadd9 . | V/7 . | vi7 . | IVmaj7 Vsus", chorus: "IVmaj7 V | iii7 vi7 | ii7 V | I I/3", killing: "IVmaj7 iv6", last: "IVmaj7 V | ii7 V" },
  { verse: "Iadd9 . | iii7 . | IVmaj7 . | Vsus V", chorus: "I . | V/7 . | vi7 . | IVmaj7 V", killing: "IVmaj7 iv6", last: "I V/7 | IVmaj7 V" },
  { verse: "Iadd9 . | vi7 . | ii7 . | Vsus V", chorus: "vi7 IVmaj7 | I V/7 | vi7 IVmaj7 | I V", killing: "ii7 iv6", last: "vi7 IVmaj7 | ii7 V" },
  { verse: "Iadd9 . | I/3 . | IVmaj7 . | ii7 V", chorus: "IVmaj7 . | I/3 . | ii7 . | Vsus V", killing: "IVmaj7 iv6", last: "IVmaj7 I/3 | ii7 V" },
] as const;
const BALLAD_VERSE = [
  "r:2 3:2 3:2 2:2 1:4 5,:4 | r:2 2:2 2:2 1:2 7,:4 r:4 | r:2 1:2 1:2 7,:2 6,:4 1:4 | 1:6 r:2 6,:2 7,:2 1:2 2:2",
  "5,:4 1:4 2:2 3:6 | 2:4 7,:4 5,:6 r:2 | 6,:4 1:4 2:2 1:6 | 1:4 7,:2 6,:2 5,:2 6,:2 7,:2 1:2",
  "3:6 2:2 1:4 2:4 | 3:6 2:2 7,:4 r:4 | 1:6 7,:2 6,:4 1:4 | 2:6 r:2 5,:2 6,:2 1:2 2:2",
  "r:4 5,:2 1:2 1:2 2:2 3:4 | 3:2 2:6 r:8 | r:4 6,:2 1:2 1:2 2:2 3:4 | 2:6 r:2 5,:2 1:2 2:2 3:2",
];
const BALLAD_CHORUS = [
  "6:6 5:2 5:4 3:2 2:2 | 3:6 5:2 6:4 5:2 3:2 | 1':6 6:2 5:4 6:2 7:2 | 1':10 r:6",
  "1:6 2:2 2:4 7,:2 5,:2 | 7,:6 1:2 1:4 1:2 3:2 | 4:6 3:2 2:4 1:2 2:2 | 3:6 2:2 1:8",
  "5:6 3:2 3:4 2:2 1:2 | 2:6 1:2 1:4 r:2 1:2 | 6:6 5:2 5:4 4:2 3:2 | 3:6 2:2 1:8",
  "1:2 2:2 3:6 2:2 3:2 5:2 | 5:6 3:2 2:6 r:2 | 1:2 2:2 3:6 5:2 4:2 3:2 | 2:6 1:2 1:8",
  "3:8 2:2 1:2 7,:2 1:2 | 2:8 r:2 5,:2 1:2 2:2 | 3:6 4:2 5:4 3:2 1:2 | 2:6 1:2 1:8",
];
/** The second bar is already in the new key (a whole step up). */
const BALLAD_KILLING = [
  "6:6 5:2 1':6 r:2 | 1':6 7:2 2':6 r:2",
  "3:2 6:2 1':8 2':2 1':2 | 5:2 1':6 2':6 r:2",
  "3:2 5:2 6:4 1':8 | 1':8 7:2 5:4 r:2",
];

/** Where a song ends: the tonic closest to the last sung note (or the third, when it is right there). */
const landing = (tonic: number, melody: LineNote[]) => {
  const last = melody[melody.length - 1].midi;
  return [tonic, tonic + 12, tonic + 4].map((midi, i) => ({ midi, far: Math.abs(midi - last) + (i === 2 ? 2 : 0) })).sort((a, b) => a.far - b.far)[0].midi;
};

/** Some bars of a line: the short last chorus. */
const barsOf = (text: string, bars: number[]) => { const all = text.split("|"); return bars.map((b) => all[b].trim()).join(" | "); };

function ballad(seed: number): StageSong {
  const pick = chooser("ballad", seed);
  const harmony = pick(BALLAD_HARMONY), verse = pick(BALLAD_VERSE), chorus = pick(BALLAD_CHORUS), killing = pick(BALLAD_KILLING);
  const tonic = pick([65, 63, 66, 67, 68]);
  const flow = pick([0, 1, 2]), drumIdea = pick([0, 1]);
  const s = newSheet("ballad", seed, tonic, "major", { bar: 10, by: 2 });
  s.setChords([[0, "Iadd9 ."], [1, harmony.verse], [5, harmony.chorus], [9, `${harmony.killing} | Vsus V`], [11, harmony.last], [13, "Iadd9 ."]]);

  // Electric piano: broken chords that never stop, the heart of the song.
  const FLOWS = [
    [[0, 0], [2, 2], [4, 3], [6, 2], [8, 1], [10, 2], [12, 3], [14, 2]],
    [[0, 0], [3, 1], [6, 2], [8, 3], [10, 2], [12, 1], [14, 2]],
    [[0, 0], [2, 1], [4, 2], [6, 3], [8, 2], [10, 3], [12, 2], [14, 1]],
  ];
  let hands: number[] | null = null;
  const broken = (bar: number, vel: number, pattern = FLOWS[flow]) => {
    for (const [i, n] of pattern) {
      const step = bar * STEPS + i;
      const chord = s.chordAt(step);
      const fresh = step === chord.from;
      if (fresh || !hands) hands = voiceChord(chord.pcs.slice(0, 4), 55, 72, hands);
      if (fresh) s.add("epiano", step, Math.min(8, chord.to - step), noteFrom(chord.bass, 41), vel);
      const ladder = [...hands, hands[0] + 12];
      s.add("epiano", step, 4, ladder[Math.min(n, ladder.length - 1)], vel * (i % 8 === 0 ? 0.95 : 0.72), { late: fresh ? 0.012 : 0 });
    }
  };
  const block = (bar: number, vel: number) => {
    for (const [i, len, v] of [[0, 6, 1], [6, 2, 0.62], [8, 6, 0.9], [14, 2, 0.6]]) {
      const step = bar * STEPS + i;
      const chord = s.chordAt(step);
      hands = voiceChord(chord.pcs, 57, 74, hands);
      if (i % 8 === 0) s.add("epiano", step, len, noteFrom(chord.bass, 41), vel * v);
      hands.forEach((m, k) => s.add("epiano", step, len, m, vel * v * 0.8, { late: 0.006 + k * 0.007 }));
    }
    for (const i of [4, 12]) s.add("epiano", bar * STEPS + i, 2, (hands ?? [60])[0] + 12, vel * 0.55);
  };

  // Intro: the piano alone, a pad breathing in, two notes that announce the chorus melody.
  broken(0, 0.62);
  sustain(s, "pad", 0, 1, 53, 72, 0.5);
  const tease = s.line(chorus, 5).slice(0, 3).map((n) => ({ ...n, step: n.step - 5 * STEPS }));
  tease.filter((n) => n.step < 16).forEach((n) => { s.add("bell", n.step, n.len, n.midi + 12, 0.5); s.cue(n.step, "melody", n.step % 4 === 0 ? 0.7 : 0.5, { dur: s.sec(n.len), pitch: n.midi + 12 }); });

  // Verse: voice and piano first, then a heartbeat.
  const verseLine = s.line(verse, 1);
  s.sing(verseLine, "verse", { vel: 0.76, gate: 0.97 });
  for (let b = 1; b <= 4; b += 1) broken(b, 0.64);
  sustain(s, "pad", 1, 4, 53, 72, 0.52);
  for (let b = 1; b <= 4; b += 1) bassBar(s, "bass", b, b < 3 ? "0-------0-------" : "0-----0-0-----5-", 33, b < 3 ? 0.6 : 0.72);
  for (let b = 3; b <= 4; b += 1) {
    s.drums("kick", b, "x.........x.....", 0.75);
    s.drums("rim", b, "....x.......x...", 0.7);
    s.drums("shaker", b, "o.-.o.-.o.-.o.-.");
  }
  s.sweep(0, 2600); s.sweep(4 * STEPS, 4200); s.sweep(5 * STEPS, 16000);
  s.add("swell", 4 * STEPS + 8, 8, 0, 0.55);
  s.fill(4, drumIdea ? [[12, 50, 0.45], [14, 45, 0.6]] : [[13, 0, 0.35], [14, 0, 0.45], [15, 0, 0.6]]);

  // Chorus: the strings open, the drums come in.
  const lastLine = s.line(barsOf(chorus, [0, 2]), 11);
  const killingLine = leadInto(s.line(killing, 9), lastLine, s.chords());
  const chorusLine = leadInto(s.line(chorus, 5), killingLine, s.chords());
  s.sing(chorusLine, "chorus", { vel: 0.9, gate: 0.98 });
  const full = (bar: number, bars: number, big: boolean) => {
    sustain(s, "strings", bar, bars, 64, 83, big ? 0.72 : 0.62);
    sustain(s, "pad", bar, bars, 53, 71, 0.6);
    if (big) sustain(s, "choir", bar, bars, 65, 82, 0.6);
    for (let b = bar; b < bar + bars; b += 1) {
      block(b, 0.72);
      bassBar(s, "bass", b, (b - bar) % 2 ? "0-----0-0---5-8-" : "0-----0-0-----5-", 33, 0.85);
      s.drums("kick", b, drumIdea ? "X.....x...x....." : "X.......x.x.....", 0.92);
      s.drums("snare", b, "....X.......X..-", 0.85);
      s.drums("hat", b, "x.o.x.o.x.o.x.oo", 0.7);
    }
    s.add("crash", bar * STEPS, 8, 0, big ? 0.8 : 0.65);
    s.hitAll(bar * STEPS, 0.9);
  };
  full(5, 4, false);
  // Violins answer whenever the voice breathes.
  const answer = (melody: LineNote[], bar: number, bars: number) => {
    for (const g of s.gaps(melody, bar, bars)) {
      const chord = s.chordAt(g.step);
      const top = noteFrom(chord.pcs[2], 74), high = noteFrom(chord.pcs[0], top + 1);
      s.add("bell", g.step + 0, 2, top, 0.42); s.add("bell", g.step + 2, 3, high, 0.46);
    }
  };
  answer(chorusLine.filter((n) => n.step + n.len < 9 * STEPS - 6).concat({ step: 8 * STEPS + 8, len: 4, midi: 0 }), 5, 4);
  s.fill(8, [[12, 55, 0.5], [13, 50, 0.5], [14, 50, 0.55], [15, 45, 0.65]]);

  // Killing part: everything stops, one voice over the piano. It climbs into the new key.
  s.sing(killingLine, "killing", { vel: 0.88, gate: 0.98 });
  broken(9, 0.6); broken(10, 0.7);
  sustain(s, "pad", 9, 2, 53, 72, 0.6);
  sustain(s, "strings", 10, 1, 64, 81, 0.5);
  s.add("bass", 9 * STEPS, 8, noteFrom(s.chordAt(9 * STEPS).bass, 33), 0.7); s.add("bass", 9 * STEPS + 8, 8, noteFrom(s.chordAt(9 * STEPS + 8).bass, 33), 0.7);
  s.add("bass", 10 * STEPS, 14, noteFrom(s.chordAt(10 * STEPS).bass, 33), 0.75);
  s.add("impact", 9 * STEPS, 8, 0, 0.35);
  s.hitAll(9 * STEPS, 0.8);
  s.add("swell", 10 * STEPS + 6, 10, 0, 0.85);
  s.roll("snare", 10 * STEPS + 12, 4, 1, 0.3, 0.75);

  // Last chorus, a whole step higher, with everybody.
  s.sing(lastLine, "chorus", { vel: 1, gate: 0.98 });
  s.sing(harmonyBelow(lastLine, s.chords()), "chorus", { inst: "harmony", vel: 0.62, gate: 0.98 });
  full(11, 2, true);
  s.fill(12, [[12, 55, 0.6], [13, 0, 0.6], [14, 50, 0.7], [15, 0, 0.8]]);

  // Outro: the last hit, and the hands leave the keys slowly.
  const end = 13 * STEPS, home = s.chordAt(end).key.tonic;
  s.drums("kick", 13, "X...............", 0.95);
  s.add("crash", end, 16, 0, 0.8); s.add("impact", end, 8, 0, 0.5);
  s.hitAll(end, 1);
  s.sing([{ step: end, len: 10, midi: landing(home, lastLine) }], "outro", { vel: 0.92 });
  sustain(s, "strings", 13, 1, 64, 83, 0.6, 0.72); sustain(s, "choir", 13, 1, 65, 82, 0.5, 0.7); sustain(s, "pad", 13, 1, 53, 72, 0.55, 0.8);
  s.add("bass", end, 11, noteFrom(mod12(home), 33), 0.85);
  s.add("epiano", end, 12, noteFrom(mod12(home), 41), 0.8);
  [0, 4, 7, 14, 16, 19].forEach((n, i) => s.add("epiano", end + i * 0.25, 12, home - 12 + n, 0.6));
  [12, 14, 16, 19, 24].forEach((n, i) => s.add("bell", end + 4 + i * 2, 4, home + n, 0.42 - i * 0.05));
  return s.finish();
}

/* ------------------------------------------------------------------ dance */

const DANCE_HARMONY = [
  { loop: "IVmaj7 . | V . | vi7 . | I/3 .", pre: "ii7 iii7 | IV V", killing: "IVmaj7 iv6 | Vsus V" },
  { loop: "vi7 . | IVmaj7 . | I . | V .", pre: "ii7 . | IV V", killing: "IVmaj7 . | Vsus V" },
  { loop: "IVmaj7 . | III7 . | vi7 . | I .", pre: "ii7 iii7 | IV V", killing: "IVmaj7 iv6 | Vsus V" },
  { loop: "IVmaj7 V | iii7 vi7 | ii7 V | I .", pre: "vi7 I/3 | IV V", killing: "vi7 IVmaj7 | Vsus V" },
  { loop: "I . | V/7 . | vi7 . | IVmaj7 .", pre: "ii7 iii7 | IV V", killing: "vi7 IVmaj7 | Vsus V" },
] as const;
const DANCE_VERSE = [
  "1:2 1:2 1:2 2:2 r:2 1:2 6,:2 5,:2 | r:2 5,:2 1:2 2:4 r:6 | 1:2 1:2 1:2 2:2 r:2 3:2 2:2 1:2 | 2:6 r:4 1:2 2:2 3:2",
  "r:4 3:2 3:2 2:2 1:2 2:2 1:2 | 6,:6 r:10 | r:4 3:2 3:2 2:2 1:2 2:2 3:2 | 5:4 3:4 2:4 r:4",
  "5,:3 5,:3 6,:2 1:4 r:4 | 1:3 1:3 6,:2 5,:4 r:4 | 5,:3 5,:3 6,:2 1:3 1:3 2:2 | 3:4 2:4 1:4 2:4",
  "3:2 3:1 3:1 2:2 3:2 r:2 1:2 2:2 3:2 | 2:2 2:1 2:1 1:2 2:2 r:8 | 3:2 3:1 3:1 2:2 3:2 r:2 1:2 2:2 3:2 | 5:4 2:4 r:4 2:2 3:2",
];
const DANCE_PRE = [
  "2:4 1:2 2:2 3:4 2:2 3:2 | 4:4 3:2 4:2 5:4 r:2 5,:2",
  "4:2 4:2 3:2 4:2 5:2 5:2 4:2 5:2 | 6:4 5:2 6:2 7:4 r:4",
  "6,:3 1:3 2:2 3:3 2:3 3:2 | 4:3 4:3 3:2 5:6 r:2",
];
const DANCE_HOOK = [
  "3:3 3:3 2:2 1:3 2:3 3:2 | 2:3 2:3 1:2 7,:2 r:2 5,:2 6,:2 | 3:3 3:3 2:2 1:3 2:3 5:2 | 3:4 2:2 1:6 r:4",
  "5:4 3:2 5:4 6:2 5:4 | 2:4 1:2 2:4 3:2 2:2 r:2 | 5:4 3:2 5:4 6:2 1':4 | 5:6 3:2 2:2 1:2 r:4",
  "1:2 1:1 r:1 1:2 3:2 r:2 3:2 2:2 1:2 | 2:4 r:2 5,:2 5,:2 r:6 | 1:2 1:1 r:1 1:2 3:2 r:2 5:2 3:2 2:2 | 3:4 2:2 1:4 r:6",
  "6:3 5:3 3:2 5:6 r:2 | 3:3 2:3 1:2 2:4 r:4 | 6:3 5:3 3:2 5:3 6:3 1':2 | 5:6 3:2 5:4 r:4",
  "5:2 5:2 3:1 5:3 3:2 2:2 1:2 2:2 | 3:6 r:2 1:2 2:2 r:4 | 5:2 5:2 3:1 5:3 3:2 5:2 6:2 5:2 | 3:4 2:4 1:4 r:4",
];
const DANCE_LAST_BAR = ["5:3 5:3 4:2 2:3 2:3 7,:2", "4:3 3:3 2:2 5:4 2:2 7,:2"];
const DANCE_KILLING = [
  "5:2 6:2 1':8 7:2 1':2 | 2':6 1':2 7:4 r:4",
  "1':6 7:2 1':6 2':2 | 2':8 5:2 7:2 r:4",
  "3:3 5:3 1':10 | 7:3 1':3 2':6 r:4",
];

function dance(seed: number): StageSong {
  const pick = chooser("dance", seed);
  const harmony = pick(DANCE_HARMONY), verse = pick(DANCE_VERSE), pre = pick(DANCE_PRE), hook = pick(DANCE_HOOK), killing = pick(DANCE_KILLING), lastBar = pick(DANCE_LAST_BAR);
  const tonic = pick([70, 65, 66, 67, 68, 69]);
  const verseBass = pick(["0--0--8.--0-5-8.", "0-..0-8...0.5.8.", "0--.8-0.0--.8-5."]);
  const chorusBass = pick(["0-8.0-8.0-8.0-85", "0.800-8.0.800-58", "0-800-800-800-85"]);
  const stabs = pick(["x..x..x...x.x...", "x..x..x..x..x.x.", "..x..x..x..x..x."]);
  const drumIdea = pick([0, 1]);
  const s = newSheet("dance", seed, tonic, "major", null);
  const loopStart = harmony.loop.split("|").slice(0, 2).join("|");
  const loopEnd = `${harmony.loop.split("|").slice(0, 3).join("|")} | Vsus V`;
  s.setChords([[0, loopStart], [2, harmony.loop], [6, harmony.pre], [8, harmony.loop], [12, harmony.killing], [14, loopEnd], [18, "Iadd9 ."]]);

  let hands: number[] | null = null;
  const chordHits = (inst: Instrument, bar: number, pattern: string, low: number, high: number, vel: number, len = 1.6) => {
    [...pattern].forEach((c, i) => {
      if (c === ".") return;
      const step = bar * STEPS + i;
      hands = voiceChord(s.chordAt(step).pcs, low, high, hands);
      for (const m of hands) s.add(inst, step, len, m, vel * (c === "x" ? 1 : 0.6));
    });
  };
  const arpeggio = (bar: number, bars: number, low: number, vel: number, order: number[]) => {
    for (let i = 0; i < bars * STEPS; i += 1) {
      const step = bar * STEPS + i;
      const pcs = s.chordAt(step).pcs;
      const n = order[i % order.length];
      s.add("pluck", step, 1, noteFrom(pcs[n % 3], low) + 12 * Math.floor(n / 3), vel * (i % 4 === 0 ? 1 : i % 2 === 0 ? 0.8 : 0.62));
    }
  };

  const finalLine = s.line(`${barsOf(hook, [0, 1, 2])} | ${lastBar}`, 14);
  const killingLine = leadInto(s.line(killing, 12), finalLine, s.chords());
  const hookLine = leadInto(s.line(hook, 8), killingLine, s.chords());
  // Intro: the hook arrives first as a chopped voice behind a closed door; the filter opens it.
  const tease = hookLine.filter((n) => n.step < 10 * STEPS).map((n) => ({ ...n, step: n.step - 8 * STEPS }));
  s.sing(fitted(s, tease), "intro", { inst: "chop", vel: 0.8, gate: 0.8 });
  for (let b = 0; b < 2; b += 1) {
    s.drums("kick", b, "X...X...X...X...", 0.8);
    chordHits("pluck", b, stabs, 60, 77, 0.62);
    s.drums("hat", b, b ? "..x...x...x...x." : "..o...o...o...o.", 0.8);
  }
  sustain(s, "pad", 0, 2, 55, 74, 0.5);
  s.sweep(0, 700); s.sweep(2 * STEPS - 2, 7000); s.sweep(2 * STEPS, 3400);
  s.add("swell", STEPS + 8, 8, 0, 0.6);
  s.fill(1, [[12, 0, 0.45], [14, 0, 0.6], [15, 0, 0.7]]);

  // Verse: bass and voice, dry and close.
  s.sing(s.line(verse, 2), "verse", { vel: 0.76, gate: 0.86 });
  for (let b = 2; b < 6; b += 1) {
    s.drums("kick", b, b === 5 ? "X...X...X......." : "X...X...X...X...", 0.9);
    s.drums(b < 4 ? "snap" : "clap", b, "....x.......x...", 0.8);
    s.drums("hat", b, "..x...x...x...x.", 0.75);
    if (b >= 4) s.drums("shaker", b, "o-o-o-o-o-o-o-o-", 0.8);
    bassBar(s, "bass", b, verseBass, 34, 0.86);
    chordHits("pluck", b, "..x..o....x..o..", 60, 77, 0.5);
  }
  sustain(s, "pad", 4, 2, 55, 74, 0.42);
  s.sweep(4 * STEPS, 4200); s.sweep(6 * STEPS, 6000);
  s.fill(5, drumIdea ? [[12, 57, 0.6], [13, 57, 0.5], [14, 52, 0.7]] : [[12, 0, 0.5], [13, 0, 0.45], [14, 0, 0.7]]);

  // Pre-chorus: the floor disappears and everything climbs.
  s.sing(leadInto(s.line(pre, 6), hookLine, s.chords()), "pre", { vel: 0.84, gate: 0.92 });
  sustain(s, "pad", 6, 2, 57, 76, 0.72); sustain(s, "saws", 6, 2, 60, 79, 0.42, 0.98);
  for (const c of s.chordsIn(6, 2)) s.add("bass", c.from, (c.to - c.from) * 0.95 - (c.to === 8 * STEPS ? 3 : 0), noteFrom(c.bass, 34), 0.7);
  s.drums("kick", 6, "X.......X.......", 0.75);
  s.roll("clap", 6 * STEPS + 4, 12, 0.25, 0.5, 0.62);
  s.roll("snare", 7 * STEPS, 8, 0.5, 0.42, 0.6);
  s.roll("snare", 7 * STEPS + 8, 5, 1, 0.55, 0.9);
  s.add("riser", 6 * STEPS, 29, 0, 0.8);
  s.add("swell", 7 * STEPS + 6, 10, 0, 0.8);
  s.sweep(7 * STEPS + 12, 15000); s.sweep(8 * STEPS, 17000);

  // Chorus: four on the floor, wide pads breathing with the kick, and the hook.
  const party = (bar: number, big: boolean) => {
    for (let b = bar; b < bar + 4; b += 1) {
      const last = b === bar + 3;
      s.drums("kick", b, last ? "X...X...X...X.x." : "X...X...X...X...");
      s.drums("clap", b, "....X.......X...");
      s.drums("snare", b, "....o.......o...");
      s.drums("openhat", b, "..x...x...x...x.", 0.85);
      s.drums("hat", b, big ? "x-oox-oox-oox-oo" : "o-.-o-.-o-.-o-.-", 0.7);
      bassBar(s, "bass", b, chorusBass, 34, 0.92);
      chordHits("pluck", b, stabs, 62, 79, 0.6);
    }
    sustain(s, "saws", bar, 4, 60, 79, big ? 0.72 : 0.64, 0.98);
    sustain(s, "pad", bar, 4, 53, 70, 0.5);
    s.add("crash", bar * STEPS, 8, 0, 0.85); s.add("impact", bar * STEPS, 8, 0, 0.55);
    s.hitAll(bar * STEPS, 0.95);
  };
  s.sing(hookLine, "chorus", { vel: 0.94, gate: 0.84 });
  s.sing(hookLine, "chorus", { inst: "pluck", vel: 0.62, up: 12 });
  party(8, false);
  arpeggio(10, 2, 72, 0.32, [0, 1, 2, 3, 4, 3, 2, 1]);
  // The chopped voice answers in the empty beats of the hook.
  const reply = (melody: LineNote[], bar: number, bars: number) => {
    for (const g of s.gaps(melody, bar, bars)) {
      const pcs = s.chordAt(g.step).pcs;
      const a = noteFrom(pcs[2], 72), b = noteFrom(pcs[1], 72);
      s.add("chop", g.step + 1, 1, a, 0.5); s.add("chop", g.step + 2, 2, b, 0.55);
    }
  };
  reply(hookLine, 8, 4);
  s.fill(11, drumIdea ? [[11, 0, 0.5], [13, 57, 0.6], [14, 52, 0.7], [15, 47, 0.8]] : [[10, 0, 0.5], [13, 0, 0.55], [14, 0, 0.7], [15, 0, 0.8]]);

  // Killing part: no drums. One voice, wide pads, a few drops of piano-like plucks.
  s.sing(killingLine, "killing", { vel: 0.78, gate: 0.97 });
  sustain(s, "pad", 12, 2, 55, 74, 0.7); sustain(s, "strings", 12, 2, 64, 83, 0.5);
  s.add("impact", 12 * STEPS, 12, 0, 0.6); s.add("crash", 12 * STEPS, 12, 0, 0.5);
  s.hitAll(12 * STEPS, 0.9);
  for (const c of s.chordsIn(12, 2)) s.add("bass", c.from, (c.to - c.from) * 0.95 - (c.to === 14 * STEPS ? 2 : 0), noteFrom(c.bass, 34), 0.66);
  s.drums("snap", 12, "....x.......x...", 0.9); s.drums("snap", 13, "....x...........", 0.9);
  for (let i = 0; i < 24; i += 2) {
    const step = 12 * STEPS + i, pcs = s.chordAt(step).pcs;
    s.add("pluck", step, 2, noteFrom(pcs[[0, 2, 1, 2][(i / 2) % 4]], 72), 0.4);
  }
  s.sweep(12 * STEPS, 17000); s.sweep(12 * STEPS + 4, 5000); s.sweep(14 * STEPS - 1, 16000); s.sweep(14 * STEPS, 17000);
  s.roll("snare", 13 * STEPS + 8, 6, 1, 0.4, 0.9);
  s.add("riser", 13 * STEPS, 14, 0, 0.7);
  s.add("swell", 13 * STEPS + 6, 10, 0, 0.9);

  // Last chorus: same hook, second voice, arpeggio on top, and a new last bar that lands at home.
  s.sing(finalLine, "chorus", { vel: 1, gate: 0.84 });
  s.sing(finalLine, "chorus", { inst: "pluck", vel: 0.7, up: 12 });
  s.sing(harmonyBelow(finalLine, s.chords()), "chorus", { inst: "harmony", vel: 0.7, gate: 0.88 });
  party(14, true);
  arpeggio(14, 4, 72, 0.42, [0, 1, 2, 3, 4, 3, 2, 1]);
  reply(finalLine, 14, 4);
  s.add("crash", 16 * STEPS, 8, 0, 0.6);
  s.fill(17, [[10, 0, 0.5], [11, 0, 0.5], [13, 57, 0.7], [14, 52, 0.8], [15, 47, 0.9]]);

  // Outro: one last hit, and the echo.
  const end = 18 * STEPS;
  s.drums("kick", 18, "X..............."); s.drums("clap", 18, "X...............", 0.8);
  s.add("crash", end, 16, 0, 1); s.add("impact", end, 12, 0, 0.9);
  s.hitAll(end, 1);
  const home = landing(tonic, finalLine);
  s.sing([{ step: end, len: 6, midi: home }], "outro", { vel: 1 });
  s.sing([{ step: end, len: 6, midi: home - (home - tonic === 4 ? 4 : 5) }], "outro", { inst: "harmony", vel: 0.7 });
  sustain(s, "saws", 18, 1, 60, 79, 0.75, 0.5); sustain(s, "pad", 18, 1, 53, 72, 0.6, 0.7);
  s.add("bass", end, 7, noteFrom(mod12(tonic), 34), 0.95);
  [0, 4, 7, 12, 16, 19].forEach((n, i) => s.add("pluck", end + 6 + i, 2, tonic + 12 + n, 0.5 - i * 0.05));
  return s.finish();
}

/** Re-fits notes that were moved to another bar (the intro quotes the chorus over its own chords). */
const fitted = (s: Sheet, melody: LineNote[]): LineNote[] => melody.map((n) => {
  const pcs = s.chordAt(n.step).pcs;
  return n.step % 8 === 0 && !pcs.includes(mod12(n.midi)) ? { ...n, midi: pcs.map((pc) => noteFrom(pc, n.midi - 6)).sort((a, b) => Math.abs(a - n.midi) - Math.abs(b - n.midi))[0] } : n;
});

/* ------------------------------------------------------------------ hip-hop */

const HIPHOP_HARMONY = [
  { loop: "i . | i . | bVI . | V .", pre: "iv bVI | V .", killing: "bVI . | V .", last: "i . | bVI V" },
  { loop: "i . | bVI . | iv . | V .", pre: "bVI bVII | V .", killing: "bVI iv | V .", last: "i . | iv V" },
  { loop: "i bVII | bVI V | i bVII | bVI V", pre: "iv . | V .", killing: "bVI . | V .", last: "i bVII | bVI V" },
  { loop: "i . | iv . | bVI . | V .", pre: "bVI bVII | V .", killing: "iv bVI | V .", last: "i . | bVI V" },
] as const;
const HIPHOP_VERSE = [
  "r:2 1:2 1:1 1:1 1:2 3:3 1:3 r:2 | r:2 1:2 1:1 1:1 1:2 7,:4 r:4 | r:2 1:2 1:1 1:1 3:2 4:3 3:3 r:2 | 5:2 5:2 4:2 3:2 2:4 r:4",
  "1:1 1:1 1:2 r:2 1:1 1:1 3:2 1:2 r:4 | 1:1 1:1 1:2 r:2 7,:2 5,:2 r:6 | 1:1 1:1 1:2 r:2 1:1 1:1 3:2 4:2 r:4 | 5:3 4:3 3:2 r:4 5,:2 7,:2",
  "1:3 1:3 1:2 3:3 1:3 r:2 | 7,:3 7,:3 1:2 r:8 | 1:3 1:3 1:2 3:3 4:3 r:2 | 5:3 4:3 3:2 2:4 r:4",
];
const HIPHOP_PRE = [
  "1:4 1:2 7,:2 1:4 3:4 | 2:4 2:2 3:2 5:4 r:4",
  "3:3 3:3 2:2 1:3 1:3 3:2 | 2:6 5:6 r:4",
  "1:2 1:2 3:2 3:2 4:2 4:2 3:2 4:2 | 5:4 4:2 3:2 5:4 r:4",
];
const HIPHOP_CHANT = [
  "5:3 5:3 4:2 3:3 3:3 1:2 | 1:4 r:4 1:2 3:2 r:4 | 5:3 5:3 4:2 3:3 4:3 5:2 | 5:4 r:4 2:2 3:2 r:4",
  "1:2 1:2 1:1 1:1 3:2 r:2 1:2 r:4 | 1:2 1:2 1:1 1:1 7,:2 r:2 5,:2 r:4 | 1:2 1:2 1:1 1:1 3:2 r:2 4:2 3:2 1:2 | 2:3 2:3 5,:4 r:6",
  "1:3 3:3 4:2 5:4 r:4 | 4:3 3:3 1:2 r:8 | 1:3 3:3 4:2 5:4 7:4 | 5:6 r:10",
  "5:2 r:1 5:2 r:1 4:2 3:2 1:2 3:2 r:2 | 1:4 7,:2 1:2 r:8 | 5:2 r:1 5:2 r:1 4:2 3:2 4:2 5:2 r:2 | 7:4 5:4 r:8",
];
const HIPHOP_KILLING = [
  "3:4 5:4 1':6 7:2 | 5:8 r:4 5:2 4:2",
  "5:3 1':5 7:2 6:2 5:4 | 2:4 5:8 r:4",
  "1':8 7:2 5:2 6:2 5:2 | 5:6 2:2 5:4 r:4",
];
/** Two-bar figure for the bell, the shadow behind the verse. */
const HIPHOP_BELL = [
  "5:3 6:3 5:2 3:3 2:3 1:2 | 5:3 6:3 5:2 3:4 r:4",
  "1':3 7:3 5:2 r:2 5:2 6:2 5:2 | 3:6 r:2 2:2 3:2 5:2 r:2",
  "1':2 5:2 3:2 5:2 1':2 5:2 3:2 2:2 | 1':2 5:2 3:2 5:2 2':2 1':2 7:2 5:2",
];
/** Kicks that double the 808: verse bars (two) and chorus bars (two). */
const HIPHOP_KICKS = [
  { verse: ["X.....x...x.....", "X..x......x..x.."], chorus: ["X..x..x...x.....", "X..x..x...x..x.."] },
  { verse: ["X......x..x.....", "X.x.......x....."], chorus: ["X.....x.x.....x.", "X..x....x..x..x."] },
  { verse: ["X..x......x.....", "X..x..x.....x..."], chorus: ["X..x...x..x.....", "X..x...x..x..x.."] },
];

function hiphop(seed: number): StageSong {
  const pick = chooser("hiphop", seed);
  const harmony = pick(HIPHOP_HARMONY), verse = pick(HIPHOP_VERSE), pre = pick(HIPHOP_PRE), chant = pick(HIPHOP_CHANT), killing = pick(HIPHOP_KILLING), bell = pick(HIPHOP_BELL), kicks = pick(HIPHOP_KICKS);
  const tonic = pick([66, 64, 65, 67, 68]);
  const hats = pick([0, 1]);
  const s = newSheet("hiphop", seed, tonic, "minor", null);
  s.setChords([[0, "i ."], [1, harmony.loop], [5, harmony.pre], [7, harmony.loop], [11, harmony.killing], [13, harmony.last], [15, "i ."]]);

  /** The 808: follows the kicks, holds until the next one, and slides at the end of the bar. */
  const low808 = (bar: number, kick: string, vel: number, slide: boolean) => {
    const at = [...kick].map((c, i) => (c === "." ? -1 : i)).filter((i) => i >= 0);
    at.forEach((i, k) => {
      const step = bar * STEPS + i;
      const until = at[k + 1] ?? STEPS;
      const chord = s.chordAt(step), next = s.chordAt(bar * STEPS + STEPS);
      const root = noteFrom(chord.bass, 30);
      const isLast = k === at.length - 1;
      const target = isLast && slide ? (chord.bass === next.bass ? root + 12 : noteFrom(next.bass, 30) + (noteFrom(next.bass, 30) < root ? 12 : 0)) : undefined;
      s.add("sub", step, Math.min(until - i, 7) * 0.96, root, vel * (i === 0 ? 1 : 0.9), target ? { to: target } : {});
    });
  };
  const hatBar = (bar: number, busy: boolean) => {
    const base = busy ? "x.oox.oox.oox.oo" : "x.o.x.o.x.o.x.o.";
    s.drums("hat", bar, base.slice(0, 12) + (bar % 2 ? base.slice(12) : "x..."), 0.8);
    if (bar % 2 === 0) s.roll("hat", bar * STEPS + 14, 2, hats ? 1.5 : 2, 0.35, 0.7);
    else if (busy) s.roll("hat", bar * STEPS + (hats ? 6 : 7), hats ? 2 : 1, hats ? 1.5 : 3, 0.35, 0.6);
  };
  const bells = (bar: number, bars: number, vel: number) => {
    for (const n of s.line(Array.from({ length: Math.ceil(bars / 2) }, () => bell).join(" | "), bar)) {
      if (n.step < (bar + bars) * STEPS) s.add("bell", n.step, n.len, n.midi + 12, vel * (n.step % 8 === 0 ? 1 : 0.82));
    }
  };
  const stab = (step: number, len: number, vel: number, cue = 0.62) => {
    const chord = s.chordAt(step);
    for (const m of voiceChord(chord.pcs, 57, 74, null)) s.add("brass", step, len, m, vel);
    s.add("brass", step, len, noteFrom(chord.bass, 45), vel * 0.9);
    s.hitAll(step, cue);
  };

  // Intro: the bell figure alone, an 808 that wakes up, one brass call.
  bells(0, 1, 0.75);
  s.drums("hat", 0, "........x.o.x...", 0.7); s.roll("hat", 14, 2, 2, 0.3, 0.7);
  s.drums("kick", 0, "X...............", 0.85);
  s.add("sub", 0, 9, noteFrom(mod12(tonic), 30), 0.7);
  s.add("swell", 6, 10, 0, 0.6);
  stab(12, 1.2, 0.6, 0.6); stab(14, 1.4, 0.75, 0.65);
  for (const n of s.line(bell, 0)) if (n.step < 12) s.cue(n.step, "melody", n.step % 4 === 0 ? 0.7 : 0.45, { dur: s.sec(n.len), pitch: n.midi + 12 });

  // Verse: half empty on purpose; the voice talks more than it sings.
  s.sing(s.line(verse, 1), "verse", { vel: 0.74, gate: 0.8, talk: 2.5 });
  for (let b = 1; b < 5; b += 1) {
    const kick = kicks.verse[(b + 1) % 2];
    s.drums("kick", b, kick, 0.86);
    s.drums("snare", b, "....x.......x...", 0.86);
    hatBar(b, false);
    low808(b, kick, 0.74, b % 2 === 0);
  }
  bells(1, 4, 0.5);
  sustain(s, "pad", 3, 2, 54, 70, 0.4);
  s.fill(4, [[13, 0, 0.45], [14, 0, 0.6], [15, 0, 0.75]]);
  s.sweep(0, 5000); s.sweep(STEPS, 6500); s.sweep(5 * STEPS, 9000);

  // Pre-chorus: the 808 leaves, the strings walk, the snare counts down. Then one beat of nothing.
  s.sing(leadInto(s.line(pre, 5), s.line(chant, 7), s.chords()), "pre", { vel: 0.82, gate: 0.92 });
  let hands: number[] | null = null;
  for (let i = 0; i < 28; i += 2) {
    const step = 5 * STEPS + i;
    hands = voiceChord(s.chordAt(step).pcs, 59, 76, hands);
    for (const m of hands) s.add("strings", step, 1.3, m, (i % 8 === 0 ? 0.74 : 0.52) + i * 0.006);
  }
  sustain(s, "pad", 5, 2, 54, 70, 0.55, 0.86);
  s.drums("kick", 5, "X.......X.......", 0.85); s.drums("kick", 6, "X...............", 0.85);
  s.drums("clap", 5, "....x.......x...", 0.8);
  s.roll("snare", 6 * STEPS, 8, 0.5, 0.45, 0.65); s.roll("snare", 6 * STEPS + 8, 4, 1, 0.55, 0.85); s.roll("hat", 6 * STEPS + 8, 4, 1.5, 0.3, 0.7);
  for (const c of s.chordsIn(5, 2)) s.add("sub", c.from, (c.to - c.from) * 0.9 - (c.to >= 7 * STEPS ? 4 : 0), noteFrom(c.bass, 30), 0.6);
  s.add("riser", 5 * STEPS, 28, 0, 0.6);
  s.add("hey", 6 * STEPS + 14, 2, 0, 0.65); s.add("clap", 6 * STEPS + 14, 1, 0, 0.7);
  s.cue(6 * STEPS + 14, "accent", 0.55);
  s.sweep(7 * STEPS - 4, 12000); s.sweep(7 * STEPS, 16000);

  // Chorus: chant, brass answers, 808 slides.
  const party = (bar: number, bars: number, melody: LineNote[], big: boolean) => {
    for (let b = bar; b < bar + bars; b += 1) {
      const kick = kicks.chorus[(b - bar) % 2];
      s.drums("kick", b, kick);
      s.drums("snare", b, "....X.......X...", 0.92);
      s.drums("clap", b, "....X.......X...", 0.85);
      hatBar(b, true);
      s.drums("openhat", b, "..........x.....", 0.55);
      low808(b, kick, 0.95, true);
      if ((b - bar) % 2 === 0) { s.add("hey", b * STEPS + 4, 2, 0, big ? 0.6 : 0.5); s.add("hey", b * STEPS + 12, 2, 0, big ? 0.65 : 0.55); }
      stab(b * STEPS, 1.5, 0.8, b === bar ? 0.95 : 0.6);
    }
    for (const g of s.gaps(melody, bar, bars)) {
      if (g.len >= 6) { stab(g.step + g.len - 6, 1.2, 0.66); stab(g.step + g.len - 3, 2.6, 0.84, 0.66); }
      else stab(g.step + (g.step % 4 === 0 ? 2 : g.len - 2), 1.6, 0.72);
    }
    sustain(s, "strings", bar, bars, 66, 81, big ? 0.46 : 0.36);
    bells(bar, bars, big ? 0.5 : 0.4);
    s.add("crash", bar * STEPS, 8, 0, 0.8); s.add("impact", bar * STEPS, 8, 0, 0.5);
  };
  const lastLine = s.line(barsOf(chant, [0, 3]), 13);
  const killingLine = leadInto(s.line(killing, 11), lastLine, s.chords());
  const chantLine = leadInto(s.line(chant, 7), killingLine, s.chords());
  s.sing(chantLine, "chorus", { vel: 0.95, gate: 0.84, talk: 1.5 });
  s.sing(chantLine, "chorus", { inst: "harmony", vel: 0.72, gate: 0.84, up: -12, talk: 1.5 });
  party(7, 4, chantLine, false);
  s.fill(10, [[10, 0, 0.5], [13, 52, 0.6], [14, 47, 0.7], [15, 43, 0.8]]);

  // Killing part: the beat falls away. One voice sings for real, over a held 808 and snaps.
  s.sing(killingLine, "killing", { vel: 0.8, gate: 0.97 });
  sustain(s, "pad", 11, 2, 54, 71, 0.65); sustain(s, "strings", 11, 2, 64, 81, 0.5); sustain(s, "choir", 11, 2, 62, 79, 0.42);
  for (const c of s.chordsIn(11, 2)) s.add("sub", c.from, Math.min(14, c.to - c.from) * 0.92, noteFrom(c.bass, 30), 0.72);
  s.add("impact", 11 * STEPS, 12, 0, 0.55); s.add("crash", 11 * STEPS, 8, 0, 0.5);
  s.hitAll(11 * STEPS, 0.9);
  s.drums("snap", 11, "....x.......x...", 0.95); s.drums("snap", 12, "....x...........", 0.95);
  s.roll("snare", 12 * STEPS + 8, 6, 1, 0.4, 0.88);
  s.roll("hat", 12 * STEPS + 12, 2, 3, 0.4, 0.8);
  s.add("swell", 12 * STEPS + 6, 10, 0, 0.9);
  s.sweep(11 * STEPS, 16000); s.sweep(11 * STEPS + 4, 6000); s.sweep(13 * STEPS - 1, 14000); s.sweep(13 * STEPS, 16000);

  // Last chorus: everything at once.
  s.sing(lastLine, "chorus", { vel: 1, gate: 0.84 });
  s.sing(lastLine, "chorus", { inst: "harmony", vel: 0.8, gate: 0.84, up: -12 });
  party(13, 2, lastLine, true);
  s.fill(14, [[13, 52, 0.7], [14, 47, 0.8], [15, 43, 0.9]]);

  // Outro: the last word.
  const end = 15 * STEPS;
  s.drums("kick", 15, "X..............."); s.drums("snare", 15, "X...............", 0.9); s.drums("clap", 15, "X...............", 0.9);
  s.add("crash", end, 16, 0, 1); s.add("impact", end, 12, 0, 1);
  stab(end, 3.5, 1, 1);
  s.add("hey", end, 2, 0, 0.8);
  s.sing([{ step: end, len: 4, midi: tonic }], "outro", { vel: 1 });
  s.sing([{ step: end, len: 4, midi: tonic }], "outro", { inst: "harmony", vel: 0.8, up: -12 });
  s.add("sub", end, 13, noteFrom(mod12(tonic), 30), 1, { to: noteFrom(mod12(tonic), 30) - 5 });
  for (const n of s.line(bell, 15)) if (n.step < end + 16 && n.step >= end + 6) s.add("bell", n.step, n.len, n.midi + 12, 0.5);
  return s.finish();
}

/* ------------------------------------------------------------------ public */

const COMPOSERS: Record<SongStyle, (seed: number) => StageSong> = { ballad, dance, hiphop };

/** Same style + seed = same song. Seed 1 is the hand-picked version. */
export function buildSong(style: SongStyle, seed = 1): StageSong {
  return COMPOSERS[style](Math.max(1, Math.floor(Math.abs(seed)) || 1));
}

/** Every written line, so the tests can check that each one fills its bars. */
export const WRITTEN_LINES: Record<string, { bars: number; lines: readonly string[] }> = {
  balladVerse: { bars: 4, lines: BALLAD_VERSE }, balladChorus: { bars: 4, lines: BALLAD_CHORUS }, balladKilling: { bars: 2, lines: BALLAD_KILLING },
  danceVerse: { bars: 4, lines: DANCE_VERSE }, dancePre: { bars: 2, lines: DANCE_PRE }, danceHook: { bars: 4, lines: DANCE_HOOK }, danceLast: { bars: 1, lines: DANCE_LAST_BAR }, danceKilling: { bars: 2, lines: DANCE_KILLING },
  hiphopVerse: { bars: 4, lines: HIPHOP_VERSE }, hiphopPre: { bars: 2, lines: HIPHOP_PRE }, hiphopChant: { bars: 4, lines: HIPHOP_CHANT }, hiphopKilling: { bars: 2, lines: HIPHOP_KILLING }, hiphopBell: { bars: 2, lines: HIPHOP_BELL },
};
export const lineBars = (line: string) => line.split("|").map((bar) => readLine(bar).length / STEPS);
