/**
 * Music theory helpers for the songs of "O Palco": chords by name, melody lines written as text,
 * and the rules that keep any line in tune with any of our progressions. Pure functions, no audio.
 *
 * Pitches are MIDI numbers (69 = A at 440 Hz). Positions are counted in steps: 1 step = a 16th note.
 */

export type Mode = "major" | "minor";
export const SCALES: Record<Mode, number[]> = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };

/** Small seeded random (mulberry32): the same seed always gives the same song. */
export function seededRandom(seed: number): () => number {
  let a = (Math.floor(seed) * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Semitones above the tonic of the key. `bass` when the lowest note is not the root. */
type ChordShape = { tones: number[]; bass?: number };
const CHORDS: Record<string, ChordShape> = {
  // Major keys
  I: { tones: [0, 4, 7] },
  Iadd9: { tones: [0, 4, 7, 2] },
  "I/3": { tones: [0, 4, 7], bass: 4 },
  ii7: { tones: [2, 5, 9, 0] },
  iii7: { tones: [4, 7, 11, 2] },
  III7: { tones: [4, 8, 11, 2] },
  IV: { tones: [5, 9, 0] },
  IVmaj7: { tones: [5, 9, 0, 4] },
  iv6: { tones: [5, 8, 0, 2] },
  V: { tones: [7, 11, 2] },
  Vsus: { tones: [7, 0, 2] },
  "V/7": { tones: [7, 11, 2], bass: 11 },
  vi7: { tones: [9, 0, 4, 7] },
  // The two chords that lead somewhere else for a moment (bridge of the debut single)
  II7: { tones: [2, 6, 9, 0] },
  VI7: { tones: [9, 1, 4, 7] },
  // Minor keys (their V is the same shape: the borrowed third is what pulls back home)
  i: { tones: [0, 3, 7] },
  iv: { tones: [5, 8, 0] },
  bVI: { tones: [8, 0, 3] },
  bVII: { tones: [10, 2, 5] },
  i7: { tones: [0, 3, 7, 10] },
  iv7: { tones: [5, 8, 0, 3] },
  v7: { tones: [7, 10, 2, 5] },
  bIII: { tones: [3, 7, 10] },
  bVImaj7: { tones: [8, 0, 3, 7] },
};

export type Key = { tonic: number; mode: Mode };
export type Chord = { name: string; from: number; to: number; key: Key; /** Pitch classes 0..11, root first. */ pcs: number[]; /** Pitch class of the bass note. */ bass: number };

export const mod12 = (n: number) => ((n % 12) + 12) % 12;

/** Reads "IVmaj7 V | iii7 . | ..." : two slots per bar (half bars), "." keeps the chord before it. */
export function readChords(text: string, fromStep: number, keyAt: (step: number) => Key): Chord[] {
  const out: Chord[] = [];
  text.split(/[\s|]+/).filter(Boolean).forEach((name, i) => {
    const from = fromStep + i * 8;
    if (name === ".") { out[out.length - 1].to = from + 8; return; }
    const shape = CHORDS[name];
    if (!shape) throw new Error(`Unknown chord ${name}`);
    const key = keyAt(from);
    out.push({ name, from, to: from + 8, key, pcs: shape.tones.map((t) => mod12(key.tonic + t)), bass: mod12(key.tonic + (shape.bass ?? shape.tones[0])) });
  });
  return out;
}

export type LineNote = { step: number; len: number; midi: number };
type Token = { step: number; len: number; degree: number };

/**
 * Melody lines are written as scale degrees with a length in steps: "3:3 2:2 r:4 5,:2 1':4".
 * 1 is the tonic, "'" goes up an octave, "," goes down, "r" is a rest, "|" is only for the eye.
 */
export function readLine(text: string): { tokens: Token[]; length: number } {
  const tokens: Token[] = [];
  let step = 0;
  for (const word of text.split(/[\s|]+/).filter(Boolean)) {
    const m = /^(r|[1-7])([',]*):(\d+)$/.exec(word);
    if (!m) throw new Error(`Bad note ${word}`);
    const len = Number(m[3]);
    if (m[1] !== "r") {
      const octave = [...m[2]].reduce((n, c) => n + (c === "'" ? 1 : -1), 0);
      tokens.push({ step, len, degree: Number(m[1]) - 1 + 7 * octave });
    }
    step += len;
  }
  return { tokens, length: step };
}

export function degreeToMidi(degree: number, key: Key): number {
  const octave = Math.floor(degree / 7);
  return key.tonic + 12 * octave + SCALES[key.mode][degree - 7 * octave];
}

export const inScale = (midi: number, key: Key) => SCALES[key.mode].includes(mod12(midi - key.tonic));

/** The chord a note belongs to: the one under most of it. A tie goes to the later one (an anticipation). */
function chordUnder(chords: Chord[], step: number, len: number): Chord {
  let best = chords[0], most = -1;
  for (const c of chords) {
    const overlap = Math.min(c.to, step + len) - Math.max(c.from, step);
    if (overlap > 0 && overlap >= most) { most = overlap; best = c; }
  }
  return best;
}

/** A chord tone borrowed from outside the scale (the G# of an E chord in A minor) makes its neighbours sour. */
const sour = (midi: number, chord: Chord) => !chord.pcs.includes(mod12(midi)) &&
  chord.pcs.some((pc) => !inScale(pc, chord.key) && [1, 11].includes(mod12(midi - pc)));
/** A half step above a chord tone: fine in passing, wrong when held. */
const harsh = (midi: number, chord: Chord) => !chord.pcs.includes(mod12(midi)) && chord.pcs.includes(mod12(midi - 1));

/**
 * Bends a written line to the harmony: notes on beats 1 and 3 land on chord tones, held notes never
 * rub against the chord, short passing notes stay as written. The rhythm and the contour, which are
 * what people remember, never change.
 */
export function fitLine(text: string, fromStep: number, chords: Chord[]): LineNote[] {
  const out: LineNote[] = [];
  let before: { written: number; degree: number } | null = null;
  for (const t of readLine(text).tokens) {
    const step = fromStep + t.step;
    const chord = chordUnder(chords, step, t.len);
    const tied = chords.filter((c) => c.from < step + t.len && c.to > step);
    const strong = step % 8 === 0 || chord.from > step;
    const held = t.len >= 3 || step % 4 === 0;
    const fits = (degree: number) => {
      const midi = degreeToMidi(degree, chord.key);
      if (!inScale(midi, chord.key)) return false;
      if (tied.some((c) => sour(midi, c))) return false;
      if (strong && !chord.pcs.includes(mod12(midi))) return false;
      return !held || !tied.some((c) => harsh(midi, c));
    };
    let degree = t.degree;
    if (before && before.written === t.degree && fits(before.degree)) degree = before.degree; // a repeated note stays repeated
    else if (!fits(degree)) {
      // A sour note goes to a chord tone; anything else to the closest note that works.
      const clash = tied.some((c) => sour(degreeToMidi(t.degree, c.key), c));
      const options = [-1, 1, -2, 2, -3, 3].map((d) => t.degree + d).filter((d) => fits(d) && (!clash || chord.pcs.includes(mod12(degreeToMidi(d, chord.key)))));
      const near = options.filter((d) => Math.abs(d - t.degree) === Math.abs((options[0] ?? t.degree) - t.degree));
      degree = near.find((d) => !before || d !== before.degree) ?? near[0] ?? t.degree;
    }
    out.push({ step, len: t.len, midi: degreeToMidi(degree, chord.key) });
    before = { written: t.degree, degree };
  }
  return out;
}

/** Changes the last note of a phrase when the next phrase starts more than an octave away. */
export function leadInto(line: LineNote[], next: LineNote[], chords: Chord[]): LineNote[] {
  const last = line[line.length - 1], goal = next[0].midi;
  if (Math.abs(last.midi - goal) <= 12) return line;
  const chord = chordUnder(chords, last.step, last.len);
  let midi = last.midi;
  const way = Math.sign(goal - last.midi);
  while (Math.abs(midi - goal) > 9 || !chord.pcs.includes(mod12(midi)) || !inScale(midi, chord.key)) midi += way;
  return [...line.slice(0, -1), { ...last, midi }];
}

/** Second voice: the nearest chord tone at least a third below each note. */
export function harmonyBelow(line: LineNote[], chords: Chord[]): LineNote[] {
  return line.map((n) => {
    const chord = chordUnder(chords, n.step, n.len);
    let midi = n.midi - 3;
    while (midi > n.midi - 10 && !(chord.pcs.includes(mod12(midi)) && inScale(midi, chord.key))) midi -= 1;
    return { ...n, midi };
  });
}

/** Closed voicing between `low` and `high`, moving as little as possible from the chord before. */
export function voiceChord(pcs: number[], low: number, high: number, before: number[] | null): number[] {
  let best: number[] = [], bestCost = Infinity;
  const center = (low + high) / 2;
  for (let bottom = low; bottom <= high; bottom += 1) {
    if (!pcs.includes(mod12(bottom))) continue;
    const notes = [bottom];
    for (let m = bottom + 1; notes.length < pcs.length && m < bottom + 12; m += 1) if (pcs.includes(mod12(m))) notes.push(m);
    if (notes[notes.length - 1] > high) continue;
    const middle = notes.reduce((a, b) => a + b, 0) / notes.length;
    const move = before ? notes.reduce((sum, n) => sum + Math.min(...before.map((b) => Math.abs(b - n))), 0) : 0;
    // A half step at the bottom of a chord sounds muddy; keep it only when nothing else is close.
    const cost = move + Math.abs(middle - center) * 0.35 + (notes[1] - notes[0] === 1 ? 4 : 0);
    if (cost < bestCost) { best = notes; bestCost = cost; }
  }
  return best;
}

/** The given pitch class, inside the 12 notes that start at `low`. */
export const noteFrom = (pc: number, low: number) => low + mod12(pc - low);
