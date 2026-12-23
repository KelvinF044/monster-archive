/**
 * A demo of the group's song (package P4): only its chorus, to choose by ear in the studio. Same band
 * and same clock as the Stage, without the count-in. One demo at a time: a new one takes the place of
 * the one that was playing.
 */

import type { Concept } from "../../debut.ts";
import type { SongForm, SongStyle } from "../contract.ts";
import { createStagePlayer } from "./player.ts";
import { buildSong, type StageSong } from "./song.ts";

/** Seconds the last note rings after the chorus. */
const TAIL = 0.35;
const LOOK_EVERY = 60;

/** The first chorus as a song of its own, starting at t = 0. */
export function chorusOf(song: StageSong): StageSong {
  const chorus = song.sections.find((s) => s.id === "chorus") ?? { start: 0, end: song.duration };
  const { start, end } = chorus, duration = end - start, inside = (t: number) => t >= start - 1e-6 && t < end - 1e-6;
  const { notes, ducks, sweeps, chords, keys } = song.score;
  const shift = <T extends { t: number }>(x: T): T => ({ ...x, t: Math.max(0, x.t - start) });
  // The filter of the synths is already moving when the chorus comes in: it starts where it would be.
  const before = sweeps.findLast((p) => p.t <= start), after = sweeps.find((p) => p.t > start);
  const open = before && after ? before.hz * (after.hz / before.hz) ** ((start - before.t) / (after.t - before.t)) : (before ?? after)?.hz;
  return {
    ...song, duration, sections: [{ id: "chorus", start: 0, end: duration }], cues: song.cues.filter((c) => inside(c.t)).map(shift),
    score: {
      // A note that crosses the end is cut there: nothing hangs in the air when the demo stops.
      notes: notes.filter((n) => inside(n.t)).map(shift).map((n) => ({ ...n, dur: Math.min(n.dur, duration - n.t + TAIL) })),
      ducks: ducks.filter(inside).map((t) => Math.max(0, t - start)),
      sweeps: [...(open ? [{ t: 0, hz: open }] : []), ...sweeps.filter((p) => p.t > start && p.t <= end).map(shift)],
      chords: chords.filter((c) => c.end > start && c.start < end).map((c) => ({ ...c, start: Math.max(0, c.start - start), end: Math.min(duration, c.end - start) })),
      keys: keys.filter((k, i) => k.start < end && (keys[i + 1]?.start ?? Infinity) > start).map((k) => ({ ...k, start: Math.max(0, k.start - start) })),
    },
  };
}

export type Demo = {
  /** Fades out in a moment. Safe to call twice. onEnd is not called. */
  stop: () => void;
  /** 0 to 1. */
  progress: () => number;
};
let playing: Demo | null = null;

/**
 * Call it inside a tap: that is what lets the browser play sound. `onEnd` runs once, only when the chorus
 * gets to its end by itself (not on stop(), and not when another demo takes its place). `form` and `concept`: as in buildSong.
 */
export function playDemo(style: SongStyle, seed: number, { muted, volume, onEnd }: { muted: boolean; volume: number; onEnd?: () => void }, form?: SongForm, concept?: Concept): Demo {
  playing?.stop();
  const song = chorusOf(buildSong(style, seed, form, concept)), player = createStagePlayer(song, { muted, volume, countIn: 0 });
  let over = false;
  const close = () => { over = true; clearInterval(timer); player.stop(); if (playing === demo) playing = null; };
  const timer = setInterval(() => {
    if (over || player.time() < song.duration + TAIL) return;
    close();
    onEnd?.();
  }, LOOK_EVERY);
  const demo: Demo = { stop: () => { if (!over) close(); }, progress: () => Math.max(0, Math.min(1, player.time() / song.duration)) };
  playing = demo;
  void player.start();
  return demo;
}
