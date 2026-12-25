/**
 * The debut single (Fase 2): the whole song, with one part for each of the seven. The style (ballad, dance, hip-hop)
 * gives the form, the groove and the melodies; the concept of the group gives the band, the tempo and the key.
 * Every line below was written for this song, like the ones of song.ts, and bends to any of the progressions.
 *
 *   intro (sung) > verse > rap > pre > chorus > bridge > killing > chorus > outro
 *
 * The bridge drops everything; the killing part answers it with stop-time: one hit, silence, and a voice.
 */

import type { Concept } from "../../debut.ts";
import type { SectionId, SongStyle } from "../contract.ts";
import { STEPS, bassBar, landing, newSheet, sustain, type Instrument, type Sheet, type StageSong } from "./sheet.ts";
import { harmonyBelow, leadInto, mod12, noteFrom, seededRandom, voiceChord, type LineNote, type Mode } from "./theory.ts";

/* ------------------------------------------------------------------ words of the music */

/** `chorus`: four bars; `turn`: the two that close it. The bridge always brings chords the song had not used yet. */
type Harmony = { verse: string; rap: string; pre: string; chorus: string; turn: string; bridge: string; killing: string };
const HARMONY: Record<Mode, readonly Harmony[]> = {
  major: [
    { verse: "Iadd9 . | vi7 . | IVmaj7 . | Vsus V", rap: "vi7 . | vi7 . | IVmaj7 . | V .", pre: "ii7 iii7 | IV V", chorus: "IVmaj7 V | iii7 vi7 | ii7 V | I I/3", turn: "ii7 V | I .", bridge: "vi7 . | iii7 . | IVmaj7 . | iv6 Vsus", killing: "IVmaj7 . | Vsus V" },
    { verse: "I . | V/7 . | vi7 . | IVmaj7 .", rap: "vi7 . | iii7 . | IVmaj7 . | Vsus V", pre: "IV . | Vsus V", chorus: "I . | V/7 . | vi7 . | IVmaj7 V", turn: "IVmaj7 V | I .", bridge: "IVmaj7 . | iv6 . | I/3 VI7 | ii7 Vsus", killing: "ii7 . | Vsus V" },
    { verse: "Iadd9 . | iii7 . | IVmaj7 . | V .", rap: "IVmaj7 . | iii7 . | vi7 . | V .", pre: "ii7 . | IV V", chorus: "vi7 . | IVmaj7 . | I . | V .", turn: "IVmaj7 V | I .", bridge: "ii7 . | iii7 VI7 | ii7 II7 | Vsus .", killing: "IVmaj7 iv6 | Vsus V" },
    { verse: "vi7 . | IVmaj7 . | I . | V/7 .", rap: "vi7 . | vi7 . | ii7 . | V .", pre: "IVmaj7 iii7 | ii7 V", chorus: "IVmaj7 . | V . | iii7 . | vi7 .", turn: "ii7 V | I .", bridge: "bVII . | IVmaj7 . | ii7 iv6 | Vsus .", killing: "IVmaj7 . | Vsus V" },
  ],
  minor: [
    { verse: "i7 . | i7 . | bVImaj7 . | V .", rap: "i . | i . | bVI . | V .", pre: "iv7 bVI | V .", chorus: "i . | bVI . | bIII . | bVII .", turn: "bVI V | i .", bridge: "bIII . | bVII . | iv7 . | bVImaj7 V", killing: "bVImaj7 . | V ." },
    { verse: "i7 . | iv7 . | bVImaj7 . | V .", rap: "i . | bVII . | bVI . | V .", pre: "bVI bVII | V .", chorus: "bVI . | bVII . | i . | bIII .", turn: "iv7 V | i .", bridge: "bVImaj7 . | bIII . | iv7 . | V .", killing: "iv7 bVI | V ." },
    { verse: "i7 . | bVII . | iv7 . | V .", rap: "i . | i . | iv . | V .", pre: "iv7 . | bVII V", chorus: "i bVII | bVI V | i bVII | bVI V", turn: "bVI V | i .", bridge: "iv7 . | bVII . | bIII . | bVI V", killing: "bVI . | V ." },
    { verse: "i7 . | bIII . | iv7 . | bVImaj7 V", rap: "i . | bVI . | i . | V .", pre: "iv7 bVII | bVI V", chorus: "iv7 . | bVII . | bIII . | bVI V", turn: "bVI bVII | i .", bridge: "bIII . | v7 . | bVImaj7 . | iv7 V", killing: "bVImaj7 . | V ." },
  ],
};

type Lines = { intro: readonly string[]; verse: readonly string[]; rap: readonly string[]; pre: readonly string[]; chorus: readonly string[]; bridge: readonly string[]; killing: readonly string[] };
/** One bar for each of the four lines of the rap: narrow, fast, and with a breath at the end. */
const RAP = {
  run: "1:1 1:1 1:2 3:1 1:1 1:2 r:1 1:1 1:1 1:1 3:2 1:2 | 1:1 1:1 1:2 4:1 3:1 1:2 r:1 1:1 1:1 1:1 7,:2 r:2 | 1:2 3:1 1:1 r:1 1:1 3:2 1:2 3:1 1:1 r:1 1:1 4:2 | 5:1 5:1 5:2 4:1 3:1 1:2 3:2 1:2 r:4",
  threes: "3:1 3:1 3:1 1:1 1:1 1:1 3:2 3:1 3:1 3:1 1:1 1:1 1:1 r:2 | 4:1 4:1 4:1 1:1 1:1 1:1 4:2 3:1 3:1 1:1 1:1 1:2 r:2 | 3:1 3:1 3:1 1:1 1:1 1:1 3:2 5:1 5:1 5:1 3:1 3:1 3:1 r:2 | 5:2 r:1 5:1 4:2 3:2 1:3 1:1 r:4",
  late: "r:1 1:1 1:1 1:1 3:2 1:1 1:1 1:2 7,:1 1:1 3:2 r:2 | r:1 1:1 1:1 1:1 3:2 1:1 1:1 4:2 3:2 1:2 r:2 | r:1 1:1 1:1 1:1 3:2 1:1 1:1 5:2 4:1 3:1 1:2 r:2 | 1:1 1:1 3:1 3:1 4:1 4:1 5:2 r:2 5:2 r:4",
  soft: "1:2 1:1 1:1 3:2 1:2 r:2 1:1 1:1 3:2 4:2 | 3:2 1:1 1:1 7,:2 1:2 r:8 | 1:2 1:1 1:1 3:2 1:2 r:2 3:1 3:1 4:2 5:2 | 5:2 4:1 3:1 1:2 3:4 r:6",
} as const;
const LINES: Record<SongStyle, Lines> = {
  ballad: {
    intro: ["r:2 5,:2 1:2 2:2 3:6 2:2 | 1:4 2:4 5,:6 r:2", "3:4 5:2 3:2 2:6 1:2 | 2:2 3:2 1:8 r:4", "1:2 2:2 3:4 5:6 6:2 | 5:6 3:2 2:6 r:2"],
    verse: [
      "r:2 1:2 2:2 3:4 2:2 1:4 | 7,:2 1:2 2:6 r:6 | r:2 1:2 2:2 3:4 5:2 3:4 | 2:2 3:2 1:6 r:6",
      "5,:2 5,:2 1:4 1:2 2:2 3:4 | 3:3 2:3 1:2 r:8 | 6,:2 6,:2 1:4 1:2 2:2 4:4 | 3:3 2:3 2:6 r:4",
      "3:6 2:2 3:2 5:6 | 2:6 1:2 7,:4 r:4 | 1:6 7,:2 1:2 3:6 | 2:4 1:4 2:4 r:4",
    ],
    rap: [RAP.soft, RAP.late, RAP.run],
    pre: ["4:4 3:2 4:2 5:4 4:2 5:2 | 6:4 5:2 6:2 7:6 r:2", "6,:2 1:2 2:4 2:2 3:2 4:4 | 4:2 5:2 6:4 5:6 r:2", "1:4 2:2 3:2 4:6 3:2 | 2:4 3:2 4:2 5:6 r:2"],
    chorus: [
      "1':6 7:2 6:2 5:4 6:2 | 5:6 3:2 5:4 r:2 3:2 | 4:4 5:2 6:4 5:2 1':4 | 7:3 6:3 5:8 r:2",
      "3:2 5:6 6:2 5:4 3:2 | 2:2 3:2 5:6 r:4 5:2 | 6:6 5:2 4:2 3:4 2:2 | 3:4 2:2 1:8 r:2",
      "5:8 6:2 7:2 1':4 | 7:2 6:2 5:8 r:4 | 4:6 5:2 6:2 1':6 | 7:4 6:2 5:8 r:2",
      "3:3 3:3 5:2 6:4 5:4 | 3:3 3:3 5:2 2:4 r:4 | 3:3 3:3 5:2 1':4 7:2 6:2 | 5:6 4:2 3:6 r:2",
    ],
    bridge: ["6,:4 1:4 2:4 3:4 | 2:8 r:8 | 6,:4 1:4 3:4 2:4 | 2:6 1:2 2:4 r:4", "3:6 2:2 1:8 | 7,:4 1:4 2:4 r:4 | 4:6 3:2 2:8 | 1:4 2:4 5:4 r:4", "5:8 4:4 3:4 | 3:4 2:8 r:4 | 4:8 3:4 1:4 | 2:4 4:4 5:4 r:4"],
    killing: ["5:2 1':6 2':2 3':6 | 2':6 1':2 2':6 r:2", "1':4 7:2 1':2 2':8 | 2':4 1':4 7:6 r:2", "6:2 7:2 1':8 5:4 | 1':2 2':10 r:4"],
  },
  dance: {
    intro: ["r:2 5:2 5:2 3:2 5:4 6:2 5:2 | 3:4 2:2 1:6 r:4", "1:3 2:3 3:4 r:2 3:2 2:2 | 1:3 7,:3 1:6 r:4", "5,:2 1:2 2:2 3:6 r:2 1:2 | 2:3 3:3 5:6 r:4"],
    verse: [
      "1:2 1:2 3:2 1:2 r:2 1:2 3:2 5:2 | 4:3 3:3 1:2 r:8 | 1:2 1:2 3:2 1:2 r:2 1:2 2:2 3:2 | 2:3 1:3 2:6 r:4",
      "r:2 3:1 3:1 3:2 2:2 1:4 5,:2 1:2 | 2:3 2:3 3:2 r:8 | r:2 3:1 3:1 3:2 2:2 1:4 2:2 3:2 | 5:3 3:3 2:4 r:6",
      "5:3 5:3 3:2 2:2 1:2 r:4 | 2:3 2:3 1:2 7,:2 5,:2 r:4 | 5:3 5:3 3:2 2:2 1:2 2:2 3:2 | 4:4 3:4 2:4 r:4",
    ],
    rap: [RAP.run, RAP.threes, RAP.late],
    pre: ["3:2 3:2 4:2 5:2 r:2 5:2 4:2 5:2 | 6:3 5:3 6:2 7:4 r:4", "1:3 1:3 2:2 3:3 3:3 4:2 | 5:3 5:3 6:2 7:4 r:4", "4:4 4:2 5:2 6:4 5:2 4:2 | 5:2 6:2 7:2 2':2 r:8"],
    // Three lines of two bars, and two bars of hook without words.
    chorus: [
      "5:3 5:3 6:2 5:2 3:4 r:2 | 2:2 3:2 2:2 1:4 r:6 | 5:3 5:3 6:2 1':2 7:2 5:2 r:2 | 6:3 5:3 3:2 5:4 r:4 | 5:3 5:3 6:2 5:2 3:4 1:2 | 2:3 3:3 5:2 3:4 r:4 | 5:2 r:1 5:2 r:1 6:2 5:2 3:2 5:2 r:2 | 2:3 2:3 3:2 1:6 r:2",
      "1':4 7:2 5:4 3:2 5:4 | 6:3 5:3 3:2 r:8 | 1':4 7:2 5:4 3:2 6:4 | 5:3 3:3 2:6 r:4 | 1:2 3:2 5:2 6:4 5:2 3:4 | 4:3 3:3 2:2 3:4 r:4 | 3:1 3:1 5:2 r:2 3:1 3:1 6:2 r:2 5:2 3:2 | 2:2 3:2 5:4 1:6 r:2",
      "3:2 3:2 5:2 3:2 r:2 3:2 5:2 6:2 | 5:6 3:2 2:4 r:4 | 3:2 3:2 5:2 3:2 r:2 5:2 6:2 1':2 | 7:6 6:2 5:4 r:4 | 4:2 4:2 6:2 4:2 r:2 4:2 6:2 1':2 | 7:3 6:3 5:2 3:4 r:4 | 5:3 3:3 5:2 r:4 5:2 3:2 | 5:3 3:3 2:2 1:6 r:2",
      "1:3 3:3 5:2 r:2 5:2 6:2 5:2 | 3:3 5:3 2:4 r:6 | 1:3 3:3 5:2 r:2 6:2 1':2 6:2 | 5:3 6:3 5:4 r:6 | 6:3 6:3 5:2 6:2 1':4 r:2 | 7:3 5:3 3:2 5:4 r:4 | 1':2 1':1 r:1 1':2 7:2 r:2 5:2 6:2 5:2 | 3:2 5:2 2:2 1:6 r:4",
    ],
    bridge: ["3:6 5:6 2:4 | 1:6 2:2 3:4 r:4 | 4:6 6:6 3:4 | 2:6 3:2 5:4 r:4", "1:2 2:2 3:8 2:4 | 2:2 1:2 6,:8 r:4 | 1:2 2:2 4:8 3:4 | 2:4 3:4 5:6 r:2", "5:4 3:4 2:4 1:4 | 2:6 6,:6 r:4 | 5:4 3:4 4:4 5:4 | 6:6 5:6 r:4"],
    killing: ["1':3 1':3 2':2 1':4 7:4 | 2':10 r:6", "5:2 6:2 1':6 7:2 1':4 | 2':6 7:2 5:4 r:4", "3':4 2':4 1':8 | 7:4 2':8 r:4"],
  },
  hiphop: {
    intro: ["r:2 1:2 1:2 3:2 4:3 3:3 1:2 | 7,:2 1:6 r:8", "5:3 4:3 3:2 1:4 r:2 1:2 | 3:3 1:3 7,:2 1:4 r:4", "1:4 3:2 1:2 4:4 3:4 | 1:2 7,:2 1:6 r:6"],
    verse: [
      "r:2 1:1 1:1 3:2 1:2 4:3 3:3 1:2 | 7,:2 1:2 r:4 1:2 3:2 1:4 | r:2 1:1 1:1 3:2 1:2 5:3 4:3 3:2 | 4:2 3:2 1:4 r:8",
      "1:3 3:3 1:2 r:2 7,:2 1:2 3:2 | 4:3 3:3 1:2 r:8 | 1:3 3:3 1:2 r:2 3:2 4:2 5:2 | 7:3 5:3 4:2 3:4 r:4",
      "5:2 3:2 1:2 1:4 r:2 1:2 3:2 | 4:2 3:2 1:2 7,:4 r:6 | 5:2 3:2 1:2 1:4 r:2 3:2 4:2 | 5:4 4:2 3:2 1:4 r:4",
    ],
    rap: [RAP.threes, RAP.run, RAP.late],
    pre: ["1:2 3:2 4:2 5:2 r:2 5:2 4:2 3:2 | 4:3 5:3 7:2 5:4 r:4", "3:3 3:3 4:2 5:3 5:3 4:2 | 3:2 4:2 5:2 7:4 r:6", "5:2 5:2 4:4 4:2 4:2 3:4 | 2:3 3:3 4:2 5:4 r:4"],
    chorus: [
      "1':2 1':2 7:2 5:2 r:2 5:2 7:2 5:2 | 4:3 3:3 1:4 r:6 | 1':2 1':2 7:2 5:2 r:2 7:2 1':2 2':2 | 1':3 7:3 5:4 r:6",
      "5:4 5:2 3:4 1:2 3:4 | 4:3 4:3 3:4 r:6 | 5:4 5:2 3:4 5:2 7:4 | 5:2 r:2 5:2 r:2 5:4 r:4",
      "1:1 1:1 3:2 5:2 5:4 r:2 3:2 5:2 | 7:3 5:3 3:4 r:6 | 1:1 1:1 3:2 5:2 5:4 r:2 5:2 7:2 | 1':3 7:3 5:2 3:2 r:6",
      "3:3 1:3 3:2 r:2 5:3 3:3 | 4:2 3:2 1:4 r:8 | 3:3 1:3 3:2 r:2 5:3 7:3 | 5:4 4:4 1:4 r:4",
    ],
    bridge: ["1:6 3:6 4:4 | 3:8 1:4 r:4 | 1:6 3:6 5:4 | 4:6 3:6 r:4", "5:6 4:2 3:8 | 4:4 3:4 1:4 r:4 | 5:6 7:2 5:8 | 4:4 3:4 2:4 r:4", "3:4 4:4 5:8 | 3:4 1:4 7,:4 r:4 | 3:4 4:4 7:8 | 5:6 4:2 5:4 r:4"],
    killing: ["1':6 7:2 5:4 7:4 | 2':4 7:4 5:4 r:4", "5:3 7:3 1':8 r:2 | 7:3 1':3 2':6 r:4", "3':4 2':2 1':6 7:4 | 5:8 r:8"],
  },
};

/* ------------------------------------------------------------------ the groove of each style */

const CHORUS_BARS: Record<SongStyle, number> = { ballad: 4, dance: 8, hiphop: 4 };
/** The bars where each line of the words starts, in each part. `end`: where the last one is over. */
const wordsOf = (style: SongStyle): Record<Exclude<SectionId, "outro">, { at: number[]; end: number }> => ({
  intro: { at: [0], end: 2 }, verse: { at: [0, 2], end: 4 }, rap: { at: [0, 1, 2, 3], end: 4 }, pre: { at: [0], end: 2 },
  chorus: style === "dance" ? { at: [0, 2, 4], end: 6 } : { at: [0, 1, 2], end: 4 }, bridge: { at: [0, 2], end: 4 }, killing: { at: [0], end: 2 },
});

/** Two bars of kick that take turns, the other drums, and the bass (bassBar in sheet.ts; "=" follows the kick with an 808). */
type Beat = { kick: [string, string]; snare: string; hat: string; open?: string; perc?: [Instrument, string]; bass: [string, string] };
type Groove = { verse: Beat; rap: Beat; chorus: Beat };
const FLOOR = "X...X...X...X...", BACK = "....X.......X...", OFF = "..x...x...x...x.", E808: [string, string] = ["=", "="];
const GROOVE: Record<SongStyle, Record<Concept, Groove>> = {
  ballad: {
    elegant: {
      verse: { kick: ["X.........x.....", "X.........x.x..."], snare: "....x.......x...", hat: "", perc: ["shaker", "o.-.o.-.o.-.o.-."], bass: ["0-------0-------", "0-----0-0-----5-"] },
      rap: { kick: ["X.....x...x.....", "X..x......x..x.."], snare: BACK, hat: "x.o.x.o.x.o.x.oo", bass: ["0-----0---0-----", "0--0------0--5--"] },
      chorus: { kick: ["X.......x.x.....", "X..x....x.x...x."], snare: "....X.......X..-", hat: "x.o.x.o.x.o.x.oo", bass: ["0-----0-0-----5-", "0-----0-0---5-8-"] },
    },
    rebel: {
      verse: { kick: ["X.......X.......", "X.....x.X......."], snare: "....x.......x...", hat: "x...x...x...x...", bass: ["0-0-0-0-0-0-0-0-", "0-0-0-0-0-0-0-5-"] },
      rap: { kick: ["X..x..x...x.....", "X..x..x..x..x..."], snare: "........X.......", hat: "x.x.x.x.x.x.x.xo", bass: ["0--0--0---0-----", "0--0--0--0--5---"] },
      chorus: { kick: ["X.....x...x.....", "X..x..x...x..x.."], snare: "........X.......", hat: "", open: "x...x...x...x...", bass: ["0-0-0-0-0-0-0-0-", "0-0-0-0-0-0-5-8-"] },
    },
    colorful: {
      verse: { kick: ["X.....x...x.....", "X.....x...x.x..."], snare: "....x.......x...", hat: OFF, perc: ["shaker", "o-o-o-o-o-o-o-o-"], bass: ["0--0--5---0-----", "0--0--5---8---5-"] },
      rap: { kick: ["X..x..x...x.....", "X..x..x...x..x.."], snare: BACK, hat: "x.oxx.oxx.oxx.oo", bass: ["0--0--8---0-0---", "0--0--8---5-8---"] },
      chorus: { kick: ["X..x..x.X.x.....", "X..x..x.X.x...x."], snare: BACK, hat: "x-o-x-o-x-o-x-oo", open: "......x.......x.", bass: ["0--0--8-0--0--5-", "0--0--8-0--5--8-"] },
    },
    retro: {
      verse: { kick: ["X.......X.......", "X.......X.x....."], snare: "....x.......x...", hat: "x.o.x.o.x.o.x.o.", bass: ["0.0.0.0.0.0.0.0.", "0.0.0.0.0.0.5.8."] },
      rap: { kick: ["X..x....X..x....", "X..x....X.x..x.."], snare: BACK, hat: "x.xox.xox.xox.xo", bass: ["0..0..8.0..0.5.8", "0..0..8.0..5..8."] },
      chorus: { kick: ["X.....x.X.......", "X.....x.X.x....."], snare: BACK, hat: "x.x.x.x.x.x.x.xo", open: "..............x.", bass: ["0.8.0.8.0.8.0.8.", "0.8.0.8.0.8.5.8."] },
    },
    dreamy: {
      verse: { kick: ["x.........o.....", "x.........o....."], snare: "............x...", hat: "", perc: ["shaker", "o.-.o.-.o.-.o.-."], bass: ["0---------------", "0-------5-------"] },
      rap: { kick: ["X......x..x.....", "X......x..x..x.."], snare: "....x.......x...", hat: "o-x-o-x-o-x-o-x-", bass: ["0------0--5-----", "0------0--8-----"] },
      chorus: { kick: ["X.....x...x.....", "X.....x...x..x.."], snare: "....x.......x..-", hat: "o-x-o-x-o-x-o-xo", perc: ["shaker", "x.o.x.o.x.o.x.o."], bass: ["0-------0-----5-", "0-------8-----5-"] },
    },
  },
  dance: {
    elegant: {
      verse: { kick: [FLOOR, FLOOR], snare: "....x.......x...", hat: OFF, perc: ["rim", "...x..x....x..x."], bass: ["0-..0-8...0.5.8.", "0-..0-8...5.0.8."] },
      rap: { kick: ["X.....x.x.......", "X..x..x...x....."], snare: BACK, hat: "x.oxx.oxx.oxx.oo", bass: ["0-----0-0-------", "0--0--0---5-----"] },
      chorus: { kick: [FLOOR, FLOOR], snare: BACK, hat: "o-.-o-.-o-.-o-.-", open: OFF, bass: ["..0-..0-..0-..0-", "..0-..0-..5-..8-"] },
    },
    rebel: {
      verse: { kick: ["X......xX.......", "X......xX..x...."], snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", bass: ["0-0-0-0-0-0-0-0-", "0-0-0-0-0-0-5-0-"] },
      rap: { kick: ["X..x..x...x.....", "X..x..x..x..x..."], snare: BACK, hat: "x.oxx.oxx.oxx.ox", bass: ["0--0--0---0---0-", "0--0--0--0--5---"] },
      chorus: { kick: ["X...X...X...X.x.", "X..xX...X.x.X..."], snare: BACK, hat: "x.x.x.x.x.x.x.x.", open: OFF, bass: ["0-00.00-0-00.008", "0-00.00-5-55.588"] },
    },
    colorful: {
      verse: { kick: [FLOOR, FLOOR], snare: "....x.......x...", hat: OFF, perc: ["shaker", "o-o-o-o-o-o-o-o-"], bass: ["0--0--8.--0-5-8.", "0--0--8.0.5-5-8."] },
      rap: { kick: ["X.....x.x.x.....", "X..x..x...x..x.."], snare: BACK, hat: "x.oxx.oxx.oxx.oo", bass: ["0..0..8...0.0.8.", "0..0..8...5.5.8."] },
      chorus: { kick: [FLOOR, "X...X...X...X.x."], snare: BACK, hat: "x-oox-oox-oox-oo", open: OFF, bass: ["0-8.0-8.0-8.0-85", "0.800-8.0.800-58"] },
    },
    retro: {
      verse: { kick: [FLOOR, FLOOR], snare: "....x.......x...", hat: "x.o.x.o.x.o.x.o.", bass: ["0.8.0.8.0.8.0.8.", "0.8.0.8.0.8.5.8."] },
      rap: { kick: ["X.......X.x.....", "X.......X.x..x.."], snare: BACK, hat: "x.xox.xox.xox.xo", bass: ["0..0..8.0..0.5.8", "0..0..8.0..5..8."] },
      chorus: { kick: [FLOOR, FLOOR], snare: BACK, hat: "x-o-x-o-x-o-x-o-", open: OFF, bass: ["0.880.880.880.88", "0.880.880.885.88"] },
    },
    dreamy: {
      verse: { kick: ["X.........x.....", "X......x..x....."], snare: "....x.......x...", hat: "o-xoo-xoo-xoo-xo", bass: ["0-----0---5-----", "0------0--8-----"] },
      rap: { kick: ["X..x......x.....", "X..x......x..x.."], snare: BACK, hat: "x-oxo-oxx-oxo-ox", bass: ["0--0------5-----", "0--0------8--5--"] },
      chorus: { kick: ["X.....x...x.....", "X..x......x..x.."], snare: BACK, hat: "x-oxo-oxx-oxo-ox", open: "......x.......x.", perc: ["shaker", "x.o.x.o.x.o.x.o."], bass: ["0-----0---5---8-", "0--0------8--5--"] },
    },
  },
  hiphop: {
    elegant: {
      verse: { kick: ["X......x..x.....", "X.x.......x....."], snare: "....x.......x...", hat: "x.o.x.o.x.o.x.o.", bass: E808 },
      rap: { kick: ["X.....x...x.....", "X..x......x..x.."], snare: BACK, hat: "x.oox.oox.oox.oo", bass: E808 },
      chorus: { kick: ["X.....x.x.....x.", "X..x....x..x..x."], snare: BACK, hat: "x.oox.oox.oox.oo", bass: E808 },
    },
    rebel: {
      verse: { kick: ["X.....x...x.....", "X..x......x..x.."], snare: "....x.......x...", hat: "x.o.x.o.x.o.x.o.", bass: E808 },
      rap: { kick: ["X..x..x...x.....", "X..x..x.x...x..."], snare: "........X.......", hat: "x.x.x.x.x.x.x.xo", bass: E808 },
      chorus: { kick: ["X..x..x...x.....", "X..x..x...x..x.."], snare: BACK, hat: "x.oox.oox.oox.oo", open: "..........x.....", bass: E808 },
    },
    colorful: {
      verse: { kick: ["X..x......x.....", "X..x..x.....x..."], snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x.", bass: E808 },
      rap: { kick: ["X.....x..x......", "X.....x..x..x..."], snare: BACK, hat: "x.oox.oox.oox.oo", bass: E808 },
      chorus: { kick: ["X..x...x..x.....", "X..x...x..x..x.."], snare: BACK, hat: "x.oox.oox.oox.oo", open: "..........x.....", perc: ["shaker", "o-o-o-o-o-o-o-o-"], bass: E808 },
    },
    retro: {
      verse: { kick: ["X..x...x..x.....", "X..x...x..x..x.."], snare: "....x.......x...", hat: "x.xox.xox.xox.xo", bass: ["0..0...0..5..8..", "0..0...0..8..5.."] },
      rap: { kick: ["X.....xx..x.....", "X.....xx..x..x.."], snare: BACK, hat: "x.xox.xox.xox.xo", bass: ["0.....00..8.....", "0.....00..5..8.."] },
      chorus: { kick: ["X..x..xx..x..x..", "X..x..xx..x.x..."], snare: BACK, hat: "x.xox.xox.xox.xo", open: "..............x.", bass: ["0.80..008.0..5.8", "0.80..008.5..5.8"] },
    },
    dreamy: {
      verse: { kick: ["X.........x.....", "X......x........"], snare: "........x.......", hat: "o.-.o.-.o.-.o.-.", bass: E808 },
      rap: { kick: ["X......x..x.....", "X......x....x..."], snare: "........x.......", hat: "x.o.x.o.x.o.x.oo", bass: E808 },
      chorus: { kick: ["X.....x...x.....", "X.....x...x..x.."], snare: "....x.......x...", hat: "x.oox.oox.oox.oo", perc: ["shaker", "x.o.x.o.x.o.x.o."], bass: E808 },
    },
  },
};

/* ------------------------------------------------------------------ the band of each concept */

type Band = {
  bpm: Record<SongStyle, number>;
  mode: Record<SongStyle, Mode>;
  /** Semitones the last chorus goes up. */
  lift: Record<SongStyle, number>;
  /** Broken chords of the quiet parts, chords on the beat of the chorus, one or two sustained layers, and what runs on top. */
  keys: Instrument; comp: Instrument; compAt: string; wide: Instrument[]; run: Instrument | null; runAt: number;
  /** Doubles the melody of the chorus an octave above. */
  top: Instrument | null;
  /** The big hits. */
  stab: Instrument;
  /** Second beat of the verse. */
  soft: Instrument;
  /** What answers in the empty beats of the chorus. */
  reply: "chop" | "hey" | "tom" | "bell" | "strings";
};
const BANDS: Record<Concept, Band> = {
  elegant: {
    bpm: { ballad: 87.5, dance: 118, hiphop: 92 }, mode: { ballad: "major", dance: "minor", hiphop: "minor" }, lift: { ballad: 2, dance: 0, hiphop: 0 },
    keys: "piano", comp: "piano", compAt: "x..x..x...x..x..", wide: ["strings"], run: "harp", runAt: 72, top: null, stab: "strings", soft: "rim", reply: "strings",
  },
  rebel: {
    bpm: { ballad: 94, dance: 128, hiphop: 100 }, mode: { ballad: "minor", dance: "minor", hiphop: "minor" }, lift: { ballad: 0, dance: 0, hiphop: 0 },
    keys: "epiano", comp: "guitar", compAt: "x.xx..x.x.xx..x.", wide: ["guitar"], run: null, runAt: 0, top: null, stab: "guitar", soft: "snare", reply: "hey",
  },
  colorful: {
    bpm: { ballad: 99, dance: 132, hiphop: 104 }, mode: { ballad: "major", dance: "major", hiphop: "major" }, lift: { ballad: 2, dance: 2, hiphop: 0 },
    keys: "pluck", comp: "pluck", compAt: "x..x..x...x.x...", wide: ["saws"], run: "pluck", runAt: 74, top: "pluck", stab: "brass", soft: "snap", reply: "chop",
  },
  retro: {
    bpm: { ballad: 91, dance: 122, hiphop: 97 }, mode: { ballad: "major", dance: "major", hiphop: "minor" }, lift: { ballad: 2, dance: 1, hiphop: 0 },
    keys: "epiano", comp: "synth", compAt: "..x..x....x..x..", wide: ["pad", "synth"], run: "synth", runAt: 69, top: "epiano", stab: "synth", soft: "snare", reply: "tom",
  },
  dreamy: {
    bpm: { ballad: 87, dance: 115, hiphop: 88 }, mode: { ballad: "major", dance: "major", hiphop: "major" }, lift: { ballad: 2, dance: 0, hiphop: 0 },
    keys: "epiano", comp: "epiano", compAt: "x.....x...x.....", wide: ["pad", "choir"], run: "bell", runAt: 74, top: "bell", stab: "bell", soft: "snap", reply: "bell",
  },
};
/** The band when nobody chose a concept: the one closest to the short song of the same style. */
const PLAIN: Record<SongStyle, Concept> = { ballad: "elegant", dance: "colorful", hiphop: "rebel" };
const TONICS: Record<Mode, readonly number[]> = { major: [65, 63, 64, 66, 67], minor: [66, 64, 65, 67, 63] };

/* ------------------------------------------------------------------ playing */

/** A chord on one instrument. The guitar plays one string: its wave already has the fifth and the octave in it. */
function strike(s: Sheet, inst: Instrument, step: number, len: number, vel: number, low = 58, high = 76, before: number[] | null = null) {
  const chord = s.chordAt(step);
  if (inst === "guitar") { s.add("guitar", step, len, noteFrom(chord.bass, 40), vel); return before; }
  const hands = voiceChord(chord.pcs, low, high, before);
  for (const m of hands) s.add(inst, step, len, m, vel);
  return hands;
}
function comp(s: Sheet, inst: Instrument, bar: number, bars: number, pattern: string, vel: number, len: number, low = 60, high = 78) {
  let hands: number[] | null = null;
  for (let b = bar; b < bar + bars; b += 1) [...pattern].forEach((c, i) => { if (c !== ".") hands = strike(s, inst, b * STEPS + i, len, vel * (c === "x" ? 1 : 0.62), low, high, hands); });
}
function wide(s: Sheet, inst: Instrument, bar: number, bars: number, low: number, high: number, vel: number, gate = 1.02) {
  if (inst !== "guitar") { sustain(s, inst, bar, bars, low, high, vel, gate); return; }
  for (const c of s.chordsIn(bar, bars)) s.add("guitar", c.from, (c.to - c.from) * Math.min(1, gate), noteFrom(c.bass, 40), vel);
}
/** Chords one note at a time. `every`: steps between two notes. */
function broken(s: Sheet, inst: Instrument, bar: number, bars: number, vel: number, every = 2) {
  let hands: number[] | null = null;
  for (let i = 0; i < bars * STEPS; i += every) {
    const step = bar * STEPS + i, chord = s.chordAt(step), fresh = step === chord.from;
    if (fresh || !hands) hands = voiceChord(chord.pcs, 55, 73, hands);
    if (fresh) s.add(inst, step, Math.min(10, chord.to - step), noteFrom(chord.bass, 43), vel);
    const ladder = [...hands, hands[0] + 12], n = [0, 2, 1, 3, 2, 3, 1, 2][(i / every) % 8];
    s.add(inst, step, every * 2, ladder[Math.min(n, ladder.length - 1)], vel * (i % 8 === 0 ? 0.92 : 0.7), { late: fresh ? 0.01 : 0 });
  }
}
function run(s: Sheet, inst: Instrument, bar: number, bars: number, low: number, vel: number, every = 1) {
  for (let i = 0; i < bars * STEPS; i += every) {
    const step = bar * STEPS + i, { pcs } = s.chordAt(step), n = [0, 1, 2, 3, 4, 3, 2, 1][(i / every) % 8];
    s.add(inst, step, every * (inst === "synth" ? 0.8 : 1.6), noteFrom(pcs[n % 3], low) + 12 * Math.floor(n / 3), vel * (i % 4 === 0 ? 1 : i % 2 === 0 ? 0.8 : 0.62));
  }
}
/** The 808 follows the kick, holds until the next one and slides into the next bar. */
function low808(s: Sheet, bar: number, kick: string, vel: number, slide: boolean) {
  const at = [...kick].flatMap((c, i) => (c === "." ? [] : [i]));
  at.forEach((i, k) => {
    const step = bar * STEPS + i, root = noteFrom(s.chordAt(step).bass, 30), next = noteFrom(s.chordAt((bar + 1) * STEPS).bass, 30), last = k === at.length - 1;
    s.add("sub", step, Math.min((at[k + 1] ?? STEPS) - i, 7) * 0.96, root, vel * (i === 0 ? 1 : 0.9), last && slide ? { to: next === root ? root + 12 : next < root ? next + 12 : next } : {});
  });
}
/** Two bars that grow into the next part, with a hole right before it. */
function climb(s: Sheet, bar: number, hole: number) {
  const end = 2 * STEPS - hole;
  s.roll("snare", bar * STEPS + 16, 8, 0.5, 0.4, 0.6); s.roll("snare", bar * STEPS + 24, end - 24, 1, 0.55, 0.9);
  s.add("riser", bar * STEPS, end, 0, 0.75);
  s.add("swell", bar * STEPS + 22, 10, 0, 0.8);
}

/** Same style, seed and concept = same single. */
export function buildSingle(style: SongStyle, seed: number, concept: Concept = PLAIN[style]): StageSong {
  const draw = seededRandom(seed * 977 + { ballad: 411, dance: 523, hiphop: 637 }[style] + { elegant: 1, rebel: 2, colorful: 3, retro: 4, dreamy: 5 }[concept] * 7919);
  const pick = <T,>(options: readonly T[]): T => { const r = draw(); return seed === 1 ? options[0] : options[Math.floor(r * options.length)]; };
  const band = BANDS[concept], groove = GROOVE[style][concept], written = LINES[style], mode = band.mode[style], size = CHORUS_BARS[style];
  const h = pick(HARMONY[mode]), tonic = pick(TONICS[mode]), drumIdea = pick([0, 1]);
  const text = { intro: pick(written.intro), verse: pick(written.verse), rap: pick(written.rap), pre: pick(written.pre), chorus: pick(written.chorus), bridge: pick(written.bridge), killing: pick(written.killing) };
  const form: [SectionId, number][] = [["intro", 2], ["verse", 4], ["rap", 4], ["pre", 2], ["chorus", size], ["bridge", 4], ["killing", 2], ["chorus", size], ["outro", 1]];
  const [I, V, R, P, C, B, K, F, O] = form.map((_, i) => form.slice(0, i).reduce((sum, [, bars]) => sum + bars, 0));
  const lift = band.lift[style], loud = style === "ballad" ? 0.92 : 1, soft = concept === "dreamy" ? 0.8 : concept === "elegant" ? 0.9 : 1;
  // The second bar of the killing part is already in the new key.
  const s = newSheet(style, seed, tonic, mode, lift ? { bar: K + 1, by: lift } : null, { bpm: band.bpm[style], form, pump: style === "dance" && concept !== "dreamy" });

  const bars = (chords: string, from: number, to: number) => chords.split("|").slice(from, to).join("|");
  const whole = size === 8 ? `${h.chorus} | ${bars(h.chorus, 0, 2)} | ` : `${bars(h.chorus, 0, 2)} | `, open = mode === "major" ? "Vsus V" : "V .";
  s.setChords([
    [I, bars(h.verse, 0, 2)], [V, h.verse], [R, h.rap], [P, h.pre], [C, size === 8 ? whole + h.turn : h.chorus], [B, h.bridge], [K, h.killing],
    [F, `${whole}${bars(h.turn, 0, 1)} | ${open}`], [O, mode === "major" ? "Iadd9 ." : "i ."],
  ]);

  // The melodies, from the end to the beginning: each one leads into the next.
  const last = s.line(text.chorus, F), killing = leadInto(s.line(text.killing, K), last, s.chords()), bridge = leadInto(s.line(text.bridge, B), killing, s.chords());
  const chorus = leadInto(s.line(text.chorus, C), bridge, s.chords()), pre = leadInto(s.line(text.pre, P), chorus, s.chords());
  const rap = leadInto(s.line(text.rap, R), pre, s.chords()), verse = leadInto(s.line(text.verse, V), rap, s.chords()), intro = leadInto(s.line(text.intro, I), verse, s.chords());
  const gate = style === "ballad" ? 0.98 : style === "dance" ? 0.86 : 0.84, talk = style === "hiphop" ? 1.5 : 0;

  /** One bar of the groove. `drop`: the step where the drums leave (the end of a part). */
  const beat = (b: Beat, bar: number, odd: boolean, { vel = 1, back = "snare" as Instrument, drop = STEPS, slide = false } = {}) => {
    const cut = (pattern: string) => pattern.slice(0, drop), kick = cut(b.kick[odd ? 1 : 0]), v = vel * loud;
    s.drums("kick", bar, kick, v * soft);
    s.drums(back, bar, cut(b.snare), v * soft);
    if (style !== "ballad" && back === "snare" && b === groove.chorus) s.drums("clap", bar, cut(b.snare), 0.85 * v);
    s.drums("hat", bar, cut(b.hat), 0.78 * vel);
    if (b.open) s.drums("openhat", bar, cut(b.open), 0.8 * vel);
    if (b.perc) s.drums(b.perc[0], bar, cut(b.perc[1]), 0.8 * vel);
    if (b.bass[0] === "=") low808(s, bar, kick, 0.92 * vel, slide); else bassBar(s, "bass", bar, cut(b.bass[odd ? 1 : 0]).padEnd(STEPS, "."), 33, 0.9 * vel);
    if (style === "hiphop" && concept !== "retro" && drop === STEPS) s.roll("hat", bar * STEPS + (odd ? 6 : 14), 2, odd ? 1.5 : 2, 0.35, 0.65);
  };
  const crash = (bar: number, vel: number) => { s.add("crash", bar * STEPS, 8, 0, vel); s.add("impact", bar * STEPS, 8, 0, vel * 0.65); s.hitAll(bar * STEPS, 0.95); };
  /** The way out of a part: toms in the 80s, a snare anywhere else. */
  const fill = (bar: number, big: number) => s.fill(bar, concept === "retro" || drumIdea
    ? [[10, 57, 0.5 * big], [11, 57, 0.45 * big], [12, 52, 0.6 * big], [13, 52, 0.55 * big], [14, 47, 0.75 * big], [15, 45, 0.8 * big]]
    : [[11, 0, 0.4 * big], [13, 0, 0.5 * big], [14, 0, 0.65 * big], [15, 0, 0.8 * big]]);

  /* ---- opening: one voice in front of the band of the concept ---- */
  s.sing(intro, "intro", { vel: 0.8, gate: 0.97 });
  if (concept === "rebel") { comp(s, "guitar", I, 2, "x..x..x.x.......", 0.62, 1.4); s.drums("kick", I + 1, "X.......X.......", 0.7 * loud); }
  else broken(s, band.keys, I, 2, 0.62);
  sustain(s, "pad", I, 2, 53, 72, 0.5);
  if (band.run && concept !== "elegant") run(s, band.run, I + 1, 1, band.runAt, 0.3);
  if (concept === "elegant" || concept === "dreamy") sustain(s, concept === "elegant" ? "strings" : "choir", I + 1, 1, 64, 82, 0.36);
  if (style !== "ballad" && concept !== "dreamy") s.drums("hat", I + 1, groove.verse.hat || OFF, 0.6);
  s.add("swell", (V * STEPS) - 8, 8, 0, 0.6);
  fill(I + 1, 0.8);
  s.sweep(0, style === "dance" ? 1500 : 3000); s.sweep(V * STEPS - 2, 7000); s.sweep(V * STEPS, 5200);

  /* ---- verse: close and dry ---- */
  s.sing(verse, "verse", { vel: 0.77, gate: style === "ballad" ? 0.97 : 0.86, talk });
  for (let b = 0; b < 4; b += 1) beat(groove.verse, V + b, b % 2 === 1, { vel: b < 2 ? 0.82 : 0.9, back: b < 2 ? band.soft : band.soft === "snap" ? "clap" : band.soft, drop: b === 3 ? 12 : STEPS });
  if (concept === "rebel") comp(s, "guitar", V, 4, "x.o.o.x.o.o.x.o.", 0.42, 0.9); else if (style === "ballad") broken(s, band.keys, V, 4, 0.6);
  else comp(s, band.keys, V, 4, style === "dance" ? "..x..o....x..o.." : "x.....o...x..o..", 0.52, 2);
  sustain(s, "pad", V + 2, 2, 54, 72, 0.45);
  // The echo of the verse: another voice repeats the end of each phrase.
  for (const g of s.gaps(verse, V, 4)) {
    const before = verse.filter((n) => n.step + n.len <= g.step).slice(-2);
    let at = g.step + 1;
    for (const n of before) { const len = Math.min(n.len, 3); if (at + len <= g.step + g.len) s.add("harmony", at, len * 0.9, n.midi, 0.42); at += len; }
  }
  fill(V + 3, 0.8);
  s.sweep(R * STEPS, 6200);

  /* ---- rap: drums, bass and a voice that talks ---- */
  s.sing(rap, "rap", { inst: "rap", vel: 0.9, gate: 0.84, talk: 3 });
  for (let b = 0; b < 4; b += 1) beat(groove.rap, R + b, b % 2 === 1, { vel: 0.95, drop: b === 3 ? 12 : STEPS, slide: b % 2 === 0 });
  s.add("impact", R * STEPS, 8, 0, 0.45); s.hitAll(R * STEPS, 0.8);
  for (let b = 0; b < 4; b += 1) { strike(s, band.stab, (R + b) * STEPS, b % 2 ? 1.4 : 3, 0.56); if (b % 2) strike(s, band.stab, (R + b) * STEPS + 14, 1.4, 0.5); }
  // One dark figure under the voice, the same every bar, so the words stay in front.
  for (let b = 0; b < 4; b += 1) [0, 3, 6, 10].forEach((i, k) => { const step = (R + b) * STEPS + i, { pcs } = s.chordAt(step); s.add(band.keys, step, 2, noteFrom(pcs[[0, 2, 1, 0][k]], 60), 0.4); });
  if (style === "hiphop" || concept === "rebel") for (const i of [3 * STEPS + 12, 3 * STEPS + 14]) s.add("hey", R * STEPS + i, 2, 0, 0.55);
  else s.roll("clap", (R + 3) * STEPS + 12, 4, 0.5, 0.45, 0.7);

  /* ---- pre-chorus: the floor goes away and everything climbs ---- */
  s.sing(pre, "pre", { vel: 0.84, gate: 0.94 });
  const [low, high] = band.wide;
  sustain(s, "pad", P, 2, 56, 75, 0.62, 0.96); wide(s, high ?? low, P, 2, 60, 79, 0.44, 0.94);
  if (concept === "rebel") comp(s, "guitar", P, 1, "x.x.x.x.x.x.x.x.", 0.4, 1); else run(s, band.keys, P, 1, 67, 0.4, 2);
  for (const c of s.chordsIn(P, 2)) s.add(groove.verse.bass[0] === "=" ? "sub" : "bass", c.from, (c.to - c.from) * 0.94 - (c.to === C * STEPS ? 4 : 0), noteFrom(c.bass, 33), 0.68);
  s.drums("kick", P, style === "dance" ? FLOOR : "X.......X.......", 0.8 * soft); s.drums("kick", P + 1, "X...............", 0.8 * soft);
  s.drums(style === "ballad" ? "rim" : "clap", P, "....x.......x...", 0.75);
  climb(s, P, 3);
  s.sweep((C * STEPS) - 4, 13000); s.sweep(C * STEPS, 17000);

  /* ---- chorus ---- */
  const party = (melody: LineNote[], at: number, big: boolean) => {
    const vel = big ? 1 : 0.92;
    s.sing(melody, "chorus", { vel: big ? 1 : 0.94, gate, talk: talk ? 1 : 0 });
    if (band.top) s.sing(melody, "chorus", { inst: band.top, vel: big ? 0.6 : 0.5, up: 12 });
    // The second voice: from the start of the last chorus, and only on the long line of the first one.
    s.sing(harmonyBelow(melody.filter((n) => big || n.step >= (at + size / 2) * STEPS), s.chords()), "chorus", { inst: "harmony", vel: big ? 0.72 : 0.5, gate });
    for (let b = 0; b < size; b += 1) beat(groove.chorus, at + b, b % 2 === 1, { vel, slide: true, drop: b === size - 1 ? 14 : STEPS });
    comp(s, band.comp, at, size, band.compAt, concept === "rebel" ? 0.62 : 0.58, concept === "rebel" ? 1.6 : 2);
    band.wide.forEach((inst, i) => wide(s, inst, at, size, i ? 65 : 60, i ? 83 : 79, (big ? 0.72 : 0.62) * (i ? 0.9 : 1), 0.99));
    if (!band.wide.includes("pad")) sustain(s, "pad", at, size, 53, 70, 0.5);
    if (big) sustain(s, concept === "elegant" || concept === "rebel" ? "choir" : "strings", at, size, 65, 83, 0.46);
    if (band.run) run(s, band.run, at + (big ? 0 : size / 2), big ? size : size / 2, band.runAt, big ? 0.4 : 0.32, style === "dance" || concept === "colorful" ? 1 : 2);
    crash(at, big ? 0.9 : 0.8);
    if (size === 8) s.add("crash", (at + 4) * STEPS, 8, 0, 0.55);
    for (const g of s.gaps(melody, at, size)) {
      const { pcs } = s.chordAt(g.step), a = noteFrom(pcs[2], 72), b = noteFrom(pcs[1], 72);
      if (band.reply === "chop") { s.add("chop", g.step + 1, 1, a, 0.5); s.add("chop", g.step + 2, 2, b, 0.55); }
      if (band.reply === "hey") s.add("hey", g.step + g.len - 4, 2, 0, big ? 0.62 : 0.52);
      if (band.reply === "tom") { s.add("tom", g.step + 1, 1, 57, 0.5); s.add("tom", g.step + 2, 1, 52, 0.6); }
      if (band.reply === "bell") { s.add("bell", g.step, 3, a, 0.42); s.add("bell", g.step + 2, 4, b + 12, 0.46); }
      if (band.reply === "strings") { s.add("strings", g.step, 2, a, 0.5); s.add("strings", g.step + 2, 3, noteFrom(pcs[0], a + 1), 0.56); }
      if (style === "hiphop") strike(s, band.stab, g.step + g.len - 3, 2.4, 0.66);
    }
    if (style === "hiphop") for (let b = 0; b < size; b += 1) { strike(s, band.stab, (at + b) * STEPS, 1.6, 0.68); if (b % 2 === 0) s.add("hey", (at + b) * STEPS + 12, 2, 0, big ? 0.55 : 0.45); }
    fill(at + size - 1, 1);
  };
  party(chorus, C, false);

  /* ---- bridge: everything drops ---- */
  s.sing(bridge, "bridge", { vel: 0.7, gate: 0.99 });
  s.add("impact", B * STEPS, 12, 0, 0.4); s.add("crash", B * STEPS, 12, 0, 0.4); s.hitAll(B * STEPS, 0.7);
  const quiet: Instrument = concept === "elegant" ? "piano" : concept === "dreamy" ? "bell" : "epiano";
  broken(s, quiet, B, 4, quiet === "bell" ? 0.4 : 0.52, style === "dance" ? 4 : 2);
  sustain(s, "pad", B, 4, 53, 72, 0.6);
  for (const c of s.chordsIn(B + 2, 2)) s.add(groove.verse.bass[0] === "=" ? "sub" : "bass", c.from, (c.to - c.from) * 0.95, noteFrom(c.bass, 33), 0.5);
  sustain(s, concept === "elegant" || concept === "retro" ? "strings" : "choir", B + 2, 2, 64, 81, 0.46);
  s.add("swell", (K * STEPS) - 12, 12, 0, 0.8);
  s.sweep(B * STEPS, 12000); s.sweep(B * STEPS + 6, 3000); s.sweep((B + 3) * STEPS, 5000); s.sweep(K * STEPS, 16000);

  /* ---- killing part: stop-time. One hit, silence, and she sings alone ---- */
  s.sing(killing, "killing", { vel: 0.98, gate: 0.97 });
  for (const [i, len, vel] of [[0, 2.4, 0.9], [6, 1.4, 0.6], [16, 2.4, 0.95]] as const) {
    const step = K * STEPS + i;
    strike(s, band.stab, step, len, vel * 0.8); if (band.stab !== band.comp) strike(s, band.comp, step, len, vel * 0.6);
    s.add("snare", step, 2, 0, vel * loud * 0.9); s.cue(step, "snare", 0.7);
    s.add(groove.verse.bass[0] === "=" ? "sub" : "bass", step, len + 1, noteFrom(s.chordAt(step).bass, 33), vel * 0.85);
  }
  crash(K, 0.7);
  sustain(s, "pad", K, 2, 56, 75, 0.42);
  s.drums("snap", K, "............x...", 0.9);
  s.roll("snare", (K + 1) * STEPS + 6, 6, 1, 0.4, 0.75); s.roll("snare", (K + 1) * STEPS + 12, 3, 2, 0.6, 0.95);
  s.add("riser", (K + 1) * STEPS, 15, 0, 0.75); s.add("swell", (K + 1) * STEPS + 6, 10, 0, 0.9);
  s.sweep(F * STEPS - 1, 16000); s.sweep(F * STEPS, 17000);

  /* ---- last chorus, and the last word ---- */
  party(last, F, true);
  const end = O * STEPS, home = s.chordAt(end).key.tonic, note = landing(home, last);
  s.drums("kick", O, "X...............", loud); s.drums("snare", O, "X...............", 0.9 * loud);
  crash(O, 1);
  s.sing([{ step: end, len: style === "hiphop" ? 5 : 8, midi: note }], "outro", { vel: 1 });
  s.sing([{ step: end, len: style === "hiphop" ? 5 : 8, midi: note - (note - home === 4 ? 4 : 5) }], "outro", { inst: "harmony", vel: 0.7 });
  strike(s, band.stab, end, 4, 0.8);
  band.wide.forEach((inst) => wide(s, inst, O, 1, 60, 80, 0.66, 0.6)); sustain(s, "pad", O, 1, 53, 72, 0.55, 0.8);
  s.add(groove.verse.bass[0] === "=" ? "sub" : "bass", end, 10, noteFrom(mod12(home), 33), 0.92);
  // The sound of the concept says goodbye.
  const third = mode === "major" ? 4 : 3;
  [0, 7, 12, 12 + third, 19, 24].forEach((n, i) => s.add(band.run ?? band.keys, end + 6 + i * (style === "dance" ? 1 : 1.5), 4, home + n, 0.46 - i * 0.045));

  /* ---- where each line of the words is sung ---- */
  const song = s.finish(), words = wordsOf(style), sung: LineNote[] = [...intro, ...verse, ...rap, ...pre, ...chorus, ...bridge, ...killing, ...last];
  let bar = 0;
  const sections = song.sections.map((section, i) => {
    const from = bar;
    bar += form[i][1];
    if (section.id === "outro") return section;
    const { at, end: over } = words[section.id];
    // A line starts with the notes that lead into its bar, when there is a breath before them.
    const starts = at.map((b, k) => {
      let step = (from + b) * STEPS;
      if (!k) return step;
      for (const n of sung.filter((x) => x.step >= (from + b) * STEPS - 6 && x.step < (from + b) * STEPS).reverse()) if (n.step + n.len === step) step = n.step; else break;
      const before = sung.findLast((x) => x.step < step);
      return before && step - (before.step + before.len) >= 2 ? step : (from + b) * STEPS;
    });
    return { ...section, lines: starts.map((step, k) => ({ start: s.sec(step), end: s.sec(starts[k + 1] ?? (from + over) * STEPS) })) };
  });
  return { ...song, sections, concept };
}

/** Every written line, for the tests. */
export const WRITTEN_SINGLES: Record<string, { bars: number; lines: readonly string[] }> = Object.fromEntries((Object.keys(LINES) as SongStyle[]).flatMap((style) =>
  (Object.keys(LINES[style]) as (keyof Lines)[]).map((part) => [`single-${style}-${part}`, { bars: part === "chorus" ? CHORUS_BARS[style] : ["verse", "rap", "bridge"].includes(part) ? 4 : 2, lines: LINES[style][part] }])));
